import { randomUUID } from "node:crypto";
import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
import { assertTeacherCanManageClassSubject } from "../exams/exam-access-policy.repository.js";

import type {
  ListPublicationBatchesQuery,
  SubmitSubjectResultsInput,
  SubmitTermResultsInput,
  UpdatePublicationSettingsInput,
  ReportCardVisibilityInput,
} from "./result-publication.schema.js";
import type {
  PublicationBatchListResult,
  PublicationBatchSummary,
  VerifiedAcademicScope,
} from "./result-publication.types.js";

type Tx = Prisma.TransactionClient;

const batchInclude = {
  academicSession: { select: { id: true, name: true } },
  term: { select: { id: true, name: true } },
  academicClass: { select: { id: true, name: true } },
  classSubject: {
    select: {
      id: true,
      subject: { select: { name: true, code: true } },
    },
  },
  items: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      subjectResultId: true,
      termResultId: true,
      snapshot: true,
      subjectResult: {
        select: {
          student: { select: { id: true, admissionNumber: true, firstName: true, middleName: true, lastName: true } },
          finalPercentage: true,
          grade: true,
          remark: true,
          position: true,
        },
      },
      termResult: {
        select: {
          student: { select: { id: true, admissionNumber: true, firstName: true, middleName: true, lastName: true } },
          totalScore: true,
          averageScore: true,
          totalSubjects: true,
          passedSubjects: true,
          failedSubjects: true,
          grade: true,
          remark: true,
          position: true,
        },
      },
    },
  },
  events: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      action: true,
      note: true,
      actorUserId: true,
      createdAt: true,
    },
  },
} satisfies Prisma.ResultPublicationBatchInclude;

const batchReviewInclude = {
  ...batchInclude,
  items: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      subjectResultId: true,
      termResultId: true,
      snapshot: true,
      subjectResult: {
        select: {
          id: true,
          studentId: true,
          assessmentPercentage: true,
          assessmentContribution: true,
          examPercentage: true,
          examContribution: true,
          finalPercentage: true,
          grade: true,
          remark: true,
          position: true,
          gradingConfigurationId: true,
          updatedAt: true,
          status: true,
          isDeleted: true,
        },
      },
      termResult: {
        select: {
          id: true,
          studentId: true,
          totalScore: true,
          averageScore: true,
          totalSubjects: true,
          passedSubjects: true,
          failedSubjects: true,
          grade: true,
          remark: true,
          position: true,
          gradingConfigurationId: true,
          updatedAt: true,
          status: true,
          isDeleted: true,
        },
      },
    },
  },
} satisfies Prisma.ResultPublicationBatchInclude;

type PublicationBatch = Prisma.ResultPublicationBatchGetPayload<{
  include: typeof batchInclude;
}>;
type ReviewBatch = Prisma.ResultPublicationBatchGetPayload<{
  include: typeof batchReviewInclude;
}>;

export class ResultPublicationRepositoryError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultPublicationRepositoryError";
  }
}

function toSubjectSnapshot(result: {
  id: string;
  studentId: string;
  assessmentPercentage: Prisma.Decimal;
  assessmentContribution: Prisma.Decimal;
  examPercentage: Prisma.Decimal;
  examContribution: Prisma.Decimal;
  finalPercentage: Prisma.Decimal;
  grade: string;
  remark: string;
  position: number | null;
  gradingConfigurationId: string | null;
  updatedAt: Date;
}): Prisma.InputJsonObject {
  return {
    type: "SUBJECT",
    id: result.id,
    studentId: result.studentId,
    assessmentPercentage: result.assessmentPercentage.toString(),
    assessmentContribution: result.assessmentContribution.toString(),
    examPercentage: result.examPercentage.toString(),
    examContribution: result.examContribution.toString(),
    finalPercentage: result.finalPercentage.toString(),
    grade: result.grade,
    remark: result.remark,
    position: result.position,
    gradingConfigurationId: result.gradingConfigurationId,
    updatedAt: result.updatedAt.toISOString(),
  };
}

function toTermSnapshot(result: {
  id: string;
  studentId: string;
  totalScore: Prisma.Decimal;
  averageScore: Prisma.Decimal;
  totalSubjects: number;
  passedSubjects: number;
  failedSubjects: number;
  grade: string;
  remark: string;
  position: number | null;
  gradingConfigurationId: string | null;
  updatedAt: Date;
}): Prisma.InputJsonObject {
  return {
    type: "TERM",
    id: result.id,
    studentId: result.studentId,
    totalScore: result.totalScore.toString(),
    averageScore: result.averageScore.toString(),
    totalSubjects: result.totalSubjects,
    passedSubjects: result.passedSubjects,
    failedSubjects: result.failedSubjects,
    grade: result.grade,
    remark: result.remark,
    position: result.position,
    gradingConfigurationId: result.gradingConfigurationId,
    updatedAt: result.updatedAt.toISOString(),
  };
}

function assertSubjectSnapshotMatches(item: Pick<ReviewBatch["items"][number], "snapshot" | "subjectResult">): void {
  const result = item.subjectResult;
  if (!result || result.isDeleted || result.status !== "DRAFT") {
    throw new ResultPublicationRepositoryError(
      "A subject result in this batch is no longer an available draft. Refresh the batch and review it again.",
      409,
    );
  }
  const current = toSubjectSnapshot(result);
  if (!jsonSnapshotsEqual(current, item.snapshot)) {
    throw new ResultPublicationRepositoryError(
      "A subject result changed after it was submitted. The batch cannot be approved or published until it is submitted for review again.",
      409,
    );
  }
}

function assertTermSnapshotMatches(item: Pick<ReviewBatch["items"][number], "snapshot" | "termResult">): void {
  const result = item.termResult;
  if (!result || result.isDeleted || result.status !== "DRAFT") {
    throw new ResultPublicationRepositoryError(
      "A term result in this batch is no longer an available draft. Refresh the batch and review it again.",
      409,
    );
  }
  const current = toTermSnapshot(result);
  if (!jsonSnapshotsEqual(current, item.snapshot)) {
    throw new ResultPublicationRepositoryError(
      "A term result changed after it was submitted. The batch cannot be approved or published until it is submitted for review again.",
      409,
    );
  }
}

function jsonSnapshotsEqual(current: Prisma.InputJsonObject, stored: Prisma.JsonValue): boolean {
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return false;
  const currentKeys = Object.keys(current).sort();
  const storedRecord = stored as Record<string, Prisma.JsonValue>;
  const storedKeys = Object.keys(storedRecord).sort();
  if (currentKeys.length !== storedKeys.length) return false;
  return currentKeys.every((key, index) => {
    if (key !== storedKeys[index]) return false;
    return current[key] === storedRecord[key];
  });
}

async function lockAcademicPeriod(tx: Tx, scope: VerifiedAcademicScope, context: AcademicContext) {
  const session = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id" FROM "AcademicSession"
    WHERE "id" = ${context.academicSessionId}
      AND "schoolId" = ${scope.schoolId}
      AND "isDeleted" = false AND "isActive" = true
    FOR UPDATE
  `);
  if (!session[0]) {
    throw new ResultPublicationRepositoryError("The academic session is no longer writable.", 409);
  }

  const term = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id" FROM "Term"
    WHERE "id" = ${context.termId!}
      AND "academicSessionId" = ${context.academicSessionId}
      AND "isDeleted" = false AND "isActive" = true
    FOR UPDATE
  `);
  if (!term[0]) {
    throw new ResultPublicationRepositoryError("The academic term is no longer writable.", 409);
  }
}

async function listPeriodEnrollments(
  tx: Tx,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  classId: string,
  programId?: string | null,
) {
  const enrollments = await tx.enrollment.findMany({
    where: {
      classId,
      academicSessionId: context.academicSessionId,
      isDeleted: false,
      ...(programId !== undefined ? { programId } : {}),
      OR: [{ termId: context.termId }, { termId: null }],
      student: { schoolId: scope.schoolId, isDeleted: false },
    },
    select: { id: true, termId: true, studentId: true, programId: true },
    orderBy: [{ studentId: "asc" }, { termId: "desc" }],
  });

  const byStudent = new Map<string, (typeof enrollments)[number]>();
  for (const enrollment of enrollments) {
    const previous = byStudent.get(enrollment.studentId);
    if (!previous || (previous.termId === null && enrollment.termId === context.termId)) {
      byStudent.set(enrollment.studentId, enrollment);
    }
  }
  return [...byStudent.values()];
}

async function assertGradingConfigurationInScope(
  tx: Tx,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  gradingConfigurationId: string,
): Promise<void> {
  const configuration = await tx.gradingConfiguration.findFirst({
    where: {
      id: gradingConfigurationId,
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      isDeleted: false,
      status: { in: ["ACTIVE", "ARCHIVED"] },
      OR: [{ termId: context.termId }, { termId: null }],
    },
    select: { id: true },
  });
  if (!configuration) {
    throw new ResultPublicationRepositoryError(
      "The grading configuration recorded on these results is no longer available for this academic period. Resolve the configuration history before publication.",
      409,
    );
  }
}

async function assertNoOpenBatchForItems(
  tx: Tx,
  scope: VerifiedAcademicScope,
  resultIds: string[],
  resultType: "SUBJECT" | "TERM",
): Promise<void> {
  if (!resultIds.length) return;
  const existing = await tx.resultPublicationBatchItem.findFirst({
    where: {
      ...(resultType === "SUBJECT"
        ? { subjectResultId: { in: resultIds } }
        : { termResultId: { in: resultIds } }),
      batch: {
        is: {
          schoolId: scope.schoolId,
          status: { in: ["SUBMITTED", "APPROVED"] },
        },
      },
    },
    select: { id: true },
  });
  if (existing) {
    throw new ResultPublicationRepositoryError(
      "One or more results already belong to a publication batch awaiting review or publication.",
      409,
    );
  }
}

async function submitSubjectBatchInTransaction(
  tx: Tx,
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: SubmitSubjectResultsInput,
) {
  await lockAcademicPeriod(tx, scope, context);

  const classSubject = await tx.classSubject.findFirst({
    where: {
      id: input.classSubjectId,
      schoolId: scope.schoolId,
      isDeleted: false,
      isActive: true,
      class: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
      subject: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
    },
    select: {
      id: true,
      classId: true,
      programId: true,
      class: { select: { id: true, name: true } },
    },
  });
  if (!classSubject) {
    throw new ResultPublicationRepositoryError("The class subject is not active or was not found.", 404);
  }

  await assertTeacherCanManageClassSubject(
    tx,
    scope.schoolId,
    actorUserId,
    classSubject.classId,
    context.academicSessionId,
    classSubject.id,
  );

  const enrollments = await listPeriodEnrollments(
    tx,
    scope,
    context,
    classSubject.classId,
    classSubject.programId,
  );
  if (!enrollments.length) {
    throw new ResultPublicationRepositoryError("There are no enrolled students in this class subject for the selected term.", 409);
  }
  const studentIds = enrollments.map((entry) => entry.studentId);

  const results = await tx.subjectResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classSubjectId: classSubject.id,
      studentId: { in: studentIds },
      isDeleted: false,
    },
    orderBy: [{ position: "asc" }, { studentId: "asc" }],
  });

  if (results.length !== studentIds.length) {
    const resultStudentIds = new Set(results.map((result) => result.studentId));
    const missingCount = studentIds.filter((id) => !resultStudentIds.has(id)).length;
    throw new ResultPublicationRepositoryError(
      `${missingCount} enrolled student(s) do not have a calculated subject result. Complete result entry and calculation before submitting for approval.`,
      409,
    );
  }
  if (results.some((result) => result.status !== "DRAFT")) {
    throw new ResultPublicationRepositoryError("Only draft subject results can be submitted for approval.", 409);
  }
  if (results.some((result) => !result.gradingConfigurationId)) {
    throw new ResultPublicationRepositoryError("Every subject result must reference the grading configuration used to calculate it.", 409);
  }
  const configurationIds = new Set(results.map((result) => result.gradingConfigurationId));
  if (configurationIds.size !== 1) {
    throw new ResultPublicationRepositoryError("The subject results use different grading configurations. Reconcile them before publication.", 409);
  }
  await assertGradingConfigurationInScope(tx, scope, context, [...configurationIds][0]!);

  await assertNoOpenBatchForItems(tx, scope, results.map((result) => result.id), "SUBJECT");

  const pendingAmendment = await tx.resultAmendment.findFirst({
    where: {
      schoolId: scope.schoolId,
      status: "PENDING",
      isDeleted: false,
      subjectResultId: { in: results.map((result) => result.id) },
    },
    select: { id: true },
  });
  if (pendingAmendment) {
    throw new ResultPublicationRepositoryError("A subject result has a pending amendment. Resolve it before publication.", 409);
  }

  const batch = await tx.resultPublicationBatch.create({
    data: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      scope: "SUBJECT",
      classId: classSubject.classId,
      classSubjectId: classSubject.id,
      gradingConfigurationId: [...configurationIds][0]!,
      status: "SUBMITTED",
      submittedById: actorUserId,
      submissionNote: input.note?.trim() || null,
      submittedAt: new Date(),
      events: {
        create: {
          // ResultPublicationEvent has its own required School relation;
          // the parent batch relation only supplies batchId, not schoolId.
          school: { connect: { id: scope.schoolId } },
          actor: { connect: { id: actorUserId } },
          action: "SUBMITTED",
          note: input.note?.trim() || null,
          details: { scope: "SUBJECT", itemCount: results.length },
        },
      },
    },
  });

  await tx.resultPublicationBatchItem.createMany({
    data: results.map((result) => ({
      id: randomUUID(),
      schoolId: scope.schoolId,
      batchId: batch.id,
      subjectResultId: result.id,
      termResultId: null,
      snapshot: toSubjectSnapshot(result),
    })),
  });

  const completeBatch = await tx.resultPublicationBatch.findFirst({
    where: { id: batch.id, schoolId: scope.schoolId },
    include: batchInclude,
  });
  if (!completeBatch) {
    throw new ResultPublicationRepositoryError("The submitted subject publication batch could not be reloaded.", 500);
  }

  return toBatchSummary(completeBatch);
}

async function submitTermBatchInTransaction(
  tx: Tx,
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: SubmitTermResultsInput,
) {
  await lockAcademicPeriod(tx, scope, context);

  const academicClass = await tx.academicClass.findFirst({
    where: {
      id: input.classId,
      schoolId: scope.schoolId,
      isDeleted: false,
      isActive: true,
    },
    select: { id: true, name: true },
  });
  if (!academicClass) {
    throw new ResultPublicationRepositoryError("The selected class is not active or was not found.", 404);
  }

  const enrollments = await listPeriodEnrollments(tx, scope, context, academicClass.id);
  if (!enrollments.length) {
    throw new ResultPublicationRepositoryError("There are no enrolled students in this class for the selected term.", 409);
  }
  const studentIds = enrollments.map((entry) => entry.studentId);

  const results = await tx.termResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: academicClass.id,
      studentId: { in: studentIds },
      isDeleted: false,
    },
    orderBy: [{ position: "asc" }, { studentId: "asc" }],
  });

  if (results.length !== studentIds.length) {
    const resultStudentIds = new Set(results.map((result) => result.studentId));
    const missingStudentIds = studentIds.filter((id) => !resultStudentIds.has(id));

    // Rebuild the same student/program/subject view used by term calculation.
    // A term result is skipped when a compulsory class subject has no
    // SubjectResult for that student, or when no subject results exist at all.
    const diagnosticEnrollments = await tx.enrollment.findMany({
      where: {
        studentId: { in: missingStudentIds },
        classId: academicClass.id,
        academicSessionId: context.academicSessionId,
        isDeleted: false,
        OR: [{ termId: context.termId }, { termId: null }],
        student: { schoolId: scope.schoolId, isDeleted: false },
      },
      select: {
        id: true,
        termId: true,
        studentId: true,
        programId: true,
        section: { select: { name: true, code: true } },
        student: {
          select: {
            admissionNumber: true,
            firstName: true,
            middleName: true,
            lastName: true,
          },
        },
      },
      orderBy: [{ studentId: "asc" }, { termId: "desc" }],
    });

    const diagnosticEnrollmentByStudent = new Map<
      string,
      (typeof diagnosticEnrollments)[number]
    >();
    for (const enrollment of diagnosticEnrollments) {
      const previous = diagnosticEnrollmentByStudent.get(enrollment.studentId);
      if (!previous || (previous.termId === null && enrollment.termId === context.termId)) {
        diagnosticEnrollmentByStudent.set(enrollment.studentId, enrollment);
      }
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
        subject: { select: { name: true, code: true } },
      },
      orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
    });

    const classSubjectIds = classSubjects.map((item) => item.id);
    const subjectResults = classSubjectIds.length
      ? await tx.subjectResult.findMany({
          where: {
            schoolId: scope.schoolId,
            academicSessionId: context.academicSessionId,
            termId: context.termId!,
            studentId: { in: missingStudentIds },
            classSubjectId: { in: classSubjectIds },
            isDeleted: false,
          },
          select: { studentId: true, classSubjectId: true },
        })
      : [];

    const subjectResultsByStudent = new Map<string, Set<string>>();
    for (const subjectResult of subjectResults) {
      const studentSubjectIds = subjectResultsByStudent.get(subjectResult.studentId) ?? new Set<string>();
      studentSubjectIds.add(subjectResult.classSubjectId);
      subjectResultsByStudent.set(subjectResult.studentId, studentSubjectIds);
    }

    type MissingSubjectEntry = {
      classSubjectId: string;
      subjectName: string;
      subjectCode: string;
      students: string[];
    };
    const missingSubjectsByClassSubject = new Map<string, MissingSubjectEntry>();
    const otherBlockers: string[] = [];

    for (const studentId of missingStudentIds) {
      const enrollment = diagnosticEnrollmentByStudent.get(studentId);
      if (!enrollment) {
        otherBlockers.push(`${studentId}: the academic-period enrollment could not be reloaded for diagnosis.`);
        continue;
      }

      const fullName = [
        enrollment.student.firstName,
        enrollment.student.middleName,
        enrollment.student.lastName,
      ].filter(Boolean).join(" ") || "Unnamed student";
      const studentLabel = `${enrollment.student.admissionNumber} — ${fullName}`;
      const sectionLabel = enrollment.section
        ? `${enrollment.section.code || enrollment.section.name}`
        : "Section not assigned";
      const studentAndSection = `${sectionLabel} | ${studentLabel}`;
      const eligibleSubjects = classSubjects.filter(
        (classSubject) => classSubject.programId === null || classSubject.programId === enrollment.programId,
      );
      const calculatedSubjectIds = subjectResultsByStudent.get(studentId) ?? new Set<string>();

      if (eligibleSubjects.length === 0) {
        otherBlockers.push(`${studentAndSection}: no active subjects are assigned to this student's programme.`);
        continue;
      }

      const missingCompulsorySubjects = eligibleSubjects.filter(
        (classSubject) => classSubject.isCompulsory && !calculatedSubjectIds.has(classSubject.id),
      );

      for (const classSubject of missingCompulsorySubjects) {
        const current = missingSubjectsByClassSubject.get(classSubject.id) ?? {
          classSubjectId: classSubject.id,
          subjectName: classSubject.subject.name,
          subjectCode: classSubject.subject.code,
          students: [],
        };
        current.students.push(studentAndSection);
        missingSubjectsByClassSubject.set(classSubject.id, current);
      }

      if (missingCompulsorySubjects.length === 0 && calculatedSubjectIds.size === 0) {
        otherBlockers.push(`${studentAndSection}: no calculated subject results exist for this academic period.`);
      } else if (missingCompulsorySubjects.length === 0) {
        otherBlockers.push(
          `${studentAndSection}: subject results exist and no missing compulsory subject was detected, but the overall term result was not generated. Re-run term calculation and inspect its incomplete-student diagnostics.`,
        );
      }
    }

    const subjectDiagnostics = [...missingSubjectsByClassSubject.values()]
      .sort((left, right) => left.subjectName.localeCompare(right.subjectName));
    const diagnosisLines = [
      `Cannot submit overall term results for ${academicClass.name}.`,
      `${missingStudentIds.length} of ${studentIds.length} enrolled students do not have an overall term result for the selected session and term.`,
      "",
      "MISSING COMPULSORY SUBJECT CALCULATIONS",
      subjectDiagnostics.length
        ? "The subjects below have no calculated SubjectResult for the listed students. These missing compulsory subjects prevent their overall term results from being created."
        : "No missing compulsory subject result was detected for these students. See the additional blockers below.",
    ];

    for (const diagnostic of subjectDiagnostics) {
      diagnosisLines.push(
        `\n${diagnostic.subjectName}${diagnostic.subjectCode ? ` (${diagnostic.subjectCode})` : ""} — ${diagnostic.students.length} student(s) missing this calculation [ClassSubject ID: ${diagnostic.classSubjectId}]`,
      );
      for (const student of diagnostic.students.sort((left, right) => left.localeCompare(right))) {
        diagnosisLines.push(`  • ${student}`);
      }
    }

    if (otherBlockers.length) {
      diagnosisLines.push("\nOTHER TERM-CALCULATION BLOCKERS");
      diagnosisLines.push(...otherBlockers.map((blocker) => `• ${blocker}`));
    }

    diagnosisLines.push(
      "",
      "WHAT TO DO NEXT",
      "1. Open Results → Result Entry and select the same academic session, term, class and section/arm shown above.",
      "2. For every subject listed, complete any missing assessment or exam component scores for the affected students, then run Calculate Subject Results.",
      "3. Confirm each listed subject has a calculated result for its affected students. The subject-calculation response also identifies students with missing components.",
      "4. Return to Result Calculations and run Calculate Term Results for the class again. Check that the incomplete-student count is zero (or that the remaining students have been resolved).",
      "5. Return here and submit the class term results again.",
      "",
      "Only compulsory subjects without a calculated result are listed as direct subject blockers. Missing optional-subject results do not block the overall term calculation.",
    );

    throw new ResultPublicationRepositoryError(diagnosisLines.join("\n"), 409);
  }
  if (results.some((result) => result.status !== "DRAFT")) {
    throw new ResultPublicationRepositoryError("Only draft term results can be submitted for approval.", 409);
  }
  if (results.some((result) => !result.gradingConfigurationId)) {
    throw new ResultPublicationRepositoryError("Every term result must reference the grading configuration used to calculate it.", 409);
  }
  const configurationIds = new Set(results.map((result) => result.gradingConfigurationId));
  if (configurationIds.size !== 1) {
    throw new ResultPublicationRepositoryError("The term results use different grading configurations. Recalculate or reconcile them before publication.", 409);
  }
  await assertGradingConfigurationInScope(tx, scope, context, [...configurationIds][0]!);

  // A TERM batch owns the final publication for the complete class: it snapshots
  // every calculated draft subject result together with the overall term rows.
  // Already-published legacy subject rows remain published and are not rewritten.
  const activeClassSubjects = await tx.classSubject.findMany({
    where: {
      schoolId: scope.schoolId,
      classId: academicClass.id,
      isDeleted: false,
      isActive: true,
      subject: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
    },
    select: { id: true, programId: true },
  });
  const classSubjectIds = activeClassSubjects.map((item) => item.id);
  const allSubjectRows = classSubjectIds.length
    ? await tx.subjectResult.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          studentId: { in: studentIds },
          classSubjectId: { in: classSubjectIds },
          isDeleted: false,
        },
      })
    : [];

  const enrollmentByStudent = new Map(enrollments.map((item) => [item.studentId, item]));
  const draftSubjectRows: typeof allSubjectRows = [];
  for (const termResult of results) {
    const enrollment = enrollmentByStudent.get(termResult.studentId);
    if (!enrollment) {
      throw new ResultPublicationRepositoryError(
        "An enrolment record could not be resolved for one of the term results.",
        409,
      );
    }
    const eligibleSubjectIds = new Set(
      activeClassSubjects
        .filter((subject) => subject.programId === null || subject.programId === enrollment.programId)
        .map((subject) => subject.id),
    );
    const studentSubjectRows = allSubjectRows.filter(
      (subject) => subject.studentId === termResult.studentId && eligibleSubjectIds.has(subject.classSubjectId),
    );
    if (studentSubjectRows.length !== termResult.totalSubjects) {
      throw new ResultPublicationRepositoryError(
        `${termResult.totalSubjects} subject result(s) are required for student ${termResult.studentId}, but ${studentSubjectRows.length} calculated subject result(s) were found. Complete subject calculation before final publication.`,
        409,
      );
    }
    if (studentSubjectRows.some((subject) => subject.status !== "DRAFT" && subject.status !== "PUBLISHED")) {
      throw new ResultPublicationRepositoryError(
        "A subject result has an unsupported status and cannot be included in final publication.",
        409,
      );
    }
    draftSubjectRows.push(...studentSubjectRows.filter((subject) => subject.status === "DRAFT"));
  }

  await assertNoOpenBatchForItems(tx, scope, results.map((result) => result.id), "TERM");
  await assertNoOpenBatchForItems(tx, scope, draftSubjectRows.map((result) => result.id), "SUBJECT");
  const pendingAmendment = await tx.resultAmendment.findFirst({
    where: {
      schoolId: scope.schoolId,
      status: "PENDING",
      isDeleted: false,
      OR: [
        { termResultId: { in: results.map((result) => result.id) } },
        ...(draftSubjectRows.length
          ? [{ subjectResultId: { in: draftSubjectRows.map((result) => result.id) } }]
          : []),
      ],
    },
    select: { id: true },
  });
  if (pendingAmendment) {
    throw new ResultPublicationRepositoryError("A term result has a pending amendment. Resolve it before publication.", 409);
  }

  const batch = await tx.resultPublicationBatch.create({
    data: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      scope: "TERM",
      classId: academicClass.id,
      classSubjectId: null,
      gradingConfigurationId: [...configurationIds][0]!,
      reportCardVisibility: (input.reportCardVisibility ?? {
        showSubjectPosition: true,
        showClassPosition: true,
        showSectionPosition: true,
        showSubjectPassFail: true,
        showPassedSubjectCount: true,
        showFailedSubjectCount: true,
        showOverallPassFail: true,
      }) as Prisma.InputJsonValue,
      approvalRequired: (await tx.schoolSetting.findFirst({
        where: { schoolId: scope.schoolId, isDeleted: false },
        select: { resultPublicationApprovalEnabled: true },
      }))?.resultPublicationApprovalEnabled ?? true,
      status: "SUBMITTED",
      submittedById: actorUserId,
      submissionNote: input.note?.trim() || null,
      submittedAt: new Date(),
      events: {
        create: {
          // ResultPublicationEvent has its own required School relation;
          // the parent batch relation only supplies batchId, not schoolId.
          school: { connect: { id: scope.schoolId } },
          actor: { connect: { id: actorUserId } },
          action: "SUBMITTED",
          note: input.note?.trim() || null,
          details: { scope: "TERM", itemCount: results.length + draftSubjectRows.length },
        },
      },
    },
  });

  await tx.resultPublicationBatchItem.createMany({
    data: [
      ...draftSubjectRows.map((result) => ({
        id: randomUUID(),
        schoolId: scope.schoolId,
        batchId: batch.id,
        subjectResultId: result.id,
        termResultId: null,
        snapshot: toSubjectSnapshot(result),
      })),
      ...results.map((result) => ({
        id: randomUUID(),
        schoolId: scope.schoolId,
        batchId: batch.id,
        subjectResultId: null,
        termResultId: result.id,
        snapshot: toTermSnapshot(result),
      })),
    ],
  });

  const completeBatch = await tx.resultPublicationBatch.findFirst({
    where: { id: batch.id, schoolId: scope.schoolId },
    include: batchInclude,
  });
  if (!completeBatch) {
    throw new ResultPublicationRepositoryError("The submitted term publication batch could not be reloaded.", 500);
  }

  return toBatchSummary(completeBatch);
}

function parseReportCardVisibility(value: Prisma.JsonValue | null): ReportCardVisibilityInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const source = value as Record<string, Prisma.JsonValue>;
  const keys = [
    "showSubjectPosition",
    "showClassPosition",
    "showSectionPosition",
    "showSubjectPassFail",
    "showPassedSubjectCount",
    "showFailedSubjectCount",
    "showOverallPassFail",
  ] as const;
  if (keys.some((key) => typeof source[key] !== "boolean")) return null;
  return {
    showSubjectPosition: source.showSubjectPosition as boolean,
    showClassPosition: source.showClassPosition as boolean,
    showSectionPosition: source.showSectionPosition as boolean,
    showSubjectPassFail: source.showSubjectPassFail as boolean,
    showPassedSubjectCount: source.showPassedSubjectCount as boolean,
    showFailedSubjectCount: source.showFailedSubjectCount as boolean,
    showOverallPassFail: source.showOverallPassFail as boolean,
  };
}

function toBatchSummary(batch: PublicationBatch): PublicationBatchSummary {
  return {
    id: batch.id,
    scope: batch.scope,
    status: batch.status,
    approvalRequired: batch.approvalRequired,
    reportCardVisibility: parseReportCardVisibility(batch.reportCardVisibility),
    academicSession: batch.academicSession,
    term: batch.term,
    class: batch.academicClass,
    classSubject: batch.classSubject
      ? {
          id: batch.classSubject.id,
          subjectName: batch.classSubject.subject.name,
          subjectCode: batch.classSubject.subject.code,
        }
      : null,
    itemCount: batch.items.length,
    submittedById: batch.submittedById,
    reviewedById: batch.reviewedById,
    publishedById: batch.publishedById,
    submittedAt: batch.submittedAt,
    reviewedAt: batch.reviewedAt,
    publishedAt: batch.publishedAt,
    submissionNote: batch.submissionNote,
    reviewNote: batch.reviewNote,
    publicationNote: batch.publicationNote,
  };
}

async function lockBatch(tx: Tx, scope: VerifiedAcademicScope, batchId: string) {
  const { schoolId } = scope;
  const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id" FROM "ResultPublicationBatch"
    WHERE "id" = ${batchId} AND "schoolId" = ${schoolId}
    FOR UPDATE
  `);
  if (!rows[0]) {
    throw new ResultPublicationRepositoryError("Publication batch not found.", 404);
  }
  const batch = await tx.resultPublicationBatch.findFirst({
    where: {
      id: batchId,
      schoolId,
      isDeleted: false,
      ...(scope.campusId
        ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
        : {}),
    },
    include: batchReviewInclude,
  });
  if (!batch) {
    throw new ResultPublicationRepositoryError("Publication batch not found.", 404);
  }
  return batch;
}

function assertBatchItemsUnchanged(batch: ReviewBatch): void {
  if (!batch.items.length) {
    throw new ResultPublicationRepositoryError("The publication batch contains no results.", 409);
  }
  for (const item of batch.items) {
    if (item.subjectResultId && !item.termResultId) {
      assertSubjectSnapshotMatches(item);
    } else if (item.termResultId && !item.subjectResultId) {
      assertTermSnapshotMatches(item);
    } else {
      throw new ResultPublicationRepositoryError("The publication batch contains an invalid result item.", 409);
    }
  }
}

/**
 * Returns the elevated school role that is allowed to complete the publication
 * workflow on a batch submitted by the same user. The role is read from the
 * user's active school membership inside the current transaction; it is never
 * trusted from request data or a client-supplied role claim.
 */
async function getSelfPublicationOverrideRole(
  tx: Tx,
  schoolId: string,
  actorUserId: string,
): Promise<"SCHOOL_OWNER" | "SCHOOL_ADMIN" | null> {
  const membership = await tx.schoolMembership.findFirst({
    where: {
      schoolId,
      userId: actorUserId,
      status: "ACTIVE",
      isDeleted: false,
    },
    select: {
      roles: {
        select: {
          role: {
            select: {
              code: true,
              isActive: true,
              isDeleted: true,
            },
          },
        },
      },
    },
  });

  const activeRoleCodes = new Set(
    (membership?.roles ?? [])
      .filter(({ role }) => role.isActive && !role.isDeleted)
      .map(({ role }) => role.code),
  );

  if (activeRoleCodes.has("SCHOOL_OWNER")) return "SCHOOL_OWNER";
  if (activeRoleCodes.has("SCHOOL_ADMIN")) return "SCHOOL_ADMIN";
  return null;
}

async function publishBatchRows(
  tx: Tx,
  batch: ReviewBatch,
  actorUserId: string,
  note: string | null,
  now: Date,
  reviewed: boolean,
  makerCheckerOverrideRole: "SCHOOL_OWNER" | "SCHOOL_ADMIN" | null,
) {
  assertBatchItemsUnchanged(batch);
  const subjectIds = batch.items.flatMap((item) => item.subjectResultId ? [item.subjectResultId] : []);
  const termIds = batch.items.flatMap((item) => item.termResultId ? [item.termResultId] : []);

  if (subjectIds.length) {
    const result = await tx.subjectResult.updateMany({
      where: {
        id: { in: subjectIds },
        schoolId: batch.schoolId,
        status: "DRAFT",
        isDeleted: false,
      },
      data: { status: "PUBLISHED", publishedAt: now },
    });
    if (result.count !== subjectIds.length) {
      throw new ResultPublicationRepositoryError(
        "Not all subject results could be published. No partial publication was committed.",
        409,
      );
    }
  }

  if (termIds.length) {
    const result = await tx.termResult.updateMany({
      where: {
        id: { in: termIds },
        schoolId: batch.schoolId,
        status: "DRAFT",
        isDeleted: false,
      },
      data: { status: "PUBLISHED", publishedAt: now },
    });
    if (result.count !== termIds.length) {
      throw new ResultPublicationRepositoryError(
        "Not all term results could be published. No partial publication was committed.",
        409,
      );
    }
  }

  await tx.resultPublicationBatch.update({
    where: { id: batch.id },
    data: {
      status: "PUBLISHED",
      ...(reviewed ? { reviewedById: actorUserId, reviewedAt: now, reviewNote: note } : {}),
      publishedById: actorUserId,
      publishedAt: now,
      publicationNote: note,
    },
  });

  if (reviewed) {
    await tx.resultPublicationEvent.create({
      data: {
        schoolId: batch.schoolId,
        batchId: batch.id,
        actorUserId,
        action: "APPROVED",
        note,
        details: {
          scope: batch.scope,
          itemCount: batch.items.length,
          approvalAndPublicationCombined: true,
          makerCheckerOverride: makerCheckerOverrideRole !== null,
          ...(makerCheckerOverrideRole ? { makerCheckerOverrideRole } : {}),
        },
      },
    });
  }
  await tx.resultPublicationEvent.create({
    data: {
      schoolId: batch.schoolId,
      batchId: batch.id,
      actorUserId,
      action: "PUBLISHED",
      note,
      details: {
        scope: batch.scope,
        itemCount: batch.items.length,
        approvalAndPublicationCombined: reviewed,
        makerCheckerOverride: makerCheckerOverrideRole !== null,
        ...(makerCheckerOverrideRole ? { makerCheckerOverrideRole } : {}),
      },
    },
  });
}

async function updateBatchState(
  tx: Tx,
  batch: ReviewBatch,
  actorUserId: string,
  action: "APPROVED" | "REJECTED" | "PUBLISHED",
  note: string | null,
) {
  const now = new Date();
  let makerCheckerOverrideRole: "SCHOOL_OWNER" | "SCHOOL_ADMIN" | null = null;

  if (batch.submittedById === actorUserId) {
    makerCheckerOverrideRole = await getSelfPublicationOverrideRole(
      tx,
      batch.schoolId,
      actorUserId,
    );
    if (!makerCheckerOverrideRole) {
      const message =
        action === "APPROVED"
          ? "The person who submitted a result batch cannot approve their own submission."
          : action === "REJECTED"
            ? "The person who submitted a result batch cannot reject their own submission."
            : "The person who submitted a result batch cannot publish their own submission.";
      throw new ResultPublicationRepositoryError(message, 403);
    }
  }

  if (action === "APPROVED") {
    if (batch.status !== "SUBMITTED") {
      throw new ResultPublicationRepositoryError("Only submitted batches can be finally approved.", 409);
    }
    if (batch.approvalRequired === false) {
      throw new ResultPublicationRepositoryError(
        "This school has disabled final approval. Publish the completed result batch directly.",
        409,
      );
    }
    await publishBatchRows(
      tx,
      batch,
      actorUserId,
      note,
      now,
      true,
      makerCheckerOverrideRole,
    );
  } else if (action === "REJECTED") {
    if (batch.status !== "SUBMITTED") {
      throw new ResultPublicationRepositoryError("Only submitted batches awaiting final approval can be rejected.", 409);
    }
    assertBatchItemsUnchanged(batch);
    await tx.resultPublicationBatch.update({
      where: { id: batch.id },
      data: {
        status: "REJECTED",
        reviewedById: actorUserId,
        reviewedAt: now,
        reviewNote: note,
      },
    });
    await tx.resultPublicationEvent.create({
      data: {
        schoolId: batch.schoolId,
        batchId: batch.id,
        actorUserId,
        action: "REJECTED",
        note,
        details: {
          scope: batch.scope,
          itemCount: batch.items.length,
          makerCheckerOverride: makerCheckerOverrideRole !== null,
          ...(makerCheckerOverrideRole ? { makerCheckerOverrideRole } : {}),
        },
      },
    });
  } else {
    // New approval-disabled batches can move directly from SUBMITTED to
    // PUBLISHED. APPROVED remains supported only for batches created under
    // the previous two-step workflow.
    const isDirectPublish = batch.status === "SUBMITTED" && batch.approvalRequired === false;
    const isLegacyApprovedPublish = batch.status === "APPROVED";
    if (!isDirectPublish && !isLegacyApprovedPublish) {
      throw new ResultPublicationRepositoryError(
        "Direct publication is available only when final approval is disabled. Otherwise use Approve & Publish.",
        409,
      );
    }
    await publishBatchRows(
      tx,
      batch,
      actorUserId,
      note,
      now,
      false,
      makerCheckerOverrideRole,
    );
  }

  return tx.resultPublicationBatch.findFirstOrThrow({
    where: { id: batch.id, schoolId: batch.schoolId },
    include: batchInclude,
  });
}

export async function submitSubjectPublicationBatch(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: SubmitSubjectResultsInput,
) {
  return prisma.$transaction(
    (tx) => submitSubjectBatchInTransaction(tx, scope, actorUserId, context, input),
    { isolationLevel: "Serializable", timeout: 30_000 },
  );
}

export async function submitTermPublicationBatch(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: SubmitTermResultsInput,
) {
  return prisma.$transaction(
    (tx) => submitTermBatchInTransaction(tx, scope, actorUserId, context, input),
    { isolationLevel: "Serializable", timeout: 30_000 },
  );
}

export async function approvePublicationBatch(scope: VerifiedAcademicScope, actorUserId: string, batchId: string, note?: string) {
  return prisma.$transaction(async (tx) => {
    const batch = await lockBatch(tx, scope, batchId);
    const updated = await updateBatchState(tx, batch, actorUserId, "APPROVED", note?.trim() || null);
    return toBatchSummary(updated as PublicationBatch);
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

export async function rejectPublicationBatch(scope: VerifiedAcademicScope, actorUserId: string, batchId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const batch = await lockBatch(tx, scope, batchId);
    const updated = await updateBatchState(tx, batch, actorUserId, "REJECTED", reason.trim());
    return toBatchSummary(updated as PublicationBatch);
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

export async function publishPublicationBatch(scope: VerifiedAcademicScope, actorUserId: string, batchId: string, note?: string) {
  return prisma.$transaction(async (tx) => {
    const batch = await lockBatch(tx, scope, batchId);
    const updated = await updateBatchState(tx, batch, actorUserId, "PUBLISHED", note?.trim() || null);
    return toBatchSummary(updated as PublicationBatch);
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

export async function getPublicationBatch(scope: VerifiedAcademicScope, batchId: string) {
  const batch = await prisma.resultPublicationBatch.findFirst({
    where: {
      id: batchId,
      schoolId: scope.schoolId,
      isDeleted: false,
      ...(scope.campusId
        ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
        : {}),
    },
    include: batchInclude,
  });
  if (!batch) throw new ResultPublicationRepositoryError("Publication batch not found.", 404);
  return {
    ...toBatchSummary(batch),
    events: batch.events,
    resultSnapshots: batch.items,
  };
}

export async function listPublicationBatches(
  scope: VerifiedAcademicScope,
  query: ListPublicationBatchesQuery,
): Promise<PublicationBatchListResult> {
  const where: Prisma.ResultPublicationBatchWhereInput = {
    schoolId: scope.schoolId,
    isDeleted: false,
    ...(scope.campusId
      ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
      : {}),
    ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
    ...(query.termId ? { termId: query.termId } : {}),
    ...(query.scope ? { scope: query.scope } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  const skip = (query.page - 1) * query.pageSize;
  const [rows, totalItems] = await Promise.all([
    prisma.resultPublicationBatch.findMany({
      where,
      include: batchInclude,
      orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: query.pageSize,
    }),
    prisma.resultPublicationBatch.count({ where }),
  ]);
  return {
    items: rows.map(toBatchSummary),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / query.pageSize),
    },
  };
}


export async function getPublicationSettings(scope: VerifiedAcademicScope): Promise<{ approvalRequired: boolean }> {
  const settings = await prisma.schoolSetting.findFirst({
    where: { schoolId: scope.schoolId, isDeleted: false },
    select: { resultPublicationApprovalEnabled: true },
  });
  return { approvalRequired: settings?.resultPublicationApprovalEnabled ?? true };
}

export async function updatePublicationSettings(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: UpdatePublicationSettingsInput,
): Promise<{ approvalRequired: boolean }> {
  return prisma.$transaction(async (tx) => {
    const role = await getSelfPublicationOverrideRole(tx, scope.schoolId, actorUserId);
    if (!role) {
      throw new ResultPublicationRepositoryError(
        "Only the School Owner or School Admin can change the school's final result-approval setting.",
        403,
      );
    }
    const settings = await tx.schoolSetting.upsert({
      where: { schoolId: scope.schoolId },
      create: {
        schoolId: scope.schoolId,
        resultPublicationApprovalEnabled: input.approvalRequired,
      },
      update: {
        isDeleted: false,
        resultPublicationApprovalEnabled: input.approvalRequired,
      },
      select: { resultPublicationApprovalEnabled: true },
    });
    return { approvalRequired: settings.resultPublicationApprovalEnabled };
  }, { isolationLevel: "ReadCommitted", timeout: 15_000 });
}
