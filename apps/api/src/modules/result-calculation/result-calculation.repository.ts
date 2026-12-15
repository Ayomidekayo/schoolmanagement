import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
import { assertTeacherCanManageClassSubject } from "../exams/exam-access-policy.repository.js";

import { calculateSubjectSnapshot, calculateTermSummary, findGradeBand, rankCompetition } from "./result-calculation.rules.js";
import type {
  CalculateSubjectResultsInput,
  CalculateTermResultsInput,
} from "./result-calculation.schema.js";
import type {
  CalculatedSubjectRow,
  CalculatedTermRow,
  IncompleteStudentResult,
  SubjectCalculationResult,
  TermCalculationResult,
  VerifiedAcademicScope,
} from "./result-calculation.types.js";

const calculationConfigurationInclude = {
  components: {
    where: { isDeleted: false },
    orderBy: [{ sequence: "asc" as const }, { createdAt: "asc" as const }],
  },
  gradeBands: {
    where: { isDeleted: false },
    orderBy: [{ sequence: "asc" as const }, { minimumScore: "asc" as const }],
  },
} satisfies Prisma.GradingConfigurationInclude;

type Tx = Prisma.TransactionClient;
type Configuration = Prisma.GradingConfigurationGetPayload<{
  include: typeof calculationConfigurationInclude;
}>;

/**
 * Persist calculated positions in batches instead of issuing one Prisma update
 * per student. A single CASE-based UPDATE substantially reduces the number of
 * queries executed while the Serializable calculation transaction is open.
 *
 * The table name is restricted to these two internal constants; all row values
 * are parameterized through Prisma.sql. Batches are kept small to avoid
 * unnecessarily large SQL statements for large cohorts.
 */
async function updateResultPositions(
  tx: Tx,
  table: "SubjectResult" | "TermResult",
  positions: Array<{ id: string; position: number }>,
): Promise<void> {
  if (positions.length === 0) return;

  const tableIdentifier = table === "SubjectResult"
    ? Prisma.raw('"SubjectResult"')
    : Prisma.raw('"TermResult"');
  const batchSize = 500;

  for (let offset = 0; offset < positions.length; offset += batchSize) {
    const batch = positions.slice(offset, offset + batchSize);
    const cases = batch.map(({ id, position }) =>
      Prisma.sql`WHEN "id" = ${id} THEN ${position}`,
    );
    const ids = batch.map(({ id }) => Prisma.sql`${id}`);

    await tx.$executeRaw(Prisma.sql`
      UPDATE ${tableIdentifier}
      SET "position" = CASE
        ${Prisma.join(cases, " ")}
        ELSE "position"
      END
      WHERE "id" IN (${Prisma.join(ids)})
    `);
  }
}

export class ResultCalculationRepositoryError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultCalculationRepositoryError";
  }
}

function decimal(value: number): Prisma.Decimal {
  return new Prisma.Decimal(value.toFixed(2));
}

function studentName(student: {
  firstName: string;
  middleName: string | null;
  lastName: string;
}): string {
  return [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");
}

async function lockAcademicPeriod(
  tx: Tx,
  schoolId: string,
  context: AcademicContext,
): Promise<void> {
  const sessionLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "AcademicSession"
    WHERE "id" = ${context.academicSessionId}
      AND "schoolId" = ${schoolId}
      AND "isDeleted" = false
      AND "isActive" = true
    FOR UPDATE
  `);
  if (!sessionLock[0]) {
    throw new ResultCalculationRepositoryError(
      "The selected academic session is no longer writable.",
      409,
    );
  }

  const termLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "Term"
    WHERE "id" = ${context.termId!}
      AND "academicSessionId" = ${context.academicSessionId}
      AND "isDeleted" = false
      AND "isActive" = true
    FOR UPDATE
  `);
  if (!termLock[0]) {
    throw new ResultCalculationRepositoryError(
      "The selected academic term is no longer writable.",
      409,
    );
  }
}

async function getActiveConfiguration(
  tx: Tx,
  schoolId: string,
  context: AcademicContext,
): Promise<Configuration> {
  const sharedWhere = {
    schoolId,
    academicSessionId: context.academicSessionId,
    status: "ACTIVE" as const,
    isDeleted: false,
  };

  const termSpecific = await tx.gradingConfiguration.findFirst({
    where: { ...sharedWhere, termId: context.termId },
    include: calculationConfigurationInclude,
  });
  const configuration = termSpecific ?? await tx.gradingConfiguration.findFirst({
    where: { ...sharedWhere, termId: null },
    include: calculationConfigurationInclude,
  });

  if (!configuration) {
    throw new ResultCalculationRepositoryError(
      "No active grading configuration exists for the selected academic session and term.",
      409,
    );
  }

  const locked = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "GradingConfiguration"
    WHERE "id" = ${configuration.id}
      AND "schoolId" = ${schoolId}
      AND "status" = 'ACTIVE'
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (!locked[0]) {
    throw new ResultCalculationRepositoryError(
      "The grading configuration changed while calculation was starting. Retry the operation.",
      409,
    );
  }

  validateConfiguration(configuration);
  return configuration;
}

function validateConfiguration(configuration: Configuration): void {
  const components = configuration.components;
  const assessmentCount = components.filter((component) => component.type === "ASSESSMENT").length;
  const examCount = components.filter((component) => component.type === "EXAM").length;
  const weightHundredths = components.reduce(
    (sum, component) => sum + Math.round(Number(component.weight) * 100),
    0,
  );

  if (components.length !== 3 || assessmentCount !== 2 || examCount !== 1) {
    throw new ResultCalculationRepositoryError(
      "The active grading configuration must contain exactly CA 1, CA 2 and one Examination component.",
      409,
    );
  }
  if (weightHundredths !== 10_000) {
    throw new ResultCalculationRepositoryError(
      "The active grading configuration has invalid component weights. They must total 100.00%.",
      409,
    );
  }
  if (configuration.gradeBands.length < 2) {
    throw new ResultCalculationRepositoryError(
      "The active grading configuration does not contain a complete grade scale.",
      409,
    );
  }
}

async function getSubjectClassContext(
  tx: Tx,
  schoolId: string,
  classSubjectId: string,
) {
  const classSubject = await tx.classSubject.findFirst({
    where: {
      id: classSubjectId,
      schoolId,
      isDeleted: false,
      isActive: true,
      class: { is: { schoolId, isDeleted: false, isActive: true } },
      subject: { is: { schoolId, isDeleted: false, isActive: true } },
    },
    select: {
      id: true,
      schoolId: true,
      classId: true,
      subjectId: true,
      programId: true,
      isCompulsory: true,
      subject: { select: { id: true, name: true, code: true } },
      class: { select: { id: true, name: true } },
    },
  });

  if (!classSubject) {
    throw new ResultCalculationRepositoryError(
      "The selected class subject is not active or does not belong to this school.",
      404,
    );
  }

  return classSubject;
}

async function listSubjectEnrollments(
  tx: Tx,
  schoolId: string,
  context: AcademicContext,
  classId: string,
  programId: string | null,
) {
  const enrollments = await tx.enrollment.findMany({
    where: {
      classId,
      programId,
      academicSessionId: context.academicSessionId,
      isDeleted: false,
      // Keep completed/transferred enrollments in the period cohort. The
      // selected enrollment is the academic-history link, not the student's
      // current global status.
      OR: [{ termId: context.termId }, { termId: null }],
      student: {
        schoolId,
        isDeleted: false,
      },
    },
    select: {
      id: true,
      termId: true,
      status: true,
      sectionId: true,
      section: { select: { id: true, name: true } },
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          middleName: true,
          lastName: true,
        },
      },
    },
    orderBy: [
      { student: { lastName: "asc" } },
      { student: { firstName: "asc" } },
      { student: { admissionNumber: "asc" } },
    ],
  });

  // A term-specific enrollment takes precedence over a session-wide enrollment.
  const byStudent = new Map<string, (typeof enrollments)[number]>();
  for (const enrollment of enrollments) {
    const current = byStudent.get(enrollment.student.id);
    if (!current || (current.termId === null && enrollment.termId === context.termId)) {
      byStudent.set(enrollment.student.id, enrollment);
    }
  }
  return [...byStudent.values()];
}

function expectedSource(
  entryMode: Configuration["entryMode"],
  componentType: Configuration["components"][number]["type"],
): "MANUAL" | "AUTOMATIC" {
  if (entryMode === "MANUAL") return "MANUAL";
  if (entryMode === "HYBRID" && componentType === "ASSESSMENT") return "MANUAL";
  return "AUTOMATIC";
}

async function calculateSubjectResultsInTransaction(
  tx: Tx,
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: CalculateSubjectResultsInput,
): Promise<SubjectCalculationResult> {
  await lockAcademicPeriod(tx, scope.schoolId, context);
  const classSubjectLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "ClassSubject"
    WHERE "id" = ${input.classSubjectId}
      AND "schoolId" = ${scope.schoolId}
      AND "isDeleted" = false
      AND "isActive" = true
    FOR UPDATE
  `);
  if (!classSubjectLock[0]) {
    throw new ResultCalculationRepositoryError("The selected class subject is no longer writable.", 409);
  }

  const classSubject = await getSubjectClassContext(tx, scope.schoolId, input.classSubjectId);
  await assertTeacherCanManageClassSubject(
    tx,
    scope.schoolId,
    actorUserId,
    classSubject.classId,
    context.academicSessionId,
    classSubject.id,
  );

  const configuration = await getActiveConfiguration(tx, scope.schoolId, context);
  const enrollments = await listSubjectEnrollments(
    tx,
    scope.schoolId,
    context,
    classSubject.classId,
    classSubject.programId,
  );
  if (enrollments.length === 0) {
    throw new ResultCalculationRepositoryError(
      "No active student enrollments were found for this class subject and academic term.",
      409,
    );
  }

  const studentIds = enrollments.map((enrollment) => enrollment.student.id);
  const existingResults = await tx.subjectResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classSubjectId: classSubject.id,
      isDeleted: false,
    },
    select: {
      id: true,
      studentId: true,
      status: true,
      gradingConfigurationId: true,
    },
  });

  if (existingResults.some((result) => result.status === "PUBLISHED")) {
    throw new ResultCalculationRepositoryError(
      "At least one result for this class subject has already been published. Published results and their positions are immutable; use the result-amendment workflow instead of recalculating this group.",
      409,
    );
  }
  if (existingResults.some((result) => result.gradingConfigurationId !== configuration.id)) {
    throw new ResultCalculationRepositoryError(
      "Existing subject results are linked to a different or unknown grading configuration. Resolve the historical configuration mapping before recalculating this class subject.",
      409,
    );
  }

  const componentIds = configuration.components.map((component) => component.id);
  const savedScores = await tx.subjectComponentScore.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classSubjectId: classSubject.id,
      studentId: { in: studentIds },
      gradingComponentId: { in: componentIds },
      isDeleted: false,
    },
    select: {
      studentId: true,
      gradingComponentId: true,
      componentName: true,
      score: true,
      maximumMarks: true,
      weight: true,
      source: true,
      gradingComponent: { select: { configurationId: true, type: true } },
    },
  });

  const scoresByStudent = new Map<string, typeof savedScores>();
  for (const savedScore of savedScores) {
    const bucket = scoresByStudent.get(savedScore.studentId) ?? [];
    bucket.push(savedScore);
    scoresByStudent.set(savedScore.studentId, bucket);
  }

  const incompleteStudents: IncompleteStudentResult[] = [];
  let calculatedCount = 0;

  for (const enrollment of enrollments) {
    const student = enrollment.student;
    const studentScores = scoresByStudent.get(student.id) ?? [];
    const scoreMap = new Map(studentScores.map((score) => [score.gradingComponentId, score]));
    const missingComponents = configuration.components
      .filter((component) => !scoreMap.has(component.id))
      .map((component) => component.name);

    if (missingComponents.length > 0) {
      incompleteStudents.push({
        studentId: student.id,
        admissionNumber: student.admissionNumber,
        studentName: studentName(student),
        missingComponents,
      });
      continue;
    }

    const normalizedScores = configuration.components.map((component) => {
      const saved = scoreMap.get(component.id)!;
      if (saved.gradingComponent.configurationId !== configuration.id) {
        throw new ResultCalculationRepositoryError(
          `Saved score for ${component.name} belongs to a different grading configuration.`,
          409,
        );
      }
      if (saved.gradingComponent.type !== component.type) {
        throw new ResultCalculationRepositoryError(
          `Saved score for ${component.name} has an inconsistent component type.`,
          409,
        );
      }
      if (saved.source !== expectedSource(configuration.entryMode, component.type)) {
        throw new ResultCalculationRepositoryError(
          `The saved score source for ${component.name} does not match the ${configuration.entryMode} entry mode.`,
          409,
        );
      }
      return {
        gradingComponentId: component.id,
        componentName: saved.componentName,
        score: Number(saved.score),
        maximumMarks: Number(saved.maximumMarks),
        weight: Number(saved.weight),
        source: saved.source,
      };
    });

    let snapshot;
    try {
      snapshot = calculateSubjectSnapshot(
        configuration.components.map((component) => ({
          id: component.id,
          name: component.name,
          type: component.type,
          maximumMarks: Number(component.maximumMarks),
          weight: Number(component.weight),
          sequence: component.sequence,
        })),
        normalizedScores,
        configuration.gradeBands.map((band) => ({
          minimumScore: Number(band.minimumScore),
          maximumScore: Number(band.maximumScore),
          grade: band.grade,
          remark: band.remark,
          isPassing: band.isPassing,
          sequence: band.sequence,
        })),
      );
    } catch (error) {
      if (error instanceof Error) {
        throw new ResultCalculationRepositoryError(error.message, 409);
      }
      throw error;
    }

    await tx.subjectResult.upsert({
      where: {
        studentId_academicSessionId_termId_classSubjectId: {
          studentId: student.id,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classSubjectId: classSubject.id,
        },
      },
      create: {
        schoolId: scope.schoolId,
        studentId: student.id,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        classSubjectId: classSubject.id,
        gradingConfigurationId: configuration.id,
        assessmentPercentage: decimal(snapshot.assessmentPercentage),
        assessmentContribution: decimal(snapshot.assessmentContribution),
        examPercentage: decimal(snapshot.examPercentage),
        examContribution: decimal(snapshot.examContribution),
        finalPercentage: decimal(snapshot.finalPercentage),
        grade: snapshot.grade,
        remark: snapshot.remark,
        position: null,
        status: "DRAFT",
        isDeleted: false,
      },
      update: {
        gradingConfigurationId: configuration.id,
        assessmentPercentage: decimal(snapshot.assessmentPercentage),
        assessmentContribution: decimal(snapshot.assessmentContribution),
        examPercentage: decimal(snapshot.examPercentage),
        examContribution: decimal(snapshot.examContribution),
        finalPercentage: decimal(snapshot.finalPercentage),
        grade: snapshot.grade,
        remark: snapshot.remark,
        position: null,
        status: "DRAFT",
        isDeleted: false,
      },
    });
    calculatedCount += 1;
  }

  // Existing draft results for students whose component marks are now incomplete
  // must not remain rankable as if they still represented a complete result.
  const incompleteIds = incompleteStudents.map((student) => student.studentId);
  if (incompleteIds.length > 0) {
    await tx.subjectResult.updateMany({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        classSubjectId: classSubject.id,
        studentId: { in: incompleteIds },
        status: "DRAFT",
        isDeleted: false,
      },
      data: { isDeleted: true, position: null },
    });
  }

  const draftResults = await tx.subjectResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classSubjectId: classSubject.id,
      gradingConfigurationId: configuration.id,
      status: "DRAFT",
      isDeleted: false,
    },
    select: {
      id: true,
      studentId: true,
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          middleName: true,
          lastName: true,
        },
      },
      finalPercentage: true,
      grade: true,
      remark: true,
      assessmentPercentage: true,
      assessmentContribution: true,
      examPercentage: true,
      examContribution: true,
    },
  });

  const ranked = rankCompetition(draftResults.map((result) => ({
    id: result.id,
    score: Number(result.finalPercentage),
  })));
  const positionByResult = new Map(ranked.map((result) => [result.id, result.position]));

  await updateResultPositions(
    tx,
    "SubjectResult",
    draftResults.map((result) => ({
      id: result.id,
      position: positionByResult.get(result.id)!,
    })),
  );

  const rows: CalculatedSubjectRow[] = draftResults
    .map((result) => {
      const student = result.student;
      return {
        studentId: student.id,
        admissionNumber: student.admissionNumber,
        studentName: studentName(student),
        subjectResultId: result.id,
        total: Number(result.finalPercentage),
        assessmentPercentage: Number(result.assessmentPercentage),
        assessmentContribution: Number(result.assessmentContribution),
        examPercentage: Number(result.examPercentage),
        examContribution: Number(result.examContribution),
        finalPercentage: Number(result.finalPercentage),
        grade: result.grade,
        remark: result.remark,
        position: positionByResult.get(result.id) ?? null,
      } satisfies CalculatedSubjectRow;
    })
    .sort((a, b) => (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER));

  return {
    academicSession: { id: context.academicSessionId, name: context.academicSessionName },
    term: { id: context.termId!, name: context.termName!, sequence: context.term!.sequence },
    class: classSubject.class,
    subject: classSubject.subject,
    gradingConfiguration: { id: configuration.id, name: configuration.name },
    rankingScope: "CLASS_SUBJECT",
    rankingMethod: "COMPETITION",
    calculatedCount,
    incompleteCount: incompleteStudents.length,
    incompleteStudents,
    results: rows,
  };
}

export async function calculateSubjectResultsRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: CalculateSubjectResultsInput,
): Promise<SubjectCalculationResult> {
  return prisma.$transaction(
    (tx) => calculateSubjectResultsInTransaction(tx, scope, actorUserId, context, input),
    { isolationLevel: "Serializable", timeout: 60_000 },
  );
}

async function calculateTermResultsInTransaction(
  tx: Tx,
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: CalculateTermResultsInput,
): Promise<TermCalculationResult> {
  await lockAcademicPeriod(tx, scope.schoolId, context);

  const classLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "AcademicClass"
    WHERE "id" = ${input.classId}
      AND "schoolId" = ${scope.schoolId}
      AND "isDeleted" = false
      AND "isActive" = true
    FOR UPDATE
  `);
  if (!classLock[0]) {
    throw new ResultCalculationRepositoryError(
      "The selected class is not active or does not belong to this school.",
      404,
    );
  }

  const academicClass = await tx.academicClass.findFirst({
    where: { id: input.classId, schoolId: scope.schoolId, isDeleted: false, isActive: true },
    select: { id: true, name: true },
  });
  if (!academicClass) {
    throw new ResultCalculationRepositoryError("The selected class could not be found.", 404);
  }

  const classSubjects = await tx.classSubject.findMany({
    where: {
      schoolId: scope.schoolId,
      classId: academicClass.id,
      isDeleted: false,
      isActive: true,
      class: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
      subject: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
    },
    select: {
      id: true,
      programId: true,
      isCompulsory: true,
      subject: { select: { id: true, name: true, code: true } },
    },
    orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
  });

  if (classSubjects.length === 0) {
    throw new ResultCalculationRepositoryError(
      "No active subjects are assigned to the selected class.",
      409,
    );
  }

  // Reuse the existing teacher/class-subject policy for every subject in the
  // class. A teacher who only manages one subject cannot calculate the entire
  // class report; a class-level permission middleware can authorize admins.
  await Promise.all(classSubjects.map((classSubject) =>
    assertTeacherCanManageClassSubject(
      tx,
      scope.schoolId,
      actorUserId,
      academicClass.id,
      context.academicSessionId,
      classSubject.id,
    ),
  ));

  const configuration = await getActiveConfiguration(tx, scope.schoolId, context);
  if (configuration.gradeBands.some((band) => band.isPassing === null)) {
    throw new ResultCalculationRepositoryError(
      "This grading configuration has grade bands without a pass/fail setting. Update each grade band before calculating term summaries; the system will not guess which grades count as passing.",
      409,
    );
  }

  const enrollments = await tx.enrollment.findMany({
    where: {
      classId: academicClass.id,
      academicSessionId: context.academicSessionId,
      isDeleted: false,
      // The enrollment's selected-period record determines cohort membership.
      // Do not filter by the student's present-day status when calculating an
      // active period's retained academic record.
      OR: [{ termId: context.termId }, { termId: null }],
      student: { schoolId: scope.schoolId, isDeleted: false },
    },
    select: {
      termId: true,
      programId: true,
      sectionId: true,
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          middleName: true,
          lastName: true,
        },
      },
    },
    orderBy: [
      { student: { lastName: "asc" } },
      { student: { firstName: "asc" } },
      { student: { admissionNumber: "asc" } },
    ],
  });

  const enrollmentByStudent = new Map<string, (typeof enrollments)[number]>();
  for (const enrollment of enrollments) {
    const current = enrollmentByStudent.get(enrollment.student.id);
    if (!current || (current.termId === null && enrollment.termId === context.termId)) {
      enrollmentByStudent.set(enrollment.student.id, enrollment);
    }
  }
  const cohort = [...enrollmentByStudent.values()];
  if (cohort.length === 0) {
    throw new ResultCalculationRepositoryError(
      "No active student enrollments were found for the selected class and academic term.",
      409,
    );
  }

  const studentIds = cohort.map((enrollment) => enrollment.student.id);
  const classSubjectIds = classSubjects.map((classSubject) => classSubject.id);
  const subjectResults = await tx.subjectResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      studentId: { in: studentIds },
      classSubjectId: { in: classSubjectIds },
      isDeleted: false,
    },
    select: {
      id: true,
      studentId: true,
      classSubjectId: true,
      gradingConfigurationId: true,
      finalPercentage: true,
      status: true,
    },
  });

  if (subjectResults.some((result) => result.gradingConfigurationId !== configuration.id)) {
    throw new ResultCalculationRepositoryError(
      "One or more subject results use a different or unknown grading configuration. Resolve the historical result mapping before calculating the term result.",
      409,
    );
  }

  const existingTermResults = await tx.termResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      studentId: { in: studentIds },
      isDeleted: false,
    },
    select: { id: true, studentId: true, classId: true, status: true, gradingConfigurationId: true },
  });
  if (existingTermResults.some((result) => result.classId !== academicClass.id)) {
    throw new ResultCalculationRepositoryError(
      "A student already has a term result for this academic period in a different class. Resolve the student's class-transfer history before recalculating this class.",
      409,
    );
  }
  if (existingTermResults.some((result) => result.status === "PUBLISHED")) {
    throw new ResultCalculationRepositoryError(
      "At least one term result for this class has already been published. Published results and their positions are immutable; use the result-amendment workflow instead of recalculating the class.",
      409,
    );
  }
  if (existingTermResults.some((result) => result.gradingConfigurationId !== configuration.id)) {
    throw new ResultCalculationRepositoryError(
      "Existing term results are linked to a different or unknown grading configuration. Resolve the historical configuration mapping before recalculating the class.",
      409,
    );
  }

  const subjectResultByStudent = new Map<string, Map<string, (typeof subjectResults)[number]>>();
  for (const result of subjectResults) {
    const studentMap = subjectResultByStudent.get(result.studentId) ?? new Map();
    studentMap.set(result.classSubjectId, result);
    subjectResultByStudent.set(result.studentId, studentMap);
  }

  const gradeBands = configuration.gradeBands.map((band) => ({
    minimumScore: Number(band.minimumScore),
    maximumScore: Number(band.maximumScore),
    grade: band.grade,
    remark: band.remark,
    isPassing: band.isPassing,
    sequence: band.sequence,
  }));

  const incompleteStudents: IncompleteStudentResult[] = [];
  const calculatedByProgram = new Map<string, Array<{
    student: (typeof cohort)[number]["student"];
    programId: string | null;
    sectionId: string;
    totalResultId: string;
    totalScore: number;
    averageScore: number;
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    grade: string;
    remark: string;
  }>>();

  for (const enrollment of cohort) {
    const eligibleSubjects = classSubjects.filter((classSubject) =>
      classSubject.programId === null || classSubject.programId === enrollment.programId,
    );
    const resultMap = subjectResultByStudent.get(enrollment.student.id) ?? new Map();
    const missingSubjects: string[] = [];
    const completedSubjectScores: Array<{ finalPercentage: number; isPassing: boolean }> = [];

    for (const classSubject of eligibleSubjects) {
      const subjectResult = resultMap.get(classSubject.id);
      if (!subjectResult) {
        if (classSubject.isCompulsory) missingSubjects.push(classSubject.subject.name);
        continue;
      }
      const band = findGradeBand(Number(subjectResult.finalPercentage), gradeBands);
      if (band.isPassing === null) {
        throw new ResultCalculationRepositoryError(
          `The grade band ${band.grade} has no pass/fail definition. Update the grading configuration before calculating term results.`,
          409,
        );
      }
      completedSubjectScores.push({
        finalPercentage: Number(subjectResult.finalPercentage),
        isPassing: band.isPassing,
      });
    }

    if (eligibleSubjects.length === 0) {
      missingSubjects.push("No subjects are assigned to this student's program.");
    }

    if (missingSubjects.length > 0 || completedSubjectScores.length === 0) {
      incompleteStudents.push({
        studentId: enrollment.student.id,
        admissionNumber: enrollment.student.admissionNumber,
        studentName: studentName(enrollment.student),
        missingSubjects: missingSubjects.length ? missingSubjects : ["No completed subject results."],
      });
      continue;
    }

    const summary = calculateTermSummary(completedSubjectScores, gradeBands);
    const saved = await tx.termResult.upsert({
      where: {
        studentId_academicSessionId_termId: {
          studentId: enrollment.student.id,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
        },
      },
      create: {
        schoolId: scope.schoolId,
        studentId: enrollment.student.id,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        classId: academicClass.id,
        sectionId: enrollment.sectionId,
        programId: enrollment.programId,
        gradingConfigurationId: configuration.id,
        totalScore: decimal(summary.totalScore),
        averageScore: decimal(summary.averageScore),
        totalSubjects: summary.totalSubjects,
        passedSubjects: summary.passedSubjects,
        failedSubjects: summary.failedSubjects,
        grade: summary.grade,
        remark: summary.remark,
        position: null,
        status: "DRAFT",
        isDeleted: false,
      },
      update: {
        classId: academicClass.id,
        sectionId: enrollment.sectionId,
        programId: enrollment.programId,
        gradingConfigurationId: configuration.id,
        totalScore: decimal(summary.totalScore),
        averageScore: decimal(summary.averageScore),
        totalSubjects: summary.totalSubjects,
        passedSubjects: summary.passedSubjects,
        failedSubjects: summary.failedSubjects,
        grade: summary.grade,
        remark: summary.remark,
        position: null,
        status: "DRAFT",
        isDeleted: false,
      },
    });

    const groupKey = enrollment.programId ?? "__NO_PROGRAM__";
    const bucket = calculatedByProgram.get(groupKey) ?? [];
    bucket.push({
      student: enrollment.student,
      programId: enrollment.programId,
      sectionId: enrollment.sectionId,
      totalResultId: saved.id,
      totalScore: summary.totalScore,
      averageScore: summary.averageScore,
      totalSubjects: summary.totalSubjects,
      passedSubjects: summary.passedSubjects,
      failedSubjects: summary.failedSubjects,
      grade: summary.grade,
      remark: summary.remark,
    });
    calculatedByProgram.set(groupKey, bucket);
  }

  const incompleteIds = incompleteStudents.map((student) => student.studentId);
  if (incompleteIds.length > 0) {
    await tx.termResult.updateMany({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        classId: academicClass.id,
        studentId: { in: incompleteIds },
        status: "DRAFT",
        isDeleted: false,
      },
      data: { isDeleted: true, position: null },
    });
  }

  const results: CalculatedTermRow[] = [];
  for (const group of calculatedByProgram.values()) {
    const ranked = rankCompetition(group.map((item) => ({
      id: item.totalResultId,
      score: item.averageScore,
    })));
    const positionById = new Map(ranked.map((item) => [item.id, item.position]));
    await updateResultPositions(
      tx,
      "TermResult",
      group.map((item) => ({
        id: item.totalResultId,
        position: positionById.get(item.totalResultId)!,
      })),
    );

    for (const item of group) {
      results.push({
        studentId: item.student.id,
        admissionNumber: item.student.admissionNumber,
        studentName: studentName(item.student),
        termResultId: item.totalResultId,
        totalScore: item.totalScore,
        averageScore: item.averageScore,
        totalSubjects: item.totalSubjects,
        passedSubjects: item.passedSubjects,
        failedSubjects: item.failedSubjects,
        grade: item.grade,
        remark: item.remark,
        position: positionById.get(item.totalResultId) ?? null,
        programId: item.programId,
        sectionId: item.sectionId,
      });
    }
  }

  results.sort((a, b) => {
    const programCompare = (a.programId ?? "").localeCompare(b.programId ?? "");
    if (programCompare !== 0) return programCompare;
    return (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER);
  });

  return {
    academicSession: { id: context.academicSessionId, name: context.academicSessionName },
    term: { id: context.termId!, name: context.termName!, sequence: context.term!.sequence },
    class: academicClass,
    gradingConfiguration: { id: configuration.id, name: configuration.name },
    rankingScope: "CLASS_AND_PROGRAM_ACROSS_SECTIONS",
    rankingMethod: "COMPETITION",
    calculatedCount: results.length,
    incompleteCount: incompleteStudents.length,
    incompleteStudents,
    results,
  };
}

export async function calculateTermResultsRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: CalculateTermResultsInput,
): Promise<TermCalculationResult> {
  return prisma.$transaction(
    (tx) => calculateTermResultsInTransaction(tx, scope, actorUserId, context, input),
    { isolationLevel: "Serializable", timeout: 60_000 },
  );
}
