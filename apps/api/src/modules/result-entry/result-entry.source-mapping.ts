import { Prisma } from "../../generated/prisma/client.js";

type Tx = Prisma.TransactionClient;

type MappingScope = {
  schoolId: string;
  academicSessionId: string;
  termId: string;
  classSubjectId: string;
};

export class ResultSourceMappingError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultSourceMappingError";
  }
}

async function lockWritableAcademicPeriod(
  tx: Tx,
  input: MappingScope,
): Promise<void> {
  const sessionRows = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
    SELECT "id", "isActive"
    FROM "AcademicSession"
    WHERE "id" = ${input.academicSessionId}
      AND "schoolId" = ${input.schoolId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (!sessionRows[0]) {
    throw new ResultSourceMappingError("The source academic session was not found for this school.", 404);
  }
  if (!sessionRows[0].isActive) {
    throw new ResultSourceMappingError("Historical academic sessions are read-only for source mapping.", 409);
  }

  const termRows = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
    SELECT "id", "isActive"
    FROM "Term"
    WHERE "id" = ${input.termId}
      AND "academicSessionId" = ${input.academicSessionId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (!termRows[0]) {
    throw new ResultSourceMappingError("The source term does not belong to the selected academic session.", 404);
  }
  if (!termRows[0].isActive) {
    throw new ResultSourceMappingError("Historical academic terms are read-only for source mapping.", 409);
  }
}

async function getActiveClassSubjectForSchool(
  tx: Tx,
  schoolId: string,
  classSubjectId: string,
): Promise<{ id: string; classId: string }> {
  const classSubject = await tx.classSubject.findFirst({
    where: {
      id: classSubjectId,
      schoolId,
      isDeleted: false,
      isActive: true,
      class: { is: { schoolId, isDeleted: false, isActive: true } },
      subject: { is: { schoolId, isDeleted: false, isActive: true } },
    },
    select: { id: true, classId: true },
  });
  if (!classSubject) {
    throw new ResultSourceMappingError("The class subject is unavailable for this school.", 404);
  }
  return classSubject;
}

async function getEffectiveActiveConfigurationId(
  tx: Tx,
  input: MappingScope,
): Promise<string> {
  const termConfiguration = await tx.gradingConfiguration.findFirst({
    where: {
      schoolId: input.schoolId,
      academicSessionId: input.academicSessionId,
      termId: input.termId,
      status: "ACTIVE",
      isDeleted: false,
    },
    select: { id: true },
  });
  if (termConfiguration) return termConfiguration.id;

  const sessionConfiguration = await tx.gradingConfiguration.findFirst({
    where: {
      schoolId: input.schoolId,
      academicSessionId: input.academicSessionId,
      termId: null,
      status: "ACTIVE",
      isDeleted: false,
    },
    select: { id: true },
  });
  if (!sessionConfiguration) {
    throw new ResultSourceMappingError(
      "An active grading configuration must be selected before mapping source records.",
      409,
    );
  }
  return sessionConfiguration.id;
}

async function assertComponentIsActiveForScope(
  tx: Tx,
  input: MappingScope & {
    gradingComponentId: string;
    expectedType: "ASSESSMENT" | "EXAM";
  },
): Promise<void> {
  const effectiveConfigurationId = await getEffectiveActiveConfigurationId(tx, input);
  const component = await tx.gradingComponent.findFirst({
    where: {
      id: input.gradingComponentId,
      configurationId: effectiveConfigurationId,
      type: input.expectedType,
      isDeleted: false,
    },
    select: { id: true },
  });

  if (!component) {
    throw new ResultSourceMappingError(
      `The selected grading component must belong to the effective active ${input.expectedType} configuration for this school, academic session and term. A term-specific configuration takes precedence over a session-wide configuration.`,
      400,
    );
  }
}

async function assertNoResultDataUsesMapping(
  tx: Tx,
  input: MappingScope & { componentIds: string[] },
): Promise<void> {
  const [componentScore, subjectResult] = await Promise.all([
    tx.subjectComponentScore.findFirst({
      where: {
        schoolId: input.schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId,
        classSubjectId: input.classSubjectId,
        gradingComponentId: { in: input.componentIds },
        isDeleted: false,
      },
      select: { id: true },
    }),
    tx.subjectResult.findFirst({
      where: {
        schoolId: input.schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId,
        classSubjectId: input.classSubjectId,
        isDeleted: false,
      },
      select: { id: true },
    }),
  ]);

  if (componentScore || subjectResult) {
    throw new ResultSourceMappingError(
      "Assessment/examination source mappings cannot be changed after component entry or result calculation has started for this class, subject and term.",
      409,
    );
  }
}

/**
 * Call inside the Assessment create/update transaction, after the Assessment
 * row exists but before saving the selected gradingComponentId. For creation,
 * first create the Assessment with gradingComponentId: null, call this helper,
 * then update the row with the returned ID.
 */
export async function assertAssessmentGradingComponentMapping(
  tx: Tx,
  input: {
    schoolId: string;
    assessmentId: string;
    gradingComponentId: string | null;
  },
): Promise<string | null> {
  const assessmentLocks = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "Assessment"
    WHERE "id" = ${input.assessmentId}
      AND "schoolId" = ${input.schoolId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (!assessmentLocks[0]) {
    throw new ResultSourceMappingError("Assessment not found for this school.", 404);
  }

  const assessment = await tx.assessment.findFirst({
    where: { id: input.assessmentId, schoolId: input.schoolId, isDeleted: false },
    select: {
      id: true,
      academicSessionId: true,
      termId: true,
      classSubjectId: true,
      gradingComponentId: true,
    },
  });
  if (!assessment) {
    throw new ResultSourceMappingError("Assessment not found for this school.", 404);
  }

  if (assessment.gradingComponentId === null && input.gradingComponentId === null) {
    return null;
  }
  if (!assessment.termId) {
    throw new ResultSourceMappingError(
      "A session-wide assessment cannot be mapped into a term result. Select a term-specific assessment.",
      409,
    );
  }

  const scope: MappingScope = {
    schoolId: input.schoolId,
    academicSessionId: assessment.academicSessionId,
    termId: assessment.termId,
    classSubjectId: assessment.classSubjectId,
  };

  await lockWritableAcademicPeriod(tx, scope);
  await getActiveClassSubjectForSchool(tx, scope.schoolId, scope.classSubjectId);

  if (input.gradingComponentId) {
    await assertComponentIsActiveForScope(tx, {
      ...scope,
      gradingComponentId: input.gradingComponentId,
      expectedType: "ASSESSMENT",
    });
  }

  if (assessment.gradingComponentId === input.gradingComponentId) {
    return assessment.gradingComponentId;
  }

  const componentIds = [assessment.gradingComponentId, input.gradingComponentId]
    .filter((id): id is string => Boolean(id));
  if (componentIds.length) {
    await assertNoResultDataUsesMapping(tx, { ...scope, componentIds });
  }

  return input.gradingComponentId;
}

/**
 * Call inside the ExamSubject create/update transaction, after the ExamSubject
 * row exists but before saving the selected gradingComponentId. For creation,
 * create it with gradingComponentId: null, call this helper, then update it.
 */
export async function assertExamSubjectGradingComponentMapping(
  tx: Tx,
  input: {
    schoolId: string;
    examSubjectId: string;
    gradingComponentId: string | null;
  },
): Promise<string | null> {
  const examSubjectLocks = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT es."id"
    FROM "ExamSubject" AS es
    INNER JOIN "Exam" AS e ON e."id" = es."examId"
    WHERE es."id" = ${input.examSubjectId}
      AND es."isDeleted" = false
      AND e."schoolId" = ${input.schoolId}
      AND e."isDeleted" = false
    FOR UPDATE OF es
  `);
  if (!examSubjectLocks[0]) {
    throw new ResultSourceMappingError("Examination subject not found.", 404);
  }

  const examSubject = await tx.examSubject.findFirst({
    where: {
      id: input.examSubjectId,
      isDeleted: false,
      exam: { is: { schoolId: input.schoolId, isDeleted: false } },
    },
    select: {
      id: true,
      classSubjectId: true,
      gradingComponentId: true,
      exam: {
        select: {
          id: true,
          schoolId: true,
          academicSessionId: true,
          termId: true,
          classId: true,
          sectionId: true,
        },
      },
    },
  });
  if (!examSubject) {
    throw new ResultSourceMappingError("Examination subject not found for this school.", 404);
  }

  if (examSubject.gradingComponentId === null && input.gradingComponentId === null) {
    return null;
  }

  const { academicSessionId, termId } = examSubject.exam;
  if (!termId) {
    throw new ResultSourceMappingError(
      "An examination without a selected term cannot be mapped into a term result.",
      409,
    );
  }

  const scope: MappingScope = {
    schoolId: input.schoolId,
    academicSessionId,
    termId,
    classSubjectId: examSubject.classSubjectId,
  };

  await lockWritableAcademicPeriod(tx, scope);
  const classSubject = await getActiveClassSubjectForSchool(
    tx,
    scope.schoolId,
    scope.classSubjectId,
  );
  if (
    input.gradingComponentId &&
    examSubject.exam.classId &&
    examSubject.exam.classId !== classSubject.classId
  ) {
    throw new ResultSourceMappingError(
      "The examination's selected class does not match the class assigned to this examination subject.",
      409,
    );
  }
  if (input.gradingComponentId && examSubject.exam.sectionId) {
    throw new ResultSourceMappingError(
      "Section-specific examination papers cannot be mapped to class-wide result components yet. Section-level result storage must be implemented first.",
      409,
    );
  }

  if (input.gradingComponentId) {
    await assertComponentIsActiveForScope(tx, {
      ...scope,
      gradingComponentId: input.gradingComponentId,
      expectedType: "EXAM",
    });
  }

  if (examSubject.gradingComponentId === input.gradingComponentId) {
    return examSubject.gradingComponentId;
  }

  const componentIds = [examSubject.gradingComponentId, input.gradingComponentId]
    .filter((id): id is string => Boolean(id));
  if (componentIds.length) {
    await assertNoResultDataUsesMapping(tx, { ...scope, componentIds });
  }

  return input.gradingComponentId;
}
