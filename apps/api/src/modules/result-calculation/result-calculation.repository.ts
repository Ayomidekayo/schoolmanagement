// import { prisma } from "../../database/prisma.js";
// import { Prisma } from "../../generated/prisma/client.js";
// import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
// import { assertTeacherCanManageClassSubject } from "../exams/exam-access-policy.repository.js";

// import { calculateSubjectSnapshot, calculateTermSummary, findGradeBand, rankCompetition } from "./result-calculation.rules.js";
// import type {
//   CalculateSubjectResultsInput,
//   CalculateTermResultsInput,
// } from "./result-calculation.schema.js";
// import type {
//   CalculatedSubjectRow,
//   CalculatedTermRow,
//   IncompleteStudentResult,
//   SubjectCalculationResult,
//   TermCalculationResult,
//   VerifiedAcademicScope,
// } from "./result-calculation.types.js";

// const calculationConfigurationInclude = {
//   components: {
//     where: { isDeleted: false },
//     orderBy: [{ sequence: "asc" as const }, { createdAt: "asc" as const }],
//   },
//   gradeBands: {
//     where: { isDeleted: false },
//     orderBy: [{ sequence: "asc" as const }, { minimumScore: "asc" as const }],
//   },
// } satisfies Prisma.GradingConfigurationInclude;

// type Tx = Prisma.TransactionClient;
// type Configuration = Prisma.GradingConfigurationGetPayload<{
//   include: typeof calculationConfigurationInclude;
// }>;

// /**
//  * Persist calculated positions in batches instead of issuing one Prisma update
//  * per student. A single CASE-based UPDATE substantially reduces the number of
//  * queries executed while the Serializable calculation transaction is open.
//  *
//  * The table name is restricted to these two internal constants; all row values
//  * are parameterized through Prisma.sql. Batches are kept small to avoid
//  * unnecessarily large SQL statements for large cohorts.
//  */
// async function updateResultPositions(
//   tx: Tx,
//   table: "SubjectResult" | "TermResult",
//   positions: Array<{ id: string; position: number }>,
// ): Promise<void> {
//   if (positions.length === 0) return;

//   const tableIdentifier = table === "SubjectResult"
//     ? Prisma.raw('"SubjectResult"')
//     : Prisma.raw('"TermResult"');
//   const batchSize = 500;

//   for (let offset = 0; offset < positions.length; offset += batchSize) {
//     const batch = positions.slice(offset, offset + batchSize);
//     const cases = batch.map(({ id, position }) =>
//       Prisma.sql`WHEN "id" = ${id} THEN ${position}`,
//     );
//     const ids = batch.map(({ id }) => Prisma.sql`${id}`);

//     await tx.$executeRaw(Prisma.sql`
//       UPDATE ${tableIdentifier}
//       SET "position" = CASE
//         ${Prisma.join(cases, " ")}
//         ELSE "position"
//       END
//       WHERE "id" IN (${Prisma.join(ids)})
//     `);
//   }
// }

// export class ResultCalculationRepositoryError extends Error {
//   constructor(message: string, public readonly statusCode = 400) {
//     super(message);
//     this.name = "ResultCalculationRepositoryError";
//   }
// }

// function decimal(value: number): Prisma.Decimal {
//   return new Prisma.Decimal(value.toFixed(2));
// }

// function studentName(student: {
//   firstName: string;
//   middleName: string | null;
//   lastName: string;
// }): string {
//   return [student.firstName, student.middleName, student.lastName]
//     .filter(Boolean)
//     .join(" ");
// }


// type SubjectResultWriteRow = {
//   id: string;
//   gradingConfigurationId: string;
//   assessmentPercentage: Prisma.Decimal;
//   assessmentContribution: Prisma.Decimal;
//   examPercentage: Prisma.Decimal;
//   examContribution: Prisma.Decimal;
//   finalPercentage: Prisma.Decimal;
//   grade: string;
//   remark: string;
// };

// /**
//  * Update existing draft subject results in bounded SQL batches. The previous
//  * implementation issued one interactive-transaction upsert per student, which
//  * made large cohorts vulnerable to Prisma's transaction timeout.
//  */
// async function updateSubjectResultRows(
//   tx: Tx,
//   schoolId: string,
//   rows: SubjectResultWriteRow[],
// ): Promise<void> {
//   const batchSize = 250;
//   for (let offset = 0; offset < rows.length; offset += batchSize) {
//     const batch = rows.slice(offset, offset + batchSize);
//     const values = batch.map((row) => Prisma.sql`(
//       ${row.id}::text,
//       ${row.gradingConfigurationId}::text,
//       ${row.assessmentPercentage.toString()}::numeric,
//       ${row.assessmentContribution.toString()}::numeric,
//       ${row.examPercentage.toString()}::numeric,
//       ${row.examContribution.toString()}::numeric,
//       ${row.finalPercentage.toString()}::numeric,
//       ${row.grade}::text,
//       ${row.remark}::text
//     )`);

//     const updatedCount = await tx.$executeRaw(Prisma.sql`
//       UPDATE "SubjectResult" AS target
//       SET
//         "gradingConfigurationId" = source."gradingConfigurationId",
//         "assessmentPercentage" = source."assessmentPercentage",
//         "assessmentContribution" = source."assessmentContribution",
//         "examPercentage" = source."examPercentage",
//         "examContribution" = source."examContribution",
//         "finalPercentage" = source."finalPercentage",
//         "grade" = source."grade",
//         "remark" = source."remark",
//         "position" = NULL,
//         "status" = 'DRAFT',
//         "isDeleted" = false,
//         "updatedAt" = CURRENT_TIMESTAMP
//       FROM (VALUES ${Prisma.join(values)}) AS source(
//         "id",
//         "gradingConfigurationId",
//         "assessmentPercentage",
//         "assessmentContribution",
//         "examPercentage",
//         "examContribution",
//         "finalPercentage",
//         "grade",
//         "remark"
//       )
//       WHERE target."id" = source."id"
//         AND target."schoolId" = ${schoolId}::text
//         AND target."status" = 'DRAFT'
//     `);

//     if (updatedCount !== batch.length) {
//       throw new ResultCalculationRepositoryError(
//         "One or more subject results changed while calculation was running. No results were committed; refresh the page and retry.",
//         409,
//       );
//     }
//   }
// }

// type TermResultWriteRow = {
//   id: string;
//   classId: string;
//   sectionId: string | null;
//   programId: string | null;
//   gradingConfigurationId: string;
//   totalScore: Prisma.Decimal;
//   averageScore: Prisma.Decimal;
//   totalSubjects: number;
//   passedSubjects: number;
//   failedSubjects: number;
//   grade: string;
//   remark: string;
// };

// /** Batch-update existing draft term results without per-student Prisma calls. */
// async function updateTermResultRows(
//   tx: Tx,
//   schoolId: string,
//   rows: TermResultWriteRow[],
// ): Promise<void> {
//   const batchSize = 200;
//   for (let offset = 0; offset < rows.length; offset += batchSize) {
//     const batch = rows.slice(offset, offset + batchSize);
//     const values = batch.map((row) => Prisma.sql`(
//       ${row.id}::text,
//       ${row.classId}::text,
//       ${row.sectionId}::text,
//       ${row.programId}::text,
//       ${row.gradingConfigurationId}::text,
//       ${row.totalScore.toString()}::numeric,
//       ${row.averageScore.toString()}::numeric,
//       ${row.totalSubjects}::integer,
//       ${row.passedSubjects}::integer,
//       ${row.failedSubjects}::integer,
//       ${row.grade}::text,
//       ${row.remark}::text
//     )`);

//     const updatedCount = await tx.$executeRaw(Prisma.sql`
//       UPDATE "TermResult" AS target
//       SET
//         "classId" = source."classId",
//         "sectionId" = source."sectionId",
//         "programId" = source."programId",
//         "gradingConfigurationId" = source."gradingConfigurationId",
//         "totalScore" = source."totalScore",
//         "averageScore" = source."averageScore",
//         "totalSubjects" = source."totalSubjects",
//         "passedSubjects" = source."passedSubjects",
//         "failedSubjects" = source."failedSubjects",
//         "grade" = source."grade",
//         "remark" = source."remark",
//         "position" = NULL,
//         "status" = 'DRAFT',
//         "isDeleted" = false,
//         "updatedAt" = CURRENT_TIMESTAMP
//       FROM (VALUES ${Prisma.join(values)}) AS source(
//         "id",
//         "classId",
//         "sectionId",
//         "programId",
//         "gradingConfigurationId",
//         "totalScore",
//         "averageScore",
//         "totalSubjects",
//         "passedSubjects",
//         "failedSubjects",
//         "grade",
//         "remark"
//       )
//       WHERE target."id" = source."id"
//         AND target."schoolId" = ${schoolId}::text
//         AND target."status" = 'DRAFT'
//     `);

//     if (updatedCount !== batch.length) {
//       throw new ResultCalculationRepositoryError(
//         "One or more term results changed while calculation was running. No results were committed; refresh the page and retry.",
//         409,
//       );
//     }
//   }
// }

// async function lockAcademicPeriod(
//   tx: Tx,
//   schoolId: string,
//   context: AcademicContext,
// ): Promise<void> {
//   const sessionLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "AcademicSession"
//     WHERE "id" = ${context.academicSessionId}
//       AND "schoolId" = ${schoolId}
//       AND "isDeleted" = false
//       AND "isActive" = true
//     FOR UPDATE
//   `);
//   if (!sessionLock[0]) {
//     throw new ResultCalculationRepositoryError(
//       "The selected academic session is no longer writable.",
//       409,
//     );
//   }

//   const termLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "Term"
//     WHERE "id" = ${context.termId!}
//       AND "academicSessionId" = ${context.academicSessionId}
//       AND "isDeleted" = false
//       AND "isActive" = true
//     FOR UPDATE
//   `);
//   if (!termLock[0]) {
//     throw new ResultCalculationRepositoryError(
//       "The selected academic term is no longer writable.",
//       409,
//     );
//   }
// }

// async function getActiveConfiguration(
//   tx: Tx,
//   schoolId: string,
//   context: AcademicContext,
// ): Promise<Configuration> {
//   const sharedWhere = {
//     schoolId,
//     academicSessionId: context.academicSessionId,
//     status: "ACTIVE" as const,
//     isDeleted: false,
//   };

//   const termSpecific = await tx.gradingConfiguration.findFirst({
//     where: { ...sharedWhere, termId: context.termId },
//     include: calculationConfigurationInclude,
//   });
//   const configuration = termSpecific ?? await tx.gradingConfiguration.findFirst({
//     where: { ...sharedWhere, termId: null },
//     include: calculationConfigurationInclude,
//   });

//   if (!configuration) {
//     throw new ResultCalculationRepositoryError(
//       "No active grading configuration exists for the selected academic session and term.",
//       409,
//     );
//   }

//   const locked = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "GradingConfiguration"
//     WHERE "id" = ${configuration.id}
//       AND "schoolId" = ${schoolId}
//       AND "status" = 'ACTIVE'
//       AND "isDeleted" = false
//     FOR UPDATE
//   `);
//   if (!locked[0]) {
//     throw new ResultCalculationRepositoryError(
//       "The grading configuration changed while calculation was starting. Retry the operation.",
//       409,
//     );
//   }

//   validateConfiguration(configuration);
//   return configuration;
// }

// function validateConfiguration(configuration: Configuration): void {
//   const components = configuration.components;
//   const assessmentCount = components.filter((component) => component.type === "ASSESSMENT").length;
//   const examCount = components.filter((component) => component.type === "EXAM").length;
//   const weightHundredths = components.reduce(
//     (sum, component) => sum + Math.round(Number(component.weight) * 100),
//     0,
//   );

//   if (components.length !== 3 || assessmentCount !== 2 || examCount !== 1) {
//     throw new ResultCalculationRepositoryError(
//       "The active grading configuration must contain exactly CA 1, CA 2 and one Examination component.",
//       409,
//     );
//   }
//   if (weightHundredths !== 10_000) {
//     throw new ResultCalculationRepositoryError(
//       "The active grading configuration has invalid component weights. They must total 100.00%.",
//       409,
//     );
//   }
//   if (configuration.gradeBands.length < 2) {
//     throw new ResultCalculationRepositoryError(
//       "The active grading configuration does not contain a complete grade scale.",
//       409,
//     );
//   }
// }

// async function getSubjectClassContext(
//   tx: Tx,
//   schoolId: string,
//   classSubjectId: string,
// ) {
//   const classSubject = await tx.classSubject.findFirst({
//     where: {
//       id: classSubjectId,
//       schoolId,
//       isDeleted: false,
//       isActive: true,
//       class: { is: { schoolId, isDeleted: false, isActive: true } },
//       subject: { is: { schoolId, isDeleted: false, isActive: true } },
//     },
//     select: {
//       id: true,
//       schoolId: true,
//       classId: true,
//       subjectId: true,
//       programId: true,
//       isCompulsory: true,
//       subject: { select: { id: true, name: true, code: true } },
//       class: { select: { id: true, name: true } },
//     },
//   });

//   if (!classSubject) {
//     throw new ResultCalculationRepositoryError(
//       "The selected class subject is not active or does not belong to this school.",
//       404,
//     );
//   }

//   return classSubject;
// }

// async function listSubjectEnrollments(
//   tx: Tx,
//   schoolId: string,
//   context: AcademicContext,
//   classId: string,
//   programId: string | null,
//   includeAllProgramsForSharedSubject = false,
// ) {
//   const enrollments = await tx.enrollment.findMany({
//     where: {
//       classId,
//       ...(includeAllProgramsForSharedSubject && programId === null ? {} : { programId }),
//       academicSessionId: context.academicSessionId,
//       isDeleted: false,
//       // Keep completed/transferred enrollments in the period cohort. The
//       // selected enrollment is the academic-history link, not the student's
//       // current global status.
//       OR: [{ termId: context.termId }, { termId: null }],
//       student: {
//         schoolId,
//         isDeleted: false,
//       },
//     },
//     select: {
//       id: true,
//       termId: true,
//       status: true,
//       sectionId: true,
//       section: { select: { id: true, name: true } },
//       student: {
//         select: {
//           id: true,
//           admissionNumber: true,
//           firstName: true,
//           middleName: true,
//           lastName: true,
//         },
//       },
//     },
//     orderBy: [
//       { student: { lastName: "asc" } },
//       { student: { firstName: "asc" } },
//       { student: { admissionNumber: "asc" } },
//     ],
//   });

//   // A term-specific enrollment takes precedence over a session-wide enrollment.
//   const byStudent = new Map<string, (typeof enrollments)[number]>();
//   for (const enrollment of enrollments) {
//     const current = byStudent.get(enrollment.student.id);
//     if (!current || (current.termId === null && enrollment.termId === context.termId)) {
//       byStudent.set(enrollment.student.id, enrollment);
//     }
//   }
//   return [...byStudent.values()];
// }

// function expectedSource(
//   entryMode: Configuration["entryMode"],
//   componentType: Configuration["components"][number]["type"],
// ): "MANUAL" | "AUTOMATIC" {
//   if (entryMode === "MANUAL") return "MANUAL";
//   if (entryMode === "HYBRID" && componentType === "ASSESSMENT") return "MANUAL";
//   return "AUTOMATIC";
// }

// async function calculateSubjectResultsInTransaction(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   context: AcademicContext,
//   input: CalculateSubjectResultsInput,
//   options: { includeAllProgramsForSharedSubjects?: boolean } = {},
// ): Promise<SubjectCalculationResult> {
//   await lockAcademicPeriod(tx, scope.schoolId, context);
//   const classSubjectLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "ClassSubject"
//     WHERE "id" = ${input.classSubjectId}
//       AND "schoolId" = ${scope.schoolId}
//       AND "isDeleted" = false
//       AND "isActive" = true
//     FOR UPDATE
//   `);
//   if (!classSubjectLock[0]) {
//     throw new ResultCalculationRepositoryError("The selected class subject is no longer writable.", 409);
//   }

//   const classSubject = await getSubjectClassContext(tx, scope.schoolId, input.classSubjectId);
//   await assertTeacherCanManageClassSubject(
//     tx,
//     scope.schoolId,
//     actorUserId,
//     classSubject.classId,
//     context.academicSessionId,
//     classSubject.id,
//   );

//   const configuration = await getActiveConfiguration(tx, scope.schoolId, context);
//   const enrollments = await listSubjectEnrollments(
//     tx,
//     scope.schoolId,
//     context,
//     classSubject.classId,
//     classSubject.programId,
//     options.includeAllProgramsForSharedSubjects === true,
//   );
//   if (enrollments.length === 0) {
//     throw new ResultCalculationRepositoryError(
//       "No active student enrollments were found for this class subject and academic term.",
//       409,
//     );
//   }

//   const studentIds = enrollments.map((enrollment) => enrollment.student.id);
//   const existingResults = await tx.subjectResult.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classSubjectId: classSubject.id,
//       studentId: { in: studentIds },
//     },
//     select: {
//       id: true,
//       studentId: true,
//       status: true,
//       gradingConfigurationId: true,
//       isDeleted: true,
//     },
//   });

//   if (existingResults.some((result) => result.status === "PUBLISHED")) {
//     throw new ResultCalculationRepositoryError(
//       "At least one result for this class subject has already been published. Published results and their positions are immutable; use the result-amendment workflow instead of recalculating this group.",
//       409,
//     );
//   }
//   if (existingResults.some((result) =>
//     !result.isDeleted && result.gradingConfigurationId !== configuration.id
//   )) {
//     throw new ResultCalculationRepositoryError(
//       "Existing subject results are linked to a different or unknown grading configuration. Resolve the historical configuration mapping before recalculating this class subject.",
//       409,
//     );
//   }

//   const componentIds = configuration.components.map((component) => component.id);
//   const savedScores = await tx.subjectComponentScore.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classSubjectId: classSubject.id,
//       studentId: { in: studentIds },
//       gradingComponentId: { in: componentIds },
//       isDeleted: false,
//     },
//     select: {
//       studentId: true,
//       gradingComponentId: true,
//       componentName: true,
//       score: true,
//       maximumMarks: true,
//       weight: true,
//       source: true,
//       gradingComponent: { select: { configurationId: true, type: true } },
//     },
//   });

//   const scoresByStudent = new Map<string, typeof savedScores>();
//   for (const savedScore of savedScores) {
//     const bucket = scoresByStudent.get(savedScore.studentId) ?? [];
//     bucket.push(savedScore);
//     scoresByStudent.set(savedScore.studentId, bucket);
//   }

//   const incompleteStudents: IncompleteStudentResult[] = [];
//   const calculatedSubjectRows: Array<{
//     studentId: string;
//     assessmentPercentage: Prisma.Decimal;
//     assessmentContribution: Prisma.Decimal;
//     examPercentage: Prisma.Decimal;
//     examContribution: Prisma.Decimal;
//     finalPercentage: Prisma.Decimal;
//     grade: string;
//     remark: string;
//   }> = [];

//   for (const enrollment of enrollments) {
//     const student = enrollment.student;
//     const studentScores = scoresByStudent.get(student.id) ?? [];
//     const scoreMap = new Map(studentScores.map((score) => [score.gradingComponentId, score]));
//     const missingComponents = configuration.components
//       .filter((component) => !scoreMap.has(component.id))
//       .map((component) => component.name);

//     if (missingComponents.length > 0) {
//       incompleteStudents.push({
//         studentId: student.id,
//         admissionNumber: student.admissionNumber,
//         studentName: studentName(student),
//         missingComponents,
//       });
//       continue;
//     }

//     const normalizedScores = configuration.components.map((component) => {
//       const saved = scoreMap.get(component.id)!;
//       if (saved.gradingComponent.configurationId !== configuration.id) {
//         throw new ResultCalculationRepositoryError(
//           `Saved score for ${component.name} belongs to a different grading configuration.`,
//           409,
//         );
//       }
//       if (saved.gradingComponent.type !== component.type) {
//         throw new ResultCalculationRepositoryError(
//           `Saved score for ${component.name} has an inconsistent component type.`,
//           409,
//         );
//       }
//       if (saved.source !== expectedSource(configuration.entryMode, component.type)) {
//         throw new ResultCalculationRepositoryError(
//           `The saved score source for ${component.name} does not match the ${configuration.entryMode} entry mode.`,
//           409,
//         );
//       }
//       return {
//         gradingComponentId: component.id,
//         componentName: saved.componentName,
//         score: Number(saved.score),
//         maximumMarks: Number(saved.maximumMarks),
//         weight: Number(saved.weight),
//         source: saved.source,
//       };
//     });

//     let snapshot;
//     try {
//       snapshot = calculateSubjectSnapshot(
//         configuration.components.map((component) => ({
//           id: component.id,
//           name: component.name,
//           type: component.type,
//           maximumMarks: Number(component.maximumMarks),
//           weight: Number(component.weight),
//           sequence: component.sequence,
//         })),
//         normalizedScores,
//         configuration.gradeBands.map((band) => ({
//           minimumScore: Number(band.minimumScore),
//           maximumScore: Number(band.maximumScore),
//           grade: band.grade,
//           remark: band.remark,
//           isPassing: band.isPassing,
//           sequence: band.sequence,
//         })),
//       );
//     } catch (error) {
//       if (error instanceof Error) {
//         throw new ResultCalculationRepositoryError(error.message, 409);
//       }
//       throw error;
//     }

//     calculatedSubjectRows.push({
//       studentId: student.id,
//       assessmentPercentage: decimal(snapshot.assessmentPercentage),
//       assessmentContribution: decimal(snapshot.assessmentContribution),
//       examPercentage: decimal(snapshot.examPercentage),
//       examContribution: decimal(snapshot.examContribution),
//       finalPercentage: decimal(snapshot.finalPercentage),
//       grade: snapshot.grade,
//       remark: snapshot.remark,
//     });
//   }

//   const existingSubjectResultByStudentId = new Map(
//     existingResults.map((result) => [result.studentId, result]),
//   );
//   const subjectResultUpdates: SubjectResultWriteRow[] = [];
//   const subjectResultCreates: Prisma.SubjectResultCreateManyInput[] = [];

//   for (const row of calculatedSubjectRows) {
//     const existing = existingSubjectResultByStudentId.get(row.studentId);
//     if (existing) {
//       subjectResultUpdates.push({
//         id: existing.id,
//         gradingConfigurationId: configuration.id,
//         assessmentPercentage: row.assessmentPercentage,
//         assessmentContribution: row.assessmentContribution,
//         examPercentage: row.examPercentage,
//         examContribution: row.examContribution,
//         finalPercentage: row.finalPercentage,
//         grade: row.grade,
//         remark: row.remark,
//       });
//     } else {
//       subjectResultCreates.push({
//         schoolId: scope.schoolId,
//         studentId: row.studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         classSubjectId: classSubject.id,
//         gradingConfigurationId: configuration.id,
//         assessmentPercentage: row.assessmentPercentage,
//         assessmentContribution: row.assessmentContribution,
//         examPercentage: row.examPercentage,
//         examContribution: row.examContribution,
//         finalPercentage: row.finalPercentage,
//         grade: row.grade,
//         remark: row.remark,
//         position: null,
//         status: "DRAFT",
//         isDeleted: false,
//       });
//     }
//   }

//   await updateSubjectResultRows(tx, scope.schoolId, subjectResultUpdates);
//   for (let offset = 0; offset < subjectResultCreates.length; offset += 500) {
//     const batch = subjectResultCreates.slice(offset, offset + 500);
//     const created = await tx.subjectResult.createMany({ data: batch });
//     if (created.count !== batch.length) {
//       throw new ResultCalculationRepositoryError(
//         "Not all subject results could be saved. No results were committed; retry the calculation.",
//         409,
//       );
//     }
//   }

//   const calculatedCount = calculatedSubjectRows.length;

//   // Existing draft results for students whose component marks are now incomplete
//   // must not remain rankable as if they still represented a complete result.
//   const incompleteIds = incompleteStudents.map((student) => student.studentId);
//   if (incompleteIds.length > 0) {
//     await tx.subjectResult.updateMany({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         classSubjectId: classSubject.id,
//         studentId: { in: incompleteIds },
//         status: "DRAFT",
//         isDeleted: false,
//       },
//       data: { isDeleted: true, position: null },
//     });
//   }

//   const draftResults = await tx.subjectResult.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classSubjectId: classSubject.id,
//       studentId: { in: studentIds },
//       gradingConfigurationId: configuration.id,
//       status: "DRAFT",
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       studentId: true,
//       student: {
//         select: {
//           id: true,
//           admissionNumber: true,
//           firstName: true,
//           middleName: true,
//           lastName: true,
//         },
//       },
//       finalPercentage: true,
//       grade: true,
//       remark: true,
//       assessmentPercentage: true,
//       assessmentContribution: true,
//       examPercentage: true,
//       examContribution: true,
//     },
//   });

//   const ranked = rankCompetition(draftResults.map((result) => ({
//     id: result.id,
//     score: Number(result.finalPercentage),
//   })));
//   const positionByResult = new Map(ranked.map((result) => [result.id, result.position]));

//   await updateResultPositions(
//     tx,
//     "SubjectResult",
//     draftResults.map((result) => ({
//       id: result.id,
//       position: positionByResult.get(result.id)!,
//     })),
//   );

//   const rows: CalculatedSubjectRow[] = draftResults
//     .map((result) => {
//       const student = result.student;
//       return {
//         studentId: student.id,
//         admissionNumber: student.admissionNumber,
//         studentName: studentName(student),
//         subjectResultId: result.id,
//         total: Number(result.finalPercentage),
//         assessmentPercentage: Number(result.assessmentPercentage),
//         assessmentContribution: Number(result.assessmentContribution),
//         examPercentage: Number(result.examPercentage),
//         examContribution: Number(result.examContribution),
//         finalPercentage: Number(result.finalPercentage),
//         grade: result.grade,
//         remark: result.remark,
//         position: positionByResult.get(result.id) ?? null,
//       } satisfies CalculatedSubjectRow;
//     })
//     .sort((a, b) => (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER));

//   return {
//     academicSession: { id: context.academicSessionId, name: context.academicSessionName },
//     term: { id: context.termId!, name: context.termName!, sequence: context.term!.sequence },
//     class: classSubject.class,
//     subject: classSubject.subject,
//     gradingConfiguration: { id: configuration.id, name: configuration.name },
//     rankingScope: "CLASS_SUBJECT",
//     rankingMethod: "COMPETITION",
//     calculatedCount,
//     incompleteCount: incompleteStudents.length,
//     incompleteStudents,
//     results: rows,
//   };
// }

// export async function calculateSubjectResultsRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   context: AcademicContext,
//   input: CalculateSubjectResultsInput,
// ): Promise<SubjectCalculationResult> {
//   return prisma.$transaction(
//     (tx) => calculateSubjectResultsInTransaction(tx, scope, actorUserId, context, input),
//     { isolationLevel: "Serializable", timeout: 120_000 },
//   );
// }

// async function calculateTermResultsInTransaction(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   context: AcademicContext,
//   input: CalculateTermResultsInput,
// ): Promise<TermCalculationResult> {
//   await lockAcademicPeriod(tx, scope.schoolId, context);

//   const classLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "AcademicClass"
//     WHERE "id" = ${input.classId}
//       AND "schoolId" = ${scope.schoolId}
//       AND "isDeleted" = false
//       AND "isActive" = true
//     FOR UPDATE
//   `);
//   if (!classLock[0]) {
//     throw new ResultCalculationRepositoryError(
//       "The selected class is not active or does not belong to this school.",
//       404,
//     );
//   }

//   const academicClass = await tx.academicClass.findFirst({
//     where: { id: input.classId, schoolId: scope.schoolId, isDeleted: false, isActive: true },
//     select: { id: true, name: true },
//   });
//   if (!academicClass) {
//     throw new ResultCalculationRepositoryError("The selected class could not be found.", 404);
//   }

//   const classSubjects = await tx.classSubject.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       classId: academicClass.id,
//       isDeleted: false,
//       isActive: true,
//       class: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
//       subject: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
//     },
//     select: {
//       id: true,
//       programId: true,
//       isCompulsory: true,
//       subject: { select: { id: true, name: true, code: true } },
//     },
//     orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
//   });

//   if (classSubjects.length === 0) {
//     throw new ResultCalculationRepositoryError(
//       "No active subjects are assigned to the selected class.",
//       409,
//     );
//   }

//   // Reuse the existing teacher/class-subject policy for every subject in the
//   // class. A teacher who only manages one subject cannot calculate the entire
//   // class report; a class-level permission middleware can authorize admins.
//   await Promise.all(classSubjects.map((classSubject) =>
//     assertTeacherCanManageClassSubject(
//       tx,
//       scope.schoolId,
//       actorUserId,
//       academicClass.id,
//       context.academicSessionId,
//       classSubject.id,
//     ),
//   ));

//   const configuration = await getActiveConfiguration(tx, scope.schoolId, context);
//   if (configuration.gradeBands.some((band) => band.isPassing === null)) {
//     throw new ResultCalculationRepositoryError(
//       "This grading configuration has grade bands without a pass/fail setting. Update each grade band before calculating term summaries; the system will not guess which grades count as passing.",
//       409,
//     );
//   }

//   const enrollments = await tx.enrollment.findMany({
//     where: {
//       classId: academicClass.id,
//       academicSessionId: context.academicSessionId,
//       isDeleted: false,
//       // The enrollment's selected-period record determines cohort membership.
//       // Do not filter by the student's present-day status when calculating an
//       // active period's retained academic record.
//       OR: [{ termId: context.termId }, { termId: null }],
//       student: { schoolId: scope.schoolId, isDeleted: false },
//     },
//     select: {
//       termId: true,
//       programId: true,
//       sectionId: true,
//       student: {
//         select: {
//           id: true,
//           admissionNumber: true,
//           firstName: true,
//           middleName: true,
//           lastName: true,
//         },
//       },
//     },
//     orderBy: [
//       { student: { lastName: "asc" } },
//       { student: { firstName: "asc" } },
//       { student: { admissionNumber: "asc" } },
//     ],
//   });

//   const enrollmentByStudent = new Map<string, (typeof enrollments)[number]>();
//   for (const enrollment of enrollments) {
//     const current = enrollmentByStudent.get(enrollment.student.id);
//     if (!current || (current.termId === null && enrollment.termId === context.termId)) {
//       enrollmentByStudent.set(enrollment.student.id, enrollment);
//     }
//   }
//   const cohort = [...enrollmentByStudent.values()];
//   if (cohort.length === 0) {
//     throw new ResultCalculationRepositoryError(
//       "No active student enrollments were found for the selected class and academic term.",
//       409,
//     );
//   }

//   const studentIds = cohort.map((enrollment) => enrollment.student.id);
//   const classSubjectIds = classSubjects.map((classSubject) => classSubject.id);
//   const subjectResults = await tx.subjectResult.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       studentId: { in: studentIds },
//       classSubjectId: { in: classSubjectIds },
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       studentId: true,
//       classSubjectId: true,
//       gradingConfigurationId: true,
//       finalPercentage: true,
//       status: true,
//     },
//   });

//   // Subject results may legitimately have been finalized under different
//   // grading-configuration versions. A published subject batch also retains the
//   // configuration ID used when a legacy result was published, allowing a null
//   // SubjectResult.gradingConfigurationId to be recovered only from one
//   // unambiguous, exact batch-item relationship.
//   const publishedSubjectBatchItems = subjectResults.length
//     ? await tx.resultPublicationBatchItem.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           subjectResultId: { in: subjectResults.map((result) => result.id) },
//           batch: {
//             is: {
//               schoolId: scope.schoolId,
//               academicSessionId: context.academicSessionId,
//               termId: context.termId!,
//               classId: academicClass.id,
//               scope: "SUBJECT",
//               status: "PUBLISHED",
//               isDeleted: false,
//             },
//           },
//         },
//         select: {
//           subjectResultId: true,
//           batch: { select: { gradingConfigurationId: true } },
//         },
//       })
//     : [];
//   const publishedBatchConfigurationIdsByResultId = new Map<string, Set<string>>();
//   for (const item of publishedSubjectBatchItems) {
//     if (!item.subjectResultId) continue;
//     const ids = publishedBatchConfigurationIdsByResultId.get(item.subjectResultId) ?? new Set<string>();
//     ids.add(item.batch.gradingConfigurationId);
//     publishedBatchConfigurationIdsByResultId.set(item.subjectResultId, ids);
//   }

//   const subjectConfigurationIdByResultId = new Map<string, string>();
//   for (const result of subjectResults) {
//     const publishedConfigurationIds = publishedBatchConfigurationIdsByResultId.get(result.id) ?? new Set<string>();
//     if (publishedConfigurationIds.size > 1) {
//       throw new ResultCalculationRepositoryError(
//         "A subject result is linked to published batch history from multiple grading configurations. Resolve that result's publication history before calculating the term summary.",
//         409,
//       );
//     }
//     if (
//       result.gradingConfigurationId &&
//       publishedConfigurationIds.size === 1 &&
//       !publishedConfigurationIds.has(result.gradingConfigurationId)
//     ) {
//       throw new ResultCalculationRepositoryError(
//         "A subject result's grading configuration conflicts with its published batch history. Resolve that result before calculating the term summary.",
//         409,
//       );
//     }

//     const resolvedId = result.gradingConfigurationId ??
//       (result.status === "PUBLISHED" && publishedConfigurationIds.size === 1
//         ? [...publishedConfigurationIds][0]
//         : undefined);
//     if (!resolvedId) {
//       throw new ResultCalculationRepositoryError(
//         "A subject result has no grading-configuration reference, and published history does not provide one unique reference. Its historical pass/fail rule cannot be verified, so the term result cannot be calculated safely.",
//         409,
//       );
//     }
//     subjectConfigurationIdByResultId.set(result.id, resolvedId);
//   }

//   const referencedSubjectConfigurationIds = [...new Set(
//     subjectResults.map((result) => subjectConfigurationIdByResultId.get(result.id)!),
//   )];
//   const referencedSubjectConfigurations = referencedSubjectConfigurationIds.length
//     ? await tx.gradingConfiguration.findMany({
//         where: {
//           id: { in: referencedSubjectConfigurationIds },
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           OR: [{ termId: context.termId }, { termId: null }],
//           isDeleted: false,
//         },
//         include: calculationConfigurationInclude,
//       })
//     : [];

//   const subjectConfigurationById = new Map<string, Configuration>([
//     [configuration.id, configuration],
//     ...referencedSubjectConfigurations.map((item) => [item.id, item] as const),
//   ]);
//   const subjectGradeBandsByConfigurationId = new Map<string, Array<{
//     minimumScore: number;
//     maximumScore: number;
//     grade: string;
//     remark: string;
//     isPassing: boolean | null;
//     sequence: number;
//   }>>();

//   for (const configurationId of referencedSubjectConfigurationIds) {
//     const subjectConfiguration = subjectConfigurationById.get(configurationId);
//     if (!subjectConfiguration) {
//       throw new ResultCalculationRepositoryError(
//         "A subject result refers to a missing, deleted or out-of-period grading configuration. Restore or formally map that historical configuration before calculating the term result.",
//         409,
//       );
//     }
//     if (subjectConfiguration.gradeBands.length === 0) {
//       throw new ResultCalculationRepositoryError(
//         `The historical grading configuration "${subjectConfiguration.name}" has no grade bands. Its subject results cannot be classified as pass or fail safely.`,
//         409,
//       );
//     }
//     if (subjectConfiguration.gradeBands.some((band) => band.isPassing === null)) {
//       throw new ResultCalculationRepositoryError(
//         `The historical grading configuration "${subjectConfiguration.name}" has grade bands without a pass/fail definition. Complete that historical grade scale before calculating term results.`,
//         409,
//       );
//     }

//     subjectGradeBandsByConfigurationId.set(
//       configurationId,
//       subjectConfiguration.gradeBands.map((band) => ({
//         minimumScore: Number(band.minimumScore),
//         maximumScore: Number(band.maximumScore),
//         grade: band.grade,
//         remark: band.remark,
//         isPassing: band.isPassing,
//         sequence: band.sequence,
//       })),
//     );
//   }

//   const pendingPublicationBatch = await tx.resultPublicationBatch.findFirst({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classId: academicClass.id,
//       isDeleted: false,
//       status: { in: ["SUBMITTED", "APPROVED"] },
//     },
//     select: { id: true, scope: true, status: true },
//   });
//   if (pendingPublicationBatch) {
//     throw new ResultCalculationRepositoryError(
//       `A ${pendingPublicationBatch.status.toLowerCase()} ${pendingPublicationBatch.scope.toLowerCase()} publication batch is still in progress. Complete or reject that workflow before calculating the term summary.`,
//       409,
//     );
//   }

//   const publishedTermBatch = await tx.resultPublicationBatch.findFirst({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classId: academicClass.id,
//       scope: "TERM",
//       status: "PUBLISHED",
//       isDeleted: false,
//     },
//     select: { id: true },
//   });
//   if (publishedTermBatch) {
//     throw new ResultCalculationRepositoryError(
//       "A term-result publication batch has already been published for this class and term. Published term results cannot be recalculated; use the result-amendment workflow.",
//       409,
//     );
//   }

//   const existingTermResults = await tx.termResult.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       studentId: { in: studentIds },
//     },
//     select: {
//       id: true,
//       studentId: true,
//       classId: true,
//       status: true,
//       gradingConfigurationId: true,
//       isDeleted: true,
//     },
//   });
//   if (existingTermResults.some((result) => !result.isDeleted && result.classId !== academicClass.id)) {
//     throw new ResultCalculationRepositoryError(
//       "A student already has a term result for this academic period in a different class. Resolve the student's class-transfer history before recalculating this class.",
//       409,
//     );
//   }
//   if (existingTermResults.some((result) => result.status === "PUBLISHED")) {
//     throw new ResultCalculationRepositoryError(
//       "At least one term result for this class has already been published. Published results and their positions are immutable; use the result-amendment workflow instead of recalculating the class.",
//       409,
//     );
//   }
//   // Existing DRAFT term summaries are replaceable calculations, not published
//   // academic history. They are recalculated and re-linked to the currently active
//   // aggregate grade scale below. PUBLISHED term results remain protected above.

//   const subjectResultByStudent = new Map<string, Map<string, (typeof subjectResults)[number]>>();
//   for (const result of subjectResults) {
//     const studentMap = subjectResultByStudent.get(result.studentId) ?? new Map();
//     studentMap.set(result.classSubjectId, result);
//     subjectResultByStudent.set(result.studentId, studentMap);
//   }

//   const gradeBands = configuration.gradeBands.map((band) => ({
//     minimumScore: Number(band.minimumScore),
//     maximumScore: Number(band.maximumScore),
//     grade: band.grade,
//     remark: band.remark,
//     isPassing: band.isPassing,
//     sequence: band.sequence,
//   }));

//   const incompleteStudents: IncompleteStudentResult[] = [];
//   const calculatedTermRows: Array<{
//     student: (typeof cohort)[number]["student"];
//     sectionId: string;
//     programId: string | null;
//     summary: ReturnType<typeof calculateTermSummary>;
//   }> = [];
//   const rankingScope = configuration.rankingScope ?? "CLASS";
//   const calculatedByRankingCohort = new Map<string, Array<{
//     student: (typeof cohort)[number]["student"];
//     programId: string | null;
//     sectionId: string;
//     totalResultId: string;
//     totalScore: number;
//     averageScore: number;
//     totalSubjects: number;
//     passedSubjects: number;
//     failedSubjects: number;
//     grade: string;
//     remark: string;
//   }>>();

//   for (const enrollment of cohort) {
//     const eligibleSubjects = classSubjects.filter((classSubject) =>
//       classSubject.programId === null || classSubject.programId === enrollment.programId,
//     );
//     const resultMap = subjectResultByStudent.get(enrollment.student.id) ?? new Map();
//     const missingSubjects: string[] = [];
//     const completedSubjectScores: Array<{ finalPercentage: number; isPassing: boolean }> = [];

//     for (const classSubject of eligibleSubjects) {
//       const subjectResult = resultMap.get(classSubject.id);
//       if (!subjectResult) {
//         if (classSubject.isCompulsory) missingSubjects.push(classSubject.subject.name);
//         continue;
//       }
//       const subjectConfigurationId = subjectConfigurationIdByResultId.get(subjectResult.id);
//       const subjectGradeBands = subjectConfigurationId
//         ? subjectGradeBandsByConfigurationId.get(subjectConfigurationId)
//         : undefined;
//       if (!subjectConfigurationId || !subjectGradeBands) {
//         throw new ResultCalculationRepositoryError(
//           "A subject result's historical grading configuration could not be resolved. The term summary cannot safely classify this subject.",
//           409,
//         );
//       }
//       const band = findGradeBand(Number(subjectResult.finalPercentage), subjectGradeBands);
//       if (band.isPassing === null) {
//         throw new ResultCalculationRepositoryError(
//           `The historical grade band ${band.grade} has no pass/fail definition. Complete its original grading configuration before calculating term results.`,
//           409,
//         );
//       }
//       completedSubjectScores.push({
//         finalPercentage: Number(subjectResult.finalPercentage),
//         isPassing: band.isPassing,
//       });
//     }

//     if (eligibleSubjects.length === 0) {
//       missingSubjects.push("No subjects are assigned to this student's program.");
//     }

//     if (missingSubjects.length > 0 || completedSubjectScores.length === 0) {
//       incompleteStudents.push({
//         studentId: enrollment.student.id,
//         admissionNumber: enrollment.student.admissionNumber,
//         studentName: studentName(enrollment.student),
//         missingSubjects: missingSubjects.length ? missingSubjects : ["No completed subject results."],
//       });
//       continue;
//     }

//     const summary = calculateTermSummary(completedSubjectScores, gradeBands);
//     calculatedTermRows.push({
//       student: enrollment.student,
//       sectionId: enrollment.sectionId,
//       programId: enrollment.programId,
//       summary,
//     });
//   }

//   const existingTermResultByStudentId = new Map(
//     existingTermResults.map((result) => [result.studentId, result]),
//   );
//   const termResultUpdates: TermResultWriteRow[] = [];
//   const termResultCreates: Prisma.TermResultCreateManyInput[] = [];

//   for (const row of calculatedTermRows) {
//     const existing = existingTermResultByStudentId.get(row.student.id);
//     if (existing) {
//       termResultUpdates.push({
//         id: existing.id,
//         classId: academicClass.id,
//         sectionId: row.sectionId,
//         programId: row.programId,
//         gradingConfigurationId: configuration.id,
//         totalScore: decimal(row.summary.totalScore),
//         averageScore: decimal(row.summary.averageScore),
//         totalSubjects: row.summary.totalSubjects,
//         passedSubjects: row.summary.passedSubjects,
//         failedSubjects: row.summary.failedSubjects,
//         grade: row.summary.grade,
//         remark: row.summary.remark,
//       });
//     } else {
//       termResultCreates.push({
//         schoolId: scope.schoolId,
//         studentId: row.student.id,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         classId: academicClass.id,
//         sectionId: row.sectionId,
//         programId: row.programId,
//         gradingConfigurationId: configuration.id,
//         totalScore: decimal(row.summary.totalScore),
//         averageScore: decimal(row.summary.averageScore),
//         totalSubjects: row.summary.totalSubjects,
//         passedSubjects: row.summary.passedSubjects,
//         failedSubjects: row.summary.failedSubjects,
//         grade: row.summary.grade,
//         remark: row.summary.remark,
//         position: null,
//         status: "DRAFT",
//         isDeleted: false,
//       });
//     }
//   }

//   await updateTermResultRows(tx, scope.schoolId, termResultUpdates);
//   for (let offset = 0; offset < termResultCreates.length; offset += 500) {
//     const batch = termResultCreates.slice(offset, offset + 500);
//     const created = await tx.termResult.createMany({ data: batch });
//     if (created.count !== batch.length) {
//       throw new ResultCalculationRepositoryError(
//         "Not all term results could be saved. No results were committed; retry the calculation.",
//         409,
//       );
//     }
//   }

//   const calculatedStudentIds = calculatedTermRows.map((row) => row.student.id);
//   const persistedTermResults = calculatedStudentIds.length > 0
//     ? await tx.termResult.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classId: academicClass.id,
//           studentId: { in: calculatedStudentIds },
//           status: "DRAFT",
//           isDeleted: false,
//         },
//         select: { id: true, studentId: true },
//       })
//     : [];
//   const termResultIdByStudentId = new Map(
//     persistedTermResults.map((result) => [result.studentId, result.id]),
//   );
//   if (termResultIdByStudentId.size !== calculatedTermRows.length) {
//     throw new ResultCalculationRepositoryError(
//       "The saved term-result records could not be verified after batch persistence. No results were committed; retry the calculation.",
//       409,
//     );
//   }

//   // CLASS ranks across every section in the class, but never mixes programme cohorts.
//   // SECTION adds the selected section to the cohort key while preserving programme separation.
//   for (const row of calculatedTermRows) {
//     const totalResultId = termResultIdByStudentId.get(row.student.id)!;
//     const groupKey = JSON.stringify([
//       row.programId ?? "__NO_PROGRAM__",
//       rankingScope === "SECTION" ? (row.sectionId ?? "__NO_SECTION__") : null,
//     ]);
//     const bucket = calculatedByRankingCohort.get(groupKey) ?? [];
//     bucket.push({
//       student: row.student,
//       programId: row.programId,
//       sectionId: row.sectionId,
//       totalResultId,
//       totalScore: row.summary.totalScore,
//       averageScore: row.summary.averageScore,
//       totalSubjects: row.summary.totalSubjects,
//       passedSubjects: row.summary.passedSubjects,
//       failedSubjects: row.summary.failedSubjects,
//       grade: row.summary.grade,
//       remark: row.summary.remark,
//     });
//     calculatedByRankingCohort.set(groupKey, bucket);
//   }

//   const incompleteIds = incompleteStudents.map((student) => student.studentId);
//   if (incompleteIds.length > 0) {
//     await tx.termResult.updateMany({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         classId: academicClass.id,
//         studentId: { in: incompleteIds },
//         status: "DRAFT",
//         isDeleted: false,
//       },
//       data: { isDeleted: true, position: null },
//     });
//   }

//   const results: CalculatedTermRow[] = [];
//   for (const group of calculatedByRankingCohort.values()) {
//     const ranked = rankCompetition(group.map((item) => ({
//       id: item.totalResultId,
//       score: item.averageScore,
//     })));
//     const positionById = new Map(ranked.map((item) => [item.id, item.position]));
//     await updateResultPositions(
//       tx,
//       "TermResult",
//       group.map((item) => ({
//         id: item.totalResultId,
//         position: positionById.get(item.totalResultId)!,
//       })),
//     );

//     for (const item of group) {
//       results.push({
//         studentId: item.student.id,
//         admissionNumber: item.student.admissionNumber,
//         studentName: studentName(item.student),
//         termResultId: item.totalResultId,
//         totalScore: item.totalScore,
//         averageScore: item.averageScore,
//         totalSubjects: item.totalSubjects,
//         passedSubjects: item.passedSubjects,
//         failedSubjects: item.failedSubjects,
//         grade: item.grade,
//         remark: item.remark,
//         position: positionById.get(item.totalResultId) ?? null,
//         programId: item.programId,
//         sectionId: item.sectionId,
//       });
//     }
//   }

//   results.sort((a, b) => {
//     const programCompare = (a.programId ?? "").localeCompare(b.programId ?? "");
//     if (programCompare !== 0) return programCompare;
//     if (rankingScope === "SECTION") {
//       const sectionCompare = (a.sectionId ?? "").localeCompare(b.sectionId ?? "");
//       if (sectionCompare !== 0) return sectionCompare;
//     }
//     return (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER);
//   });

//   return {
//     academicSession: { id: context.academicSessionId, name: context.academicSessionName },
//     term: { id: context.termId!, name: context.termName!, sequence: context.term!.sequence },
//     class: academicClass,
//     gradingConfiguration: { id: configuration.id, name: configuration.name },
//     rankingScope,
//     rankingMethod: "COMPETITION",
//     calculatedCount: results.length,
//     incompleteCount: incompleteStudents.length,
//     incompleteStudents,
//     results,
//   };
// }

// export async function calculateTermResultsRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   context: AcademicContext,
//   input: CalculateTermResultsInput,
// ): Promise<TermCalculationResult> {
//   return prisma.$transaction(
//     (tx) => calculateTermResultsInTransaction(tx, scope, actorUserId, context, input),
//     { isolationLevel: "Serializable", timeout: 120_000 },
//   );
// }
// /* ============================================================
//    GRADING CONFIGURATION MIGRATION

//    Migrates existing draft score snapshots from prior grading components
//    to the currently active configuration. The operation is class + term
//    scoped, previewable, transactional and rejects incompatible mappings.
// ============================================================ */

// export interface GradingConfigurationMigrationPreview {
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string; sequence: number };
//   class: { id: string; name: string };
//   activeGradingConfiguration: {
//     id: string;
//     name: string;
//     entryMode: Configuration["entryMode"];
//     termId: string | null;
//   };
//   needsMigration: boolean;
//   canMigrate: boolean;
//   summary: {
//     classSubjects: number;
//     affectedSubjects: number;
//     subjectResultsToRecalculate: number;
//     componentScoresToMigrate: number;
//     assessmentSourcesToRemap: number;
//     examSourcesToRemap: number;
//     draftTermResultsToRefresh: number;
//     previousConfigurations: number;
//   };
//   subjects: Array<{
//     classSubjectId: string;
//     subjectName: string;
//     needsMigration: boolean;
//     previousConfigurations: Array<{ id: string; name: string }>;
//     affectedResultCount: number;
//     componentScoresToMigrate: number;
//     assessmentSourcesToRemap: number;
//     examSourcesToRemap: number;
//     componentMappings: Array<{
//       fromComponentId: string;
//       fromName: string;
//       toComponentId: string;
//       toName: string;
//       type: "ASSESSMENT" | "EXAM";
//       sequence: number;
//       maximumMarks: number;
//       previousWeight: number;
//       activeWeight: number;
//     }>;
//     blockers: string[];
//     warnings: string[];
//   }>;
//   blockers: string[];
//   warnings: string[];
// }

// export interface GradingConfigurationMigrationResult {
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string; sequence: number };
//   class: { id: string; name: string };
//   activeGradingConfiguration: { id: string; name: string };
//   migratedComponentScores: number;
//   remappedAssessmentSources: number;
//   remappedExamSources: number;
//   recalculatedSubjects: Array<{
//     classSubjectId: string;
//     subjectName: string;
//     calculatedCount: number;
//     incompleteCount: number;
//   }>;
//   refreshedDraftTermResults: number;
//   incompleteStudents: Array<{
//     classSubjectId: string;
//     subjectName: string;
//     studentId: string;
//     admissionNumber: string;
//     studentName: string;
//     missingComponents: string[];
//   }>;
// }

// type MigrationComponent = {
//   id: string;
//   configurationId: string;
//   name: string;
//   type: Configuration["components"][number]["type"];
//   sequence: number;
//   maximumMarks: Prisma.Decimal;
//   weight: Prisma.Decimal;
//   isDeleted: boolean;
// };

// type MigrationConfiguration = {
//   id: string;
//   name: string;
//   schoolId: string;
//   academicSessionId: string;
//   termId: string | null;
//   components: MigrationComponent[];
// };

// type MigrationClassSubject = {
//   id: string;
//   programId: string | null;
//   subject: { name: string; code: string | null };
// };

// type MigrationSubjectResult = {
//   id: string;
//   studentId: string;
//   classSubjectId: string;
//   status: "DRAFT" | "PUBLISHED";
//   gradingConfigurationId: string | null;
// };

// type MigrationScore = {
//   id: string;
//   studentId: string;
//   classSubjectId: string;
//   gradingComponentId: string;
//   score: Prisma.Decimal;
//   maximumMarks: Prisma.Decimal;
//   weight: Prisma.Decimal;
//   source: "MANUAL" | "AUTOMATIC";
//   gradingComponent: {
//     id: string;
//     configurationId: string;
//     name: string;
//     type: Configuration["components"][number]["type"];
//     sequence: number;
//     maximumMarks: Prisma.Decimal;
//     weight: Prisma.Decimal;
//     isDeleted: boolean;
//   };
// };

// type MigrationAssessmentSource = {
//   id: string;
//   classSubjectId: string;
//   termId: string | null;
//   gradingComponentId: string | null;
//   gradingComponent: {
//     id: string;
//     configurationId: string;
//     type: Configuration["components"][number]["type"];
//     sequence: number;
//   } | null;
// };

// type MigrationExamSource = {
//   id: string;
//   classSubjectId: string;
//   gradingComponentId: string | null;
//   gradingComponent: {
//     id: string;
//     configurationId: string;
//     type: Configuration["components"][number]["type"];
//     sequence: number;
//   } | null;
// };

// type MigrationComponentPair = {
//   from: MigrationComponent;
//   to: Configuration["components"][number];
// };

// type MigrationSubjectPlan = {
//   classSubject: MigrationClassSubject;
//   previousConfigurations: MigrationConfiguration[];
//   componentPairs: MigrationComponentPair[];
//   scores: MigrationScore[];
//   subjectResults: MigrationSubjectResult[];
//   assessmentSources: MigrationAssessmentSource[];
//   examSources: MigrationExamSource[];
//   needsMigration: boolean;
//   blockers: string[];
//   warnings: string[];
// };

// type ClassMigrationPlan = {
//   preview: GradingConfigurationMigrationPreview;
//   activeConfiguration: Configuration;
//   classSubjects: MigrationSubjectPlan[];
//   draftTermResultIdsToRefresh: string[];
// };

// const migrationConfigurationInclude = {
//   components: {
//     orderBy: [{ sequence: "asc" as const }, { createdAt: "asc" as const }],
//   },
// } satisfies Prisma.GradingConfigurationInclude;

// function migrationExpectedSource(
//   entryMode: Configuration["entryMode"],
//   componentType: Configuration["components"][number]["type"],
// ): "MANUAL" | "AUTOMATIC" {
//   if (entryMode === "MANUAL") return "MANUAL";
//   if (entryMode === "HYBRID" && componentType === "ASSESSMENT") return "MANUAL";
//   return "AUTOMATIC";
// }

// async function buildClassMigrationPlan(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   classId: string,
// ): Promise<ClassMigrationPlan> {
//   const academicClass = await tx.academicClass.findFirst({
//     where: {
//       id: classId,
//       schoolId: scope.schoolId,
//       isDeleted: false,
//       isActive: true,
//     },
//     select: { id: true, name: true },
//   });

//   if (!academicClass) {
//     throw new ResultCalculationRepositoryError(
//       "The selected class is not active or does not belong to this school.",
//       404,
//     );
//   }

//   const activeConfiguration = await getActiveConfiguration(tx, scope.schoolId, context);
//   if (
//     activeConfiguration.components.length !== 3 ||
//     activeConfiguration.components.filter((component) => component.type === "ASSESSMENT").length !== 2 ||
//     activeConfiguration.components.filter((component) => component.type === "EXAM").length !== 1
//   ) {
//     throw new ResultCalculationRepositoryError(
//       "The active grading configuration must contain exactly two assessment components and one examination component.",
//       409,
//     );
//   }

//   const classSubjects = await tx.classSubject.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       classId: academicClass.id,
//       isDeleted: false,
//       isActive: true,
//       class: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
//       subject: { is: { schoolId: scope.schoolId, isDeleted: false, isActive: true } },
//     },
//     select: {
//       id: true,
//       programId: true,
//       subject: { select: { name: true, code: true } },
//     },
//     orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
//   });

//   if (classSubjects.length === 0) {
//     throw new ResultCalculationRepositoryError(
//       "No active subjects are assigned to the selected class.",
//       409,
//     );
//   }

//   const classSubjectIds = classSubjects.map((item) => item.id);
//   // Scope transfer-history checks to the selected class's current academic cohort.
//   // Other classes in the same term must not block this class's migration.
//   const enrolledRows = await tx.enrollment.findMany({
//     where: {
//       classId: academicClass.id,
//       academicSessionId: context.academicSessionId,
//       isDeleted: false,
//       OR: [{ termId: context.termId }, { termId: null }],
//       student: { schoolId: scope.schoolId, isDeleted: false },
//     },
//     select: { studentId: true },
//   });
//   const cohortStudentIds = [...new Set(enrolledRows.map((row) => row.studentId))];

//   const [subjectResults, scoreRows, assessmentRows, examRows, termResults, publicationBatches] =
//     await Promise.all([
//       tx.subjectResult.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classSubjectId: { in: classSubjectIds },
//           isDeleted: false,
//         },
//         select: {
//           id: true,
//           studentId: true,
//           classSubjectId: true,
//           status: true,
//           gradingConfigurationId: true,
//         },
//       }),
//       tx.subjectComponentScore.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classSubjectId: { in: classSubjectIds },
//           isDeleted: false,
//         },
//         select: {
//           id: true,
//           studentId: true,
//           classSubjectId: true,
//           gradingComponentId: true,
//           score: true,
//           maximumMarks: true,
//           weight: true,
//           source: true,
//           gradingComponent: {
//             select: {
//               id: true,
//               configurationId: true,
//               name: true,
//               type: true,
//               sequence: true,
//               maximumMarks: true,
//               weight: true,
//               isDeleted: true,
//             },
//           },
//         },
//       }),
//       tx.assessment.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           classSubjectId: { in: classSubjectIds },
//           gradingComponentId: { not: null },
//           isDeleted: false,
//           OR: [{ termId: context.termId }, { termId: null }],
//         },
//         select: {
//           id: true,
//           classSubjectId: true,
//           termId: true,
//           gradingComponentId: true,
//           gradingComponent: {
//             select: {
//               id: true,
//               configurationId: true,
//               type: true,
//               sequence: true,
//             },
//           },
//         },
//       }),
//       tx.examSubject.findMany({
//         where: {
//           classSubjectId: { in: classSubjectIds },
//           gradingComponentId: { not: null },
//           isDeleted: false,
//           exam: {
//             is: {
//               schoolId: scope.schoolId,
//               academicSessionId: context.academicSessionId,
//               termId: context.termId,
//               isDeleted: false,
//               sectionId: null,
//               OR: [{ classId: academicClass.id }, { classId: null }],
//             },
//           },
//         },
//         select: {
//           id: true,
//           classSubjectId: true,
//           gradingComponentId: true,
//           gradingComponent: {
//             select: {
//               id: true,
//               configurationId: true,
//               type: true,
//               sequence: true,
//             },
//           },
//         },
//       }),
//       tx.termResult.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           studentId: { in: cohortStudentIds },
//           isDeleted: false,
//         },
//         select: {
//           id: true,
//           classId: true,
//           status: true,
//           gradingConfigurationId: true,
//         },
//       }),
//       tx.resultPublicationBatch.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classId: academicClass.id,
//           isDeleted: false,
//           status: { in: ["SUBMITTED", "APPROVED", "PUBLISHED"] },
//         },
//         select: { id: true, scope: true, status: true },
//         orderBy: [{ createdAt: "desc" }],
//       }),
//     ]);

//   const classBlockers: string[] = [];
//   const classWarnings: string[] = [];
//   if (cohortStudentIds.length === 0) {
//     classBlockers.push(
//       "No student enrollments were found for this class, academic session and term. Resolve the class cohort before migrating grading records.",
//     );
//   }
//   const activeTermResults = termResults.filter((result) => result.classId === academicClass.id);
//   const otherClassTermResult = termResults.find((result) => result.classId !== academicClass.id);

//   if (otherClassTermResult) {
//     classBlockers.push(
//       "At least one student already has a term result for this academic period in a different class. Resolve the student's class-transfer history before migrating this class.",
//     );
//   }

//   if (activeTermResults.some((result) => result.status === "PUBLISHED")) {
//     classBlockers.push(
//       "This class already has published term results. Published results are immutable and cannot be migrated by this operation.",
//     );
//   }

//   const pendingPublicationBatch = publicationBatches.find(
//     (batch) => batch.status === "SUBMITTED" || batch.status === "APPROVED",
//   );
//   const publishedPublicationBatch = publicationBatches.find(
//     (batch) => batch.status === "PUBLISHED",
//   );
//   if (pendingPublicationBatch) {
//     classBlockers.push(
//       `A ${pendingPublicationBatch.status.toLowerCase()} ${pendingPublicationBatch.scope.toLowerCase()} result-publication batch exists for this class and term. Complete or reject that in-progress workflow before migrating draft scores.`,
//     );
//   } else if (publishedPublicationBatch) {
//     classBlockers.push(
//       `A published ${publishedPublicationBatch.scope.toLowerCase()} result-publication batch exists for this class and term. Its published records are immutable and must not be migrated. Use the published result history for term calculation; use the result-amendment workflow for corrections.`,
//     );
//   }

//   const previousConfigurationIds = new Set<string>();
//   for (const result of subjectResults) {
//     if (result.gradingConfigurationId && result.gradingConfigurationId !== activeConfiguration.id) {
//       previousConfigurationIds.add(result.gradingConfigurationId);
//     }
//   }
//   for (const score of scoreRows) {
//     if (score.gradingComponent.configurationId !== activeConfiguration.id) {
//       previousConfigurationIds.add(score.gradingComponent.configurationId);
//     }
//   }
//   for (const source of assessmentRows) {
//     const isTermScopedForTarget = activeConfiguration.termId === null || source.termId === context.termId;
//     if (
//       source.gradingComponent &&
//       source.gradingComponent.configurationId !== activeConfiguration.id &&
//       isTermScopedForTarget &&
//       migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
//     ) {
//       previousConfigurationIds.add(source.gradingComponent.configurationId);
//     }
//   }
//   for (const source of examRows) {
//     if (
//       source.gradingComponent &&
//       source.gradingComponent.configurationId !== activeConfiguration.id &&
//       migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
//     ) {
//       previousConfigurationIds.add(source.gradingComponent.configurationId);
//     }
//   }

//   const historicalConfigurations = previousConfigurationIds.size
//     ? await tx.gradingConfiguration.findMany({
//         where: {
//           id: { in: [...previousConfigurationIds] },
//           schoolId: scope.schoolId,
//         },
//         include: migrationConfigurationInclude,
//       })
//     : [];
//   const historicalConfigurationById = new Map(
//     historicalConfigurations.map((configuration) => [configuration.id, configuration] as const),
//   );
//   const componentPairByOldId = new Map<string, MigrationComponentPair>();
//   const historicalConfigurationIssues = new Map<string, string[]>();

//   for (const configurationId of previousConfigurationIds) {
//     const previous = historicalConfigurationById.get(configurationId);
//     if (!previous) {
//       historicalConfigurationIssues.set(configurationId, [
//         `Previous grading configuration ${configurationId} could not be found.`,
//       ]);
//       continue;
//     }
//     if (previous.academicSessionId !== context.academicSessionId) {
//       historicalConfigurationIssues.set(configurationId, [
//         `Previous configuration "${previous.name}" belongs to a different academic session.`,
//       ]);
//       continue;
//     }
//     if (previous.termId && previous.termId !== context.termId) {
//       historicalConfigurationIssues.set(configurationId, [
//         `Previous configuration "${previous.name}" belongs to a different academic term.`,
//       ]);
//       continue;
//     }

//     const configurationIssues: string[] = [];
//     for (const previousComponent of previous.components) {
//       const hasSavedScores = scoreRows.some(
//         (score) => score.gradingComponentId === previousComponent.id,
//       );
//       const componentRequiresAutomaticSource =
//         migrationExpectedSource(activeConfiguration.entryMode, previousComponent.type) === "AUTOMATIC";
//       const hasAutomaticAssessmentSource = componentRequiresAutomaticSource && assessmentRows.some(
//         (source) => source.gradingComponentId === previousComponent.id,
//       );
//       const hasAutomaticExamSource = componentRequiresAutomaticSource && examRows.some(
//         (source) => source.gradingComponentId === previousComponent.id,
//       );
//       if (!hasSavedScores && !hasAutomaticAssessmentSource && !hasAutomaticExamSource) {
//         continue;
//       }

//       const matches = activeConfiguration.components.filter(
//         (component) =>
//           component.sequence === previousComponent.sequence &&
//           component.type === previousComponent.type,
//       );
//       if (matches.length !== 1) {
//         configurationIssues.push(
//           `Component "${previousComponent.name}" in "${previous.name}" does not have one unambiguous match in the active configuration (matching uses component type and sequence).`,
//         );
//         continue;
//       }

//       const target = matches[0]!;
//       // Directly saved score snapshots can be carried only when their maximum-
//       // mark scale is identical. Source records without saved scores can still
//       // be re-synchronized into a new maximum through the automatic collector.
//       if (
//         hasSavedScores &&
//         Math.round(Number(previousComponent.maximumMarks) * 100) !==
//         Math.round(Number(target.maximumMarks) * 100)
//       ) {
//         configurationIssues.push(
//           `Component "${previousComponent.name}" cannot be migrated to "${target.name}" because its maximum marks changed from ${Number(previousComponent.maximumMarks)} to ${Number(target.maximumMarks)}. Re-enter or explicitly convert those saved scores instead.`,
//         );
//         continue;
//       }

//       componentPairByOldId.set(previousComponent.id, {
//         from: previousComponent,
//         to: target,
//       });
//     }

//     if (configurationIssues.length) {
//       historicalConfigurationIssues.set(configurationId, configurationIssues);
//     }
//   }

//   const scoreRowsBySubject = new Map<string, MigrationScore[]>();
//   for (const score of scoreRows as MigrationScore[]) {
//     const bucket = scoreRowsBySubject.get(score.classSubjectId) ?? [];
//     bucket.push(score);
//     scoreRowsBySubject.set(score.classSubjectId, bucket);
//   }

//   const resultsBySubject = new Map<string, MigrationSubjectResult[]>();
//   for (const result of subjectResults as MigrationSubjectResult[]) {
//     const bucket = resultsBySubject.get(result.classSubjectId) ?? [];
//     bucket.push(result);
//     resultsBySubject.set(result.classSubjectId, bucket);
//   }

//   const assessmentsBySubject = new Map<string, MigrationAssessmentSource[]>();
//   for (const source of assessmentRows as MigrationAssessmentSource[]) {
//     const bucket = assessmentsBySubject.get(source.classSubjectId) ?? [];
//     bucket.push(source);
//     assessmentsBySubject.set(source.classSubjectId, bucket);
//   }

//   const examsBySubject = new Map<string, MigrationExamSource[]>();
//   for (const source of examRows as MigrationExamSource[]) {
//     const bucket = examsBySubject.get(source.classSubjectId) ?? [];
//     bucket.push(source);
//     examsBySubject.set(source.classSubjectId, bucket);
//   }

//   const subjectPlans: MigrationSubjectPlan[] = [];
//   const activeComponentById = new Map(
//     activeConfiguration.components.map((component) => [component.id, component] as const),
//   );

//   for (const classSubject of classSubjects as MigrationClassSubject[]) {
//     const scores = scoreRowsBySubject.get(classSubject.id) ?? [];
//     const results = resultsBySubject.get(classSubject.id) ?? [];
//     const assessmentSources = assessmentsBySubject.get(classSubject.id) ?? [];
//     const examSources = examsBySubject.get(classSubject.id) ?? [];
//     const previousIds = new Set<string>();
//     const blockers: string[] = [];
//     const warnings: string[] = [];
//     const componentPairs: MigrationComponentPair[] = [];

//     for (const result of results) {
//       if (result.gradingConfigurationId && result.gradingConfigurationId !== activeConfiguration.id) {
//         previousIds.add(result.gradingConfigurationId);
//       }
//     }
//     for (const score of scores) {
//       if (score.gradingComponent.configurationId !== activeConfiguration.id) {
//         previousIds.add(score.gradingComponent.configurationId);
//       }
//     }
//     for (const source of assessmentSources) {
//       const isTermScopedForTarget = activeConfiguration.termId === null || source.termId === context.termId;
//       if (
//         source.gradingComponent &&
//         source.gradingComponent.configurationId !== activeConfiguration.id &&
//         isTermScopedForTarget &&
//         migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
//       ) {
//         previousIds.add(source.gradingComponent.configurationId);
//       }
//     }
//     for (const source of examSources) {
//       if (
//         source.gradingComponent &&
//         source.gradingComponent.configurationId !== activeConfiguration.id &&
//         migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
//       ) {
//         previousIds.add(source.gradingComponent.configurationId);
//       }
//     }

//     for (const configurationId of previousIds) {
//       const issue = historicalConfigurationIssues.get(configurationId);
//       if (issue) blockers.push(...issue);
//       const historical = historicalConfigurationById.get(configurationId);
//       if (!historical) continue;
//       for (const component of historical.components) {
//         const pair = componentPairByOldId.get(component.id);
//         if (pair && !componentPairs.some((item) => item.from.id === pair.from.id)) {
//           componentPairs.push(pair);
//         }
//       }
//     }

//     const needsMigration =
//       results.some((result) => result.gradingConfigurationId !== activeConfiguration.id) ||
//       scores.some((score) => score.gradingComponent.configurationId !== activeConfiguration.id) ||
//       assessmentSources.some((source) => {
//         if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
//         const termScopedForTarget = activeConfiguration.termId === null || source.termId === context.termId;
//         return termScopedForTarget &&
//           migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC";
//       }) ||
//       examSources.some((source) => {
//         if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
//         return migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC";
//       });

//     if (needsMigration && results.some((result) => result.status === "PUBLISHED")) {
//       blockers.push(
//         `Published subject results exist for ${classSubject.subject.name}. Published subject results cannot be migrated or recalculated.`,
//       );
//     }

//     // If no SubjectResult row exists, multiple historical configurations on one
//     // student's score snapshots leave no reliable source-of-truth for choosing
//     // which policy produced the set. Do not guess even when individual component
//     // IDs happen to map to different target components.
//     const historicalScoreConfigsByStudent = new Map<string, Set<string>>();
//     for (const score of scores) {
//       if (score.gradingComponent.configurationId === activeConfiguration.id) continue;
//       const configIds = historicalScoreConfigsByStudent.get(score.studentId) ?? new Set<string>();
//       configIds.add(score.gradingComponent.configurationId);
//       historicalScoreConfigsByStudent.set(score.studentId, configIds);
//     }
//     const resultStudentIds = new Set(results.map((result) => result.studentId));
//     for (const [studentId, configIds] of historicalScoreConfigsByStudent) {
//       if (configIds.size > 1 && !resultStudentIds.has(studentId)) {
//         blockers.push(
//           `A student in ${classSubject.subject.name} has score snapshots from more than one previous grading configuration but no subject result identifies which configuration was used. Resolve that student's score history before migrating.`,
//         );
//       }
//     }

//     const scoreCountByStudentTarget = new Map<string, number>();

//     for (const score of scores) {
//       let target: Configuration["components"][number] | undefined;
//       if (score.gradingComponent.configurationId === activeConfiguration.id) {
//         target = activeComponentById.get(score.gradingComponentId);
//       } else {
//         target = componentPairByOldId.get(score.gradingComponentId)?.to;
//       }

//       if (!target) {
//         blockers.push(
//           `A saved score for ${classSubject.subject.name} references a component that cannot be mapped to the active grading configuration.`,
//         );
//         continue;
//       }

//       const expected = migrationExpectedSource(activeConfiguration.entryMode, target.type);
//       if (score.source !== expected) {
//         blockers.push(
//           `A saved ${score.source.toLowerCase()} score for ${target.name} in ${classSubject.subject.name} is incompatible with the active ${activeConfiguration.entryMode} entry mode, which requires ${expected.toLowerCase()} scores.`,
//         );
//       }

//       const sourceMaximum = Number(score.gradingComponent.maximumMarks);
//       const snapshotMaximum = Number(score.maximumMarks);
//       const targetMaximum = Number(target.maximumMarks);
//       if (
//         Math.round(sourceMaximum * 100) !== Math.round(snapshotMaximum * 100) ||
//         Math.round(snapshotMaximum * 100) !== Math.round(targetMaximum * 100)
//       ) {
//         blockers.push(
//           `The saved score snapshot for ${target.name} in ${classSubject.subject.name} has a different maximum-mark scale. It cannot be migrated without an explicit score conversion.`,
//         );
//       }

//       if (
//         score.gradingComponent.configurationId === activeConfiguration.id &&
//         Math.round(Number(score.weight) * 100) !== Math.round(Number(target.weight) * 100)
//       ) {
//         blockers.push(
//           `A score already linked to the active ${target.name} component has an outdated weight snapshot. Review that score before migration.`,
//         );
//       }

//       if (score.gradingComponent.configurationId !== activeConfiguration.id) {
//         const previous = historicalConfigurationById.get(score.gradingComponent.configurationId);
//         const previousComponent = previous?.components.find((item) => item.id === score.gradingComponentId);
//         if (
//           previousComponent &&
//           Math.round(Number(score.weight) * 100) !== Math.round(Number(previousComponent.weight) * 100)
//         ) {
//           blockers.push(
//             `A saved ${target.name} score in ${classSubject.subject.name} does not match the weight stored in its original grading configuration.`,
//           );
//         }
//       }

//       const scoreValue = Number(score.score);
//       if (!Number.isFinite(scoreValue) || scoreValue < 0 || scoreValue > targetMaximum) {
//         blockers.push(
//           `A saved score for ${target.name} in ${classSubject.subject.name} is outside the active component's permitted range.`,
//         );
//       }

//       const key = `${score.studentId}:${target.id}`;
//       scoreCountByStudentTarget.set(key, (scoreCountByStudentTarget.get(key) ?? 0) + 1);
//     }

//     if ([...scoreCountByStudentTarget.values()].some((count) => count > 1)) {
//       blockers.push(
//         `Some students in ${classSubject.subject.name} have duplicate scores that would map to the same active component. Resolve the duplicates before migrating.`,
//       );
//     }

//     for (const result of results) {
//       if (result.status === "PUBLISHED") continue;
//       const studentScores = scores.filter((score) => score.studentId === result.studentId);
//       if (studentScores.length === 0) {
//         blockers.push(
//           `A draft subject result for ${classSubject.subject.name} has no saved component-score snapshots. The original marks cannot be reconstructed safely; recover or re-enter those scores first.`,
//         );
//         continue;
//       }

//       const scoreConfigurationIds = [...new Set(
//         studentScores.map((score) => score.gradingComponent.configurationId),
//       )];
//       if (!result.gradingConfigurationId && scoreConfigurationIds.length !== 1) {
//         blockers.push(
//           `A draft subject result for ${classSubject.subject.name} has no grading-configuration reference and its saved component scores do not identify one original configuration.`,
//         );
//         continue;
//       }

//       const declaredConfigurationId = result.gradingConfigurationId ?? scoreConfigurationIds[0];
//       const unrelatedConfigurationIds = scoreConfigurationIds.filter(
//         (id) => id !== activeConfiguration.id && id !== declaredConfigurationId,
//       );
//       if (unrelatedConfigurationIds.length > 0) {
//         blockers.push(
//           `A draft subject result for ${classSubject.subject.name} contains component scores from more than one historical grading configuration.`,
//         );
//       }

//       if (
//         declaredConfigurationId &&
//         declaredConfigurationId !== activeConfiguration.id &&
//         !historicalConfigurationById.has(declaredConfigurationId)
//       ) {
//         blockers.push(
//           `A draft subject result for ${classSubject.subject.name} references a previous grading configuration that cannot be found.`,
//         );
//       }
//     }

//     const assessmentSourcesToRemap = assessmentSources.filter((source) => {
//       if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
//       const pair = componentPairByOldId.get(source.gradingComponent.id);
//       if (!pair || migrationExpectedSource(activeConfiguration.entryMode, pair.to.type) !== "AUTOMATIC") return false;
//       // A term-null assessment is shared across terms. Do not change its
//       // component relationship to a term-specific configuration.
//       return activeConfiguration.termId === null || source.termId === context.termId;
//     });

//     const sharedAssessmentSources = assessmentSources.filter((source) => {
//       if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
//       const matchingTargets = activeConfiguration.components.filter(
//         (component) =>
//           component.sequence === source.gradingComponent!.sequence &&
//           component.type === source.gradingComponent!.type,
//       );
//       return Boolean(
//         matchingTargets.length === 1 &&
//         migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC" &&
//         activeConfiguration.termId !== null &&
//         source.termId === null,
//       );
//     });
//     if (sharedAssessmentSources.length) {
//       warnings.push(
//         `${sharedAssessmentSources.length} shared assessment source(s) for ${classSubject.subject.name} were left linked to the previous component because they are reused across terms. Existing saved scores can be migrated, but these shared sources should not be re-synchronized into a term-specific configuration without a term-scoped source mapping.`,
//       );
//     }

//     const examSourcesToRemap = examSources.filter((source) => {
//       if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
//       const pair = componentPairByOldId.get(source.gradingComponent.id);
//       return Boolean(
//         pair &&
//         migrationExpectedSource(activeConfiguration.entryMode, pair.to.type) === "AUTOMATIC",
//       );
//     });

//     subjectPlans.push({
//       classSubject,
//       previousConfigurations: [...previousIds]
//         .map((id) => historicalConfigurationById.get(id))
//         .filter((value) => value !== undefined) as MigrationConfiguration[],
//       componentPairs,
//       scores,
//       subjectResults: results,
//       assessmentSources: assessmentSourcesToRemap,
//       examSources: examSourcesToRemap,
//       needsMigration,
//       blockers: [...new Set(blockers)],
//       warnings: [...new Set(warnings)],
//     });
//   }

//   const mismatchedTermResults = activeTermResults.filter(
//     (result) => result.gradingConfigurationId !== activeConfiguration.id,
//   );
//   const needsMigration =
//     subjectPlans.some((subject) => subject.needsMigration) ||
//     mismatchedTermResults.length > 0;

//   const blockers = [
//     ...classBlockers,
//     ...subjectPlans.flatMap((subject) =>
//       subject.blockers.map((message) => `${subject.classSubject.subject.name}: ${message}`),
//     ),
//   ];
//   const warnings = [
//     ...classWarnings,
//     ...subjectPlans.flatMap((subject) => subject.warnings),
//   ];

//   const activeSubjectPlans = subjectPlans.filter((subject) => subject.needsMigration);
//   const componentScoresToMigrate = activeSubjectPlans.reduce(
//     (sum, subject) => sum + subject.scores.filter(
//       (score) => score.gradingComponent.configurationId !== activeConfiguration.id,
//     ).length,
//     0,
//   );
//   const assessmentSourcesToRemap = activeSubjectPlans.reduce(
//     (sum, subject) => sum + subject.assessmentSources.length,
//     0,
//   );
//   const examSourcesToRemap = activeSubjectPlans.reduce(
//     (sum, subject) => sum + subject.examSources.length,
//     0,
//   );
//   const subjectResultsToRecalculate = activeSubjectPlans.reduce(
//     (sum, subject) => sum + subject.subjectResults.length,
//     0,
//   );
//   const previewSubjects = subjectPlans.map((subject) => {
//     const mappings = subject.componentPairs.map((pair) => ({
//       fromComponentId: pair.from.id,
//       fromName: pair.from.name,
//       toComponentId: pair.to.id,
//       toName: pair.to.name,
//       type: pair.to.type,
//       sequence: pair.to.sequence,
//       maximumMarks: Number(pair.to.maximumMarks),
//       previousWeight: Number(pair.from.weight),
//       activeWeight: Number(pair.to.weight),
//     }));
//     return {
//       classSubjectId: subject.classSubject.id,
//       subjectName: subject.classSubject.subject.name,
//       needsMigration: subject.needsMigration,
//       previousConfigurations: subject.previousConfigurations.map((configuration) => ({
//         id: configuration.id,
//         name: configuration.name,
//       })),
//       affectedResultCount: subject.subjectResults.filter(
//         (result) => result.gradingConfigurationId !== activeConfiguration.id,
//       ).length,
//       componentScoresToMigrate: subject.scores.filter(
//         (score) => score.gradingComponent.configurationId !== activeConfiguration.id,
//       ).length,
//       assessmentSourcesToRemap: subject.assessmentSources.length,
//       examSourcesToRemap: subject.examSources.length,
//       componentMappings: mappings,
//       blockers: subject.blockers,
//       warnings: subject.warnings,
//     };
//   });

//   const preview: GradingConfigurationMigrationPreview = {
//     academicSession: {
//       id: context.academicSessionId,
//       name: context.academicSessionName,
//     },
//     term: {
//       id: context.termId!,
//       name: context.termName!,
//       sequence: context.term!.sequence,
//     },
//     class: academicClass,
//     activeGradingConfiguration: {
//       id: activeConfiguration.id,
//       name: activeConfiguration.name,
//       entryMode: activeConfiguration.entryMode,
//       termId: activeConfiguration.termId,
//     },
//     needsMigration,
//     canMigrate: needsMigration && blockers.length === 0,
//     summary: {
//       classSubjects: classSubjects.length,
//       affectedSubjects: activeSubjectPlans.length,
//       subjectResultsToRecalculate,
//       componentScoresToMigrate,
//       assessmentSourcesToRemap,
//       examSourcesToRemap,
//       draftTermResultsToRefresh: needsMigration
//         ? activeTermResults.filter((result) => result.status === "DRAFT").length
//         : 0,
//       previousConfigurations: previousConfigurationIds.size,
//     },
//     subjects: previewSubjects,
//     blockers: [...new Set(blockers)],
//     warnings: [...new Set(warnings)],
//   };

//   return {
//     preview,
//     activeConfiguration,
//     classSubjects: subjectPlans,
//     // Any draft term summary may be stale after subject results are recalculated,
//     // even when its configuration ID already equals the new active configuration.
//     draftTermResultIdsToRefresh: needsMigration
//       ? activeTermResults.filter((result) => result.status === "DRAFT").map((result) => result.id)
//       : [],
//   };
// }

// export async function previewClassGradingConfigurationMigrationRepository(
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   input: CalculateTermResultsInput,
// ): Promise<GradingConfigurationMigrationPreview> {
//   return prisma.$transaction(
//     async (tx) => {
//       const plan = await buildClassMigrationPlan(tx, scope, context, input.classId);
//       return plan.preview;
//     },
//     { isolationLevel: "RepeatableRead", timeout: 60_000 },
//   );
// }

// export async function migrateClassGradingConfigurationRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   context: AcademicContext,
//   input: CalculateTermResultsInput,
// ): Promise<GradingConfigurationMigrationResult> {
//   return prisma.$transaction(
//     async (tx) => {
//       await lockAcademicPeriod(tx, scope.schoolId, context);
//       const plan = await buildClassMigrationPlan(tx, scope, context, input.classId);

//       if (!plan.preview.needsMigration) {
//         throw new ResultCalculationRepositoryError(
//           "No previous grading-configuration references were found for this class and term. No migration is required.",
//           409,
//         );
//       }
//       if (!plan.preview.canMigrate) {
//         throw new ResultCalculationRepositoryError(
//           `The migration cannot be completed safely. ${plan.preview.blockers.slice(0, 4).join(" ")}`,
//           409,
//         );
//       }

//       let migratedComponentScores = 0;
//       let remappedAssessmentSources = 0;
//       let remappedExamSources = 0;
//       const recalculatedSubjects: GradingConfigurationMigrationResult["recalculatedSubjects"] = [];
//       const incompleteStudents: GradingConfigurationMigrationResult["incompleteStudents"] = [];

//       for (const subjectPlan of plan.classSubjects) {
//         if (!subjectPlan.needsMigration) continue;

//         for (const pair of subjectPlan.componentPairs) {
//           const sourceScoreRows = subjectPlan.scores.filter(
//             (score) => score.gradingComponentId === pair.from.id,
//           );

//           if (sourceScoreRows.length > 0) {
//             const maximumMarks = Number(pair.to.maximumMarks);
//             const weight = Number(pair.to.weight);
//             await tx.$executeRaw(Prisma.sql`
//               UPDATE "SubjectComponentScore"
//               SET
//                 "gradingComponentId" = ${pair.to.id},
//                 "componentName" = ${pair.to.name},
//                 "maximumMarks" = ${maximumMarks}::numeric,
//                 "weight" = ${weight}::numeric,
//                 "percentage" = ROUND(("score" / ${maximumMarks}::numeric) * 100, 2),
//                 "contribution" = ROUND((("score" / ${maximumMarks}::numeric) * 100) * ${weight}::numeric / 100, 2),
//                 "updatedAt" = CURRENT_TIMESTAMP
//               WHERE "schoolId" = ${scope.schoolId}
//                 AND "academicSessionId" = ${context.academicSessionId}
//                 AND "termId" = ${context.termId!}
//                 AND "classSubjectId" = ${subjectPlan.classSubject.id}
//                 AND "gradingComponentId" = ${pair.from.id}
//                 AND "isDeleted" = false
//             `);
//             migratedComponentScores += sourceScoreRows.length;
//           }

//           if (migrationExpectedSource(plan.activeConfiguration.entryMode, pair.to.type) !== "AUTOMATIC") {
//             continue;
//           }

//           const assessmentSourcesForPair = subjectPlan.assessmentSources.filter(
//             (source) => source.gradingComponentId === pair.from.id,
//           );
//           if (assessmentSourcesForPair.length > 0) {
//             const result = await tx.assessment.updateMany({
//               where: {
//                 schoolId: scope.schoolId,
//                 academicSessionId: context.academicSessionId,
//                 classSubjectId: subjectPlan.classSubject.id,
//                 gradingComponentId: pair.from.id,
//                 isDeleted: false,
//                 OR: plan.activeConfiguration.termId === null
//                   ? [{ termId: context.termId }, { termId: null }]
//                   : [{ termId: context.termId }],
//               },
//               data: { gradingComponentId: pair.to.id },
//             });
//             remappedAssessmentSources += result.count;
//           }

//           const examSourcesForPair = subjectPlan.examSources.filter(
//             (source) => source.gradingComponentId === pair.from.id,
//           );
//           if (examSourcesForPair.length > 0) {
//             const result = await tx.examSubject.updateMany({
//               where: {
//                 classSubjectId: subjectPlan.classSubject.id,
//                 gradingComponentId: pair.from.id,
//                 isDeleted: false,
//                 exam: {
//                   is: {
//                     schoolId: scope.schoolId,
//                     academicSessionId: context.academicSessionId,
//                     termId: context.termId,
//                     isDeleted: false,
//                     sectionId: null,
//                     OR: [{ classId: input.classId }, { classId: null }],
//                   },
//                 },
//               },
//               data: { gradingComponentId: pair.to.id },
//             });
//             remappedExamSources += result.count;
//           }
//         }

//         const resultsToRelink = subjectPlan.subjectResults
//           .filter((result) => result.status === "DRAFT" && result.gradingConfigurationId !== plan.activeConfiguration.id)
//           .map((result) => result.id);
//         if (resultsToRelink.length > 0) {
//           await tx.subjectResult.updateMany({
//             where: {
//               schoolId: scope.schoolId,
//               id: { in: resultsToRelink },
//               status: "DRAFT",
//               isDeleted: false,
//             },
//             data: { gradingConfigurationId: plan.activeConfiguration.id },
//           });
//         }

//         const calculated = await calculateSubjectResultsInTransaction(
//           tx,
//           scope,
//           actorUserId,
//           context,
//           {
//             classSubjectId: subjectPlan.classSubject.id,
//             academicSessionId: context.academicSessionId,
//             termId: context.termId!,
//             ...(scope.campusId ? { campusId: scope.campusId } : {}),
//           },
//           { includeAllProgramsForSharedSubjects: true },
//         );

//         recalculatedSubjects.push({
//           classSubjectId: subjectPlan.classSubject.id,
//           subjectName: subjectPlan.classSubject.subject.name,
//           calculatedCount: calculated.calculatedCount,
//           incompleteCount: calculated.incompleteCount,
//         });

//         for (const student of calculated.incompleteStudents) {
//           incompleteStudents.push({
//             classSubjectId: subjectPlan.classSubject.id,
//             subjectName: subjectPlan.classSubject.subject.name,
//             ...student,
//             missingComponents: student.missingComponents ?? [],
//           });
//         }
//       }

//       let refreshedDraftTermResults = 0;
//       if (plan.draftTermResultIdsToRefresh.length > 0) {
//         const updated = await tx.termResult.updateMany({
//           where: {
//             schoolId: scope.schoolId,
//             id: { in: plan.draftTermResultIdsToRefresh },
//             classId: input.classId,
//             status: "DRAFT",
//             isDeleted: false,
//           },
//           data: { isDeleted: true, position: null },
//         });
//         refreshedDraftTermResults = updated.count;
//       }

//       console.info("[RESULTS][GRADING_CONFIGURATION_MIGRATION]", {
//         actorUserId,
//         schoolId: scope.schoolId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId,
//         classId: input.classId,
//         activeConfigurationId: plan.activeConfiguration.id,
//         migratedComponentScores,
//         remappedAssessmentSources,
//         remappedExamSources,
//         recalculatedSubjects: recalculatedSubjects.length,
//         refreshedDraftTermResults,
//       });

//       return {
//         academicSession: plan.preview.academicSession,
//         term: plan.preview.term,
//         class: plan.preview.class,
//         activeGradingConfiguration: {
//           id: plan.activeConfiguration.id,
//           name: plan.activeConfiguration.name,
//         },
//         migratedComponentScores,
//         remappedAssessmentSources,
//         remappedExamSources,
//         recalculatedSubjects,
//         refreshedDraftTermResults,
//         incompleteStudents,
//       } satisfies GradingConfigurationMigrationResult;
//     },
//     {
//       isolationLevel: "Serializable",
//       maxWait: 10_000,
//       timeout: 120_000,
//     },
//   );
// }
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


type SubjectResultWriteRow = {
  id: string;
  gradingConfigurationId: string;
  assessmentPercentage: Prisma.Decimal;
  assessmentContribution: Prisma.Decimal;
  examPercentage: Prisma.Decimal;
  examContribution: Prisma.Decimal;
  finalPercentage: Prisma.Decimal;
  grade: string;
  remark: string;
};

/**
 * Update existing draft subject results in bounded SQL batches. The previous
 * implementation issued one interactive-transaction upsert per student, which
 * made large cohorts vulnerable to Prisma's transaction timeout.
 */
async function updateSubjectResultRows(
  tx: Tx,
  schoolId: string,
  rows: SubjectResultWriteRow[],
): Promise<void> {
  const batchSize = 250;
  for (let offset = 0; offset < rows.length; offset += batchSize) {
    const batch = rows.slice(offset, offset + batchSize);
    const values = batch.map((row) => Prisma.sql`(
      ${row.id}::text,
      ${row.gradingConfigurationId}::text,
      ${row.assessmentPercentage.toString()}::numeric,
      ${row.assessmentContribution.toString()}::numeric,
      ${row.examPercentage.toString()}::numeric,
      ${row.examContribution.toString()}::numeric,
      ${row.finalPercentage.toString()}::numeric,
      ${row.grade}::text,
      ${row.remark}::text
    )`);

    const updatedCount = await tx.$executeRaw(Prisma.sql`
      UPDATE "SubjectResult" AS target
      SET
        "gradingConfigurationId" = source."gradingConfigurationId",
        "assessmentPercentage" = source."assessmentPercentage",
        "assessmentContribution" = source."assessmentContribution",
        "examPercentage" = source."examPercentage",
        "examContribution" = source."examContribution",
        "finalPercentage" = source."finalPercentage",
        "grade" = source."grade",
        "remark" = source."remark",
        "position" = NULL,
        "status" = 'DRAFT',
        "isDeleted" = false,
        "updatedAt" = CURRENT_TIMESTAMP
      FROM (VALUES ${Prisma.join(values)}) AS source(
        "id",
        "gradingConfigurationId",
        "assessmentPercentage",
        "assessmentContribution",
        "examPercentage",
        "examContribution",
        "finalPercentage",
        "grade",
        "remark"
      )
      WHERE target."id" = source."id"
        AND target."schoolId" = ${schoolId}::text
        AND target."status" = 'DRAFT'
    `);

    if (updatedCount !== batch.length) {
      throw new ResultCalculationRepositoryError(
        "One or more subject results changed while calculation was running. No results were committed; refresh the page and retry.",
        409,
      );
    }
  }
}

type TermResultWriteRow = {
  id: string;
  classId: string;
  sectionId: string | null;
  programId: string | null;
  gradingConfigurationId: string;
  totalScore: Prisma.Decimal;
  averageScore: Prisma.Decimal;
  totalSubjects: number;
  passedSubjects: number;
  failedSubjects: number;
  grade: string;
  remark: string;
};

/** Batch-update existing draft term results without per-student Prisma calls. */
async function updateTermResultRows(
  tx: Tx,
  schoolId: string,
  rows: TermResultWriteRow[],
): Promise<void> {
  const batchSize = 200;
  for (let offset = 0; offset < rows.length; offset += batchSize) {
    const batch = rows.slice(offset, offset + batchSize);
    const values = batch.map((row) => Prisma.sql`(
      ${row.id}::text,
      ${row.classId}::text,
      ${row.sectionId}::text,
      ${row.programId}::text,
      ${row.gradingConfigurationId}::text,
      ${row.totalScore.toString()}::numeric,
      ${row.averageScore.toString()}::numeric,
      ${row.totalSubjects}::integer,
      ${row.passedSubjects}::integer,
      ${row.failedSubjects}::integer,
      ${row.grade}::text,
      ${row.remark}::text
    )`);

    const updatedCount = await tx.$executeRaw(Prisma.sql`
      UPDATE "TermResult" AS target
      SET
        "classId" = source."classId",
        "sectionId" = source."sectionId",
        "programId" = source."programId",
        "gradingConfigurationId" = source."gradingConfigurationId",
        "totalScore" = source."totalScore",
        "averageScore" = source."averageScore",
        "totalSubjects" = source."totalSubjects",
        "passedSubjects" = source."passedSubjects",
        "failedSubjects" = source."failedSubjects",
        "grade" = source."grade",
        "remark" = source."remark",
        "position" = NULL,
        "status" = 'DRAFT',
        "isDeleted" = false,
        "updatedAt" = CURRENT_TIMESTAMP
      FROM (VALUES ${Prisma.join(values)}) AS source(
        "id",
        "classId",
        "sectionId",
        "programId",
        "gradingConfigurationId",
        "totalScore",
        "averageScore",
        "totalSubjects",
        "passedSubjects",
        "failedSubjects",
        "grade",
        "remark"
      )
      WHERE target."id" = source."id"
        AND target."schoolId" = ${schoolId}::text
        AND target."status" = 'DRAFT'
    `);

    if (updatedCount !== batch.length) {
      throw new ResultCalculationRepositoryError(
        "One or more term results changed while calculation was running. No results were committed; refresh the page and retry.",
        409,
      );
    }
  }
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
  includeAllProgramsForSharedSubject = false,
) {
  const enrollments = await tx.enrollment.findMany({
    where: {
      classId,
      ...(includeAllProgramsForSharedSubject && programId === null ? {} : { programId }),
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
      programId: true,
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
  options: { includeAllProgramsForSharedSubjects?: boolean } = {},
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
    options.includeAllProgramsForSharedSubjects === true,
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
      studentId: { in: studentIds },
    },
    select: {
      id: true,
      studentId: true,
      status: true,
      gradingConfigurationId: true,
      isDeleted: true,
    },
  });

  if (existingResults.some((result) => result.status === "PUBLISHED")) {
    throw new ResultCalculationRepositoryError(
      "At least one result for this class subject has already been published. Published results and their positions are immutable; use the result-amendment workflow instead of recalculating this group.",
      409,
    );
  }
  if (existingResults.some((result) =>
    !result.isDeleted && result.gradingConfigurationId !== configuration.id
  )) {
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
  const calculatedSubjectRows: Array<{
    studentId: string;
    assessmentPercentage: Prisma.Decimal;
    assessmentContribution: Prisma.Decimal;
    examPercentage: Prisma.Decimal;
    examContribution: Prisma.Decimal;
    finalPercentage: Prisma.Decimal;
    grade: string;
    remark: string;
  }> = [];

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

    calculatedSubjectRows.push({
      studentId: student.id,
      assessmentPercentage: decimal(snapshot.assessmentPercentage),
      assessmentContribution: decimal(snapshot.assessmentContribution),
      examPercentage: decimal(snapshot.examPercentage),
      examContribution: decimal(snapshot.examContribution),
      finalPercentage: decimal(snapshot.finalPercentage),
      grade: snapshot.grade,
      remark: snapshot.remark,
    });
  }

  const existingSubjectResultByStudentId = new Map(
    existingResults.map((result) => [result.studentId, result]),
  );
  const subjectResultUpdates: SubjectResultWriteRow[] = [];
  const subjectResultCreates: Prisma.SubjectResultCreateManyInput[] = [];

  for (const row of calculatedSubjectRows) {
    const existing = existingSubjectResultByStudentId.get(row.studentId);
    if (existing) {
      subjectResultUpdates.push({
        id: existing.id,
        gradingConfigurationId: configuration.id,
        assessmentPercentage: row.assessmentPercentage,
        assessmentContribution: row.assessmentContribution,
        examPercentage: row.examPercentage,
        examContribution: row.examContribution,
        finalPercentage: row.finalPercentage,
        grade: row.grade,
        remark: row.remark,
      });
    } else {
      subjectResultCreates.push({
        schoolId: scope.schoolId,
        studentId: row.studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        classSubjectId: classSubject.id,
        gradingConfigurationId: configuration.id,
        assessmentPercentage: row.assessmentPercentage,
        assessmentContribution: row.assessmentContribution,
        examPercentage: row.examPercentage,
        examContribution: row.examContribution,
        finalPercentage: row.finalPercentage,
        grade: row.grade,
        remark: row.remark,
        position: null,
        status: "DRAFT",
        isDeleted: false,
      });
    }
  }

  await updateSubjectResultRows(tx, scope.schoolId, subjectResultUpdates);
  for (let offset = 0; offset < subjectResultCreates.length; offset += 500) {
    const batch = subjectResultCreates.slice(offset, offset + 500);
    const created = await tx.subjectResult.createMany({ data: batch });
    if (created.count !== batch.length) {
      throw new ResultCalculationRepositoryError(
        "Not all subject results could be saved. No results were committed; retry the calculation.",
        409,
      );
    }
  }

  const calculatedCount = calculatedSubjectRows.length;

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
      studentId: { in: studentIds },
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

  const subjectRankingScope = configuration.subjectRankingScope ?? "CLASS";
  const enrollmentByStudentId = new Map(
    enrollments.map((enrollment) => [enrollment.student.id, enrollment]),
  );
  const rankingCohorts = new Map<string, Array<(typeof draftResults)[number]>>();

  // Subject rankings always preserve programme cohorts. SECTION adds the
  // student's selected-period section to that cohort key; CLASS compares
  // every section in the same programme for this class subject.
  for (const result of draftResults) {
    const enrollment = enrollmentByStudentId.get(result.studentId);
    if (!enrollment) {
      throw new ResultCalculationRepositoryError(
        "A calculated subject result has no matching academic-term enrollment. Refresh the enrollment records before ranking this subject.",
        409,
      );
    }
    const cohortKey = JSON.stringify([
      enrollment.programId ?? "__NO_PROGRAM__",
      subjectRankingScope === "SECTION"
        ? (enrollment.sectionId ?? "__NO_SECTION__")
        : null,
    ]);
    const bucket = rankingCohorts.get(cohortKey) ?? [];
    bucket.push(result);
    rankingCohorts.set(cohortKey, bucket);
  }

  const positionByResult = new Map<string, number>();
  for (const cohort of rankingCohorts.values()) {
    const ranked = rankCompetition(cohort.map((result) => ({
      id: result.id,
      score: Number(result.finalPercentage),
    })));
    for (const item of ranked) positionByResult.set(item.id, item.position);
  }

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
      const enrollment = enrollmentByStudentId.get(result.studentId)!;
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
        programId: enrollment.programId,
        sectionId: enrollment.sectionId,
      } satisfies CalculatedSubjectRow;
    })
    .sort((a, b) => {
      const programmeCompare = (a.programId ?? "").localeCompare(b.programId ?? "");
      if (programmeCompare !== 0) return programmeCompare;
      if (subjectRankingScope === "SECTION") {
        const sectionCompare = (a.sectionId ?? "").localeCompare(b.sectionId ?? "");
        if (sectionCompare !== 0) return sectionCompare;
      }
      return (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER);
    });

  return {
    academicSession: { id: context.academicSessionId, name: context.academicSessionName },
    term: { id: context.termId!, name: context.termName!, sequence: context.term!.sequence },
    class: classSubject.class,
    subject: classSubject.subject,
    gradingConfiguration: { id: configuration.id, name: configuration.name },
    // Kept for compatibility: this calculation is a subject ranking.
    rankingScope: "CLASS_SUBJECT",
    subjectRankingScope,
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
    { isolationLevel: "Serializable", timeout: 120_000 },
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

  // Subject results may legitimately have been finalized under different
  // grading-configuration versions. A published subject batch also retains the
  // configuration ID used when a legacy result was published, allowing a null
  // SubjectResult.gradingConfigurationId to be recovered only from one
  // unambiguous, exact batch-item relationship.
  const publishedSubjectBatchItems = subjectResults.length
    ? await tx.resultPublicationBatchItem.findMany({
        where: {
          schoolId: scope.schoolId,
          subjectResultId: { in: subjectResults.map((result) => result.id) },
          batch: {
            is: {
              schoolId: scope.schoolId,
              academicSessionId: context.academicSessionId,
              termId: context.termId!,
              classId: academicClass.id,
              scope: "SUBJECT",
              status: "PUBLISHED",
              isDeleted: false,
            },
          },
        },
        select: {
          subjectResultId: true,
          batch: { select: { gradingConfigurationId: true } },
        },
      })
    : [];
  const publishedBatchConfigurationIdsByResultId = new Map<string, Set<string>>();
  for (const item of publishedSubjectBatchItems) {
    if (!item.subjectResultId) continue;
    const ids = publishedBatchConfigurationIdsByResultId.get(item.subjectResultId) ?? new Set<string>();
    ids.add(item.batch.gradingConfigurationId);
    publishedBatchConfigurationIdsByResultId.set(item.subjectResultId, ids);
  }

  const subjectConfigurationIdByResultId = new Map<string, string>();
  for (const result of subjectResults) {
    const publishedConfigurationIds = publishedBatchConfigurationIdsByResultId.get(result.id) ?? new Set<string>();
    if (publishedConfigurationIds.size > 1) {
      throw new ResultCalculationRepositoryError(
        "A subject result is linked to published batch history from multiple grading configurations. Resolve that result's publication history before calculating the term summary.",
        409,
      );
    }
    if (
      result.gradingConfigurationId &&
      publishedConfigurationIds.size === 1 &&
      !publishedConfigurationIds.has(result.gradingConfigurationId)
    ) {
      throw new ResultCalculationRepositoryError(
        "A subject result's grading configuration conflicts with its published batch history. Resolve that result before calculating the term summary.",
        409,
      );
    }

    const resolvedId = result.gradingConfigurationId ??
      (result.status === "PUBLISHED" && publishedConfigurationIds.size === 1
        ? [...publishedConfigurationIds][0]
        : undefined);
    if (!resolvedId) {
      throw new ResultCalculationRepositoryError(
        "A subject result has no grading-configuration reference, and published history does not provide one unique reference. Its historical pass/fail rule cannot be verified, so the term result cannot be calculated safely.",
        409,
      );
    }
    subjectConfigurationIdByResultId.set(result.id, resolvedId);
  }

  const referencedSubjectConfigurationIds = [...new Set(
    subjectResults.map((result) => subjectConfigurationIdByResultId.get(result.id)!),
  )];
  const referencedSubjectConfigurations = referencedSubjectConfigurationIds.length
    ? await tx.gradingConfiguration.findMany({
        where: {
          id: { in: referencedSubjectConfigurationIds },
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          OR: [{ termId: context.termId }, { termId: null }],
          isDeleted: false,
        },
        include: calculationConfigurationInclude,
      })
    : [];

  const subjectConfigurationById = new Map<string, Configuration>([
    [configuration.id, configuration],
    ...referencedSubjectConfigurations.map((item) => [item.id, item] as const),
  ]);
  const subjectGradeBandsByConfigurationId = new Map<string, Array<{
    minimumScore: number;
    maximumScore: number;
    grade: string;
    remark: string;
    isPassing: boolean | null;
    sequence: number;
  }>>();

  for (const configurationId of referencedSubjectConfigurationIds) {
    const subjectConfiguration = subjectConfigurationById.get(configurationId);
    if (!subjectConfiguration) {
      throw new ResultCalculationRepositoryError(
        "A subject result refers to a missing, deleted or out-of-period grading configuration. Restore or formally map that historical configuration before calculating the term result.",
        409,
      );
    }
    if (subjectConfiguration.gradeBands.length === 0) {
      throw new ResultCalculationRepositoryError(
        `The historical grading configuration "${subjectConfiguration.name}" has no grade bands. Its subject results cannot be classified as pass or fail safely.`,
        409,
      );
    }
    if (subjectConfiguration.gradeBands.some((band) => band.isPassing === null)) {
      throw new ResultCalculationRepositoryError(
        `The historical grading configuration "${subjectConfiguration.name}" has grade bands without a pass/fail definition. Complete that historical grade scale before calculating term results.`,
        409,
      );
    }

    subjectGradeBandsByConfigurationId.set(
      configurationId,
      subjectConfiguration.gradeBands.map((band) => ({
        minimumScore: Number(band.minimumScore),
        maximumScore: Number(band.maximumScore),
        grade: band.grade,
        remark: band.remark,
        isPassing: band.isPassing,
        sequence: band.sequence,
      })),
    );
  }

  const pendingPublicationBatch = await tx.resultPublicationBatch.findFirst({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: academicClass.id,
      isDeleted: false,
      status: { in: ["SUBMITTED", "APPROVED"] },
    },
    select: { id: true, scope: true, status: true },
  });
  if (pendingPublicationBatch) {
    throw new ResultCalculationRepositoryError(
      `A ${pendingPublicationBatch.status.toLowerCase()} ${pendingPublicationBatch.scope.toLowerCase()} publication batch is still in progress. Complete or reject that workflow before calculating the term summary.`,
      409,
    );
  }

  const publishedTermBatch = await tx.resultPublicationBatch.findFirst({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: academicClass.id,
      scope: "TERM",
      status: "PUBLISHED",
      isDeleted: false,
    },
    select: { id: true },
  });
  if (publishedTermBatch) {
    throw new ResultCalculationRepositoryError(
      "A term-result publication batch has already been published for this class and term. Published term results cannot be recalculated; use the result-amendment workflow.",
      409,
    );
  }

  const existingTermResults = await tx.termResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      studentId: { in: studentIds },
    },
    select: {
      id: true,
      studentId: true,
      classId: true,
      status: true,
      gradingConfigurationId: true,
      isDeleted: true,
    },
  });
  if (existingTermResults.some((result) => !result.isDeleted && result.classId !== academicClass.id)) {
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
  // Existing DRAFT term summaries are replaceable calculations, not published
  // academic history. They are recalculated and re-linked to the currently active
  // aggregate grade scale below. PUBLISHED term results remain protected above.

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
  const calculatedTermRows: Array<{
    student: (typeof cohort)[number]["student"];
    sectionId: string;
    programId: string | null;
    summary: ReturnType<typeof calculateTermSummary>;
  }> = [];
  const rankingScope = configuration.rankingScope ?? "CLASS";
  const calculatedByRankingCohort = new Map<string, Array<{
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
      const subjectConfigurationId = subjectConfigurationIdByResultId.get(subjectResult.id);
      const subjectGradeBands = subjectConfigurationId
        ? subjectGradeBandsByConfigurationId.get(subjectConfigurationId)
        : undefined;
      if (!subjectConfigurationId || !subjectGradeBands) {
        throw new ResultCalculationRepositoryError(
          "A subject result's historical grading configuration could not be resolved. The term summary cannot safely classify this subject.",
          409,
        );
      }
      const band = findGradeBand(Number(subjectResult.finalPercentage), subjectGradeBands);
      if (band.isPassing === null) {
        throw new ResultCalculationRepositoryError(
          `The historical grade band ${band.grade} has no pass/fail definition. Complete its original grading configuration before calculating term results.`,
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
    calculatedTermRows.push({
      student: enrollment.student,
      sectionId: enrollment.sectionId,
      programId: enrollment.programId,
      summary,
    });
  }

  const existingTermResultByStudentId = new Map(
    existingTermResults.map((result) => [result.studentId, result]),
  );
  const termResultUpdates: TermResultWriteRow[] = [];
  const termResultCreates: Prisma.TermResultCreateManyInput[] = [];

  for (const row of calculatedTermRows) {
    const existing = existingTermResultByStudentId.get(row.student.id);
    if (existing) {
      termResultUpdates.push({
        id: existing.id,
        classId: academicClass.id,
        sectionId: row.sectionId,
        programId: row.programId,
        gradingConfigurationId: configuration.id,
        totalScore: decimal(row.summary.totalScore),
        averageScore: decimal(row.summary.averageScore),
        totalSubjects: row.summary.totalSubjects,
        passedSubjects: row.summary.passedSubjects,
        failedSubjects: row.summary.failedSubjects,
        grade: row.summary.grade,
        remark: row.summary.remark,
      });
    } else {
      termResultCreates.push({
        schoolId: scope.schoolId,
        studentId: row.student.id,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        classId: academicClass.id,
        sectionId: row.sectionId,
        programId: row.programId,
        gradingConfigurationId: configuration.id,
        totalScore: decimal(row.summary.totalScore),
        averageScore: decimal(row.summary.averageScore),
        totalSubjects: row.summary.totalSubjects,
        passedSubjects: row.summary.passedSubjects,
        failedSubjects: row.summary.failedSubjects,
        grade: row.summary.grade,
        remark: row.summary.remark,
        position: null,
        status: "DRAFT",
        isDeleted: false,
      });
    }
  }

  await updateTermResultRows(tx, scope.schoolId, termResultUpdates);
  for (let offset = 0; offset < termResultCreates.length; offset += 500) {
    const batch = termResultCreates.slice(offset, offset + 500);
    const created = await tx.termResult.createMany({ data: batch });
    if (created.count !== batch.length) {
      throw new ResultCalculationRepositoryError(
        "Not all term results could be saved. No results were committed; retry the calculation.",
        409,
      );
    }
  }

  const calculatedStudentIds = calculatedTermRows.map((row) => row.student.id);
  const persistedTermResults = calculatedStudentIds.length > 0
    ? await tx.termResult.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classId: academicClass.id,
          studentId: { in: calculatedStudentIds },
          status: "DRAFT",
          isDeleted: false,
        },
        select: { id: true, studentId: true },
      })
    : [];
  const termResultIdByStudentId = new Map(
    persistedTermResults.map((result) => [result.studentId, result.id]),
  );
  if (termResultIdByStudentId.size !== calculatedTermRows.length) {
    throw new ResultCalculationRepositoryError(
      "The saved term-result records could not be verified after batch persistence. No results were committed; retry the calculation.",
      409,
    );
  }

  // CLASS ranks across every section in the class, but never mixes programme cohorts.
  // SECTION adds the selected section to the cohort key while preserving programme separation.
  for (const row of calculatedTermRows) {
    const totalResultId = termResultIdByStudentId.get(row.student.id)!;
    const groupKey = JSON.stringify([
      row.programId ?? "__NO_PROGRAM__",
      rankingScope === "SECTION" ? (row.sectionId ?? "__NO_SECTION__") : null,
    ]);
    const bucket = calculatedByRankingCohort.get(groupKey) ?? [];
    bucket.push({
      student: row.student,
      programId: row.programId,
      sectionId: row.sectionId,
      totalResultId,
      totalScore: row.summary.totalScore,
      averageScore: row.summary.averageScore,
      totalSubjects: row.summary.totalSubjects,
      passedSubjects: row.summary.passedSubjects,
      failedSubjects: row.summary.failedSubjects,
      grade: row.summary.grade,
      remark: row.summary.remark,
    });
    calculatedByRankingCohort.set(groupKey, bucket);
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
  for (const group of calculatedByRankingCohort.values()) {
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
    if (rankingScope === "SECTION") {
      const sectionCompare = (a.sectionId ?? "").localeCompare(b.sectionId ?? "");
      if (sectionCompare !== 0) return sectionCompare;
    }
    return (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER);
  });

  return {
    academicSession: { id: context.academicSessionId, name: context.academicSessionName },
    term: { id: context.termId!, name: context.termName!, sequence: context.term!.sequence },
    class: academicClass,
    gradingConfiguration: { id: configuration.id, name: configuration.name },
    rankingScope,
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
    { isolationLevel: "Serializable", timeout: 120_000 },
  );
}
/* ============================================================
   GRADING CONFIGURATION MIGRATION

   Migrates existing draft score snapshots from prior grading components
   to the currently active configuration. The operation is class + term
   scoped, previewable, transactional and rejects incompatible mappings.
============================================================ */

export interface GradingConfigurationMigrationPreview {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  activeGradingConfiguration: {
    id: string;
    name: string;
    entryMode: Configuration["entryMode"];
    termId: string | null;
  };
  needsMigration: boolean;
  canMigrate: boolean;
  summary: {
    classSubjects: number;
    affectedSubjects: number;
    subjectResultsToRecalculate: number;
    componentScoresToMigrate: number;
    assessmentSourcesToRemap: number;
    examSourcesToRemap: number;
    draftTermResultsToRefresh: number;
    previousConfigurations: number;
  };
  subjects: Array<{
    classSubjectId: string;
    subjectName: string;
    needsMigration: boolean;
    previousConfigurations: Array<{ id: string; name: string }>;
    affectedResultCount: number;
    componentScoresToMigrate: number;
    assessmentSourcesToRemap: number;
    examSourcesToRemap: number;
    componentMappings: Array<{
      fromComponentId: string;
      fromName: string;
      toComponentId: string;
      toName: string;
      type: "ASSESSMENT" | "EXAM";
      sequence: number;
      maximumMarks: number;
      previousWeight: number;
      activeWeight: number;
    }>;
    blockers: string[];
    warnings: string[];
  }>;
  blockers: string[];
  warnings: string[];
}

export interface GradingConfigurationMigrationResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  activeGradingConfiguration: { id: string; name: string };
  migratedComponentScores: number;
  remappedAssessmentSources: number;
  remappedExamSources: number;
  recalculatedSubjects: Array<{
    classSubjectId: string;
    subjectName: string;
    calculatedCount: number;
    incompleteCount: number;
  }>;
  refreshedDraftTermResults: number;
  incompleteStudents: Array<{
    classSubjectId: string;
    subjectName: string;
    studentId: string;
    admissionNumber: string;
    studentName: string;
    missingComponents: string[];
  }>;
}

type MigrationComponent = {
  id: string;
  configurationId: string;
  name: string;
  type: Configuration["components"][number]["type"];
  sequence: number;
  maximumMarks: Prisma.Decimal;
  weight: Prisma.Decimal;
  isDeleted: boolean;
};

type MigrationConfiguration = {
  id: string;
  name: string;
  schoolId: string;
  academicSessionId: string;
  termId: string | null;
  components: MigrationComponent[];
};

type MigrationClassSubject = {
  id: string;
  programId: string | null;
  subject: { name: string; code: string | null };
};

type MigrationSubjectResult = {
  id: string;
  studentId: string;
  classSubjectId: string;
  status: "DRAFT" | "PUBLISHED";
  gradingConfigurationId: string | null;
};

type MigrationScore = {
  id: string;
  studentId: string;
  classSubjectId: string;
  gradingComponentId: string;
  score: Prisma.Decimal;
  maximumMarks: Prisma.Decimal;
  weight: Prisma.Decimal;
  source: "MANUAL" | "AUTOMATIC";
  gradingComponent: {
    id: string;
    configurationId: string;
    name: string;
    type: Configuration["components"][number]["type"];
    sequence: number;
    maximumMarks: Prisma.Decimal;
    weight: Prisma.Decimal;
    isDeleted: boolean;
  };
};

type MigrationAssessmentSource = {
  id: string;
  classSubjectId: string;
  termId: string | null;
  gradingComponentId: string | null;
  gradingComponent: {
    id: string;
    configurationId: string;
    type: Configuration["components"][number]["type"];
    sequence: number;
  } | null;
};

type MigrationExamSource = {
  id: string;
  classSubjectId: string;
  gradingComponentId: string | null;
  gradingComponent: {
    id: string;
    configurationId: string;
    type: Configuration["components"][number]["type"];
    sequence: number;
  } | null;
};

type MigrationComponentPair = {
  from: MigrationComponent;
  to: Configuration["components"][number];
};

type MigrationSubjectPlan = {
  classSubject: MigrationClassSubject;
  previousConfigurations: MigrationConfiguration[];
  componentPairs: MigrationComponentPair[];
  scores: MigrationScore[];
  subjectResults: MigrationSubjectResult[];
  assessmentSources: MigrationAssessmentSource[];
  examSources: MigrationExamSource[];
  needsMigration: boolean;
  blockers: string[];
  warnings: string[];
};

type ClassMigrationPlan = {
  preview: GradingConfigurationMigrationPreview;
  activeConfiguration: Configuration;
  classSubjects: MigrationSubjectPlan[];
  draftTermResultIdsToRefresh: string[];
};

const migrationConfigurationInclude = {
  components: {
    orderBy: [{ sequence: "asc" as const }, { createdAt: "asc" as const }],
  },
} satisfies Prisma.GradingConfigurationInclude;

function migrationExpectedSource(
  entryMode: Configuration["entryMode"],
  componentType: Configuration["components"][number]["type"],
): "MANUAL" | "AUTOMATIC" {
  if (entryMode === "MANUAL") return "MANUAL";
  if (entryMode === "HYBRID" && componentType === "ASSESSMENT") return "MANUAL";
  return "AUTOMATIC";
}

async function buildClassMigrationPlan(
  tx: Tx,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  classId: string,
): Promise<ClassMigrationPlan> {
  const academicClass = await tx.academicClass.findFirst({
    where: {
      id: classId,
      schoolId: scope.schoolId,
      isDeleted: false,
      isActive: true,
    },
    select: { id: true, name: true },
  });

  if (!academicClass) {
    throw new ResultCalculationRepositoryError(
      "The selected class is not active or does not belong to this school.",
      404,
    );
  }

  const activeConfiguration = await getActiveConfiguration(tx, scope.schoolId, context);
  if (
    activeConfiguration.components.length !== 3 ||
    activeConfiguration.components.filter((component) => component.type === "ASSESSMENT").length !== 2 ||
    activeConfiguration.components.filter((component) => component.type === "EXAM").length !== 1
  ) {
    throw new ResultCalculationRepositoryError(
      "The active grading configuration must contain exactly two assessment components and one examination component.",
      409,
    );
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
      subject: { select: { name: true, code: true } },
    },
    orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
  });

  if (classSubjects.length === 0) {
    throw new ResultCalculationRepositoryError(
      "No active subjects are assigned to the selected class.",
      409,
    );
  }

  const classSubjectIds = classSubjects.map((item) => item.id);
  // Scope transfer-history checks to the selected class's current academic cohort.
  // Other classes in the same term must not block this class's migration.
  const enrolledRows = await tx.enrollment.findMany({
    where: {
      classId: academicClass.id,
      academicSessionId: context.academicSessionId,
      isDeleted: false,
      OR: [{ termId: context.termId }, { termId: null }],
      student: { schoolId: scope.schoolId, isDeleted: false },
    },
    select: { studentId: true },
  });
  const cohortStudentIds = [...new Set(enrolledRows.map((row) => row.studentId))];

  const [subjectResults, scoreRows, assessmentRows, examRows, termResults, publicationBatches] =
    await Promise.all([
      tx.subjectResult.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classSubjectId: { in: classSubjectIds },
          isDeleted: false,
        },
        select: {
          id: true,
          studentId: true,
          classSubjectId: true,
          status: true,
          gradingConfigurationId: true,
        },
      }),
      tx.subjectComponentScore.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classSubjectId: { in: classSubjectIds },
          isDeleted: false,
        },
        select: {
          id: true,
          studentId: true,
          classSubjectId: true,
          gradingComponentId: true,
          score: true,
          maximumMarks: true,
          weight: true,
          source: true,
          gradingComponent: {
            select: {
              id: true,
              configurationId: true,
              name: true,
              type: true,
              sequence: true,
              maximumMarks: true,
              weight: true,
              isDeleted: true,
            },
          },
        },
      }),
      tx.assessment.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          classSubjectId: { in: classSubjectIds },
          gradingComponentId: { not: null },
          isDeleted: false,
          OR: [{ termId: context.termId }, { termId: null }],
        },
        select: {
          id: true,
          classSubjectId: true,
          termId: true,
          gradingComponentId: true,
          gradingComponent: {
            select: {
              id: true,
              configurationId: true,
              type: true,
              sequence: true,
            },
          },
        },
      }),
      tx.examSubject.findMany({
        where: {
          classSubjectId: { in: classSubjectIds },
          gradingComponentId: { not: null },
          isDeleted: false,
          exam: {
            is: {
              schoolId: scope.schoolId,
              academicSessionId: context.academicSessionId,
              termId: context.termId,
              isDeleted: false,
              sectionId: null,
              OR: [{ classId: academicClass.id }, { classId: null }],
            },
          },
        },
        select: {
          id: true,
          classSubjectId: true,
          gradingComponentId: true,
          gradingComponent: {
            select: {
              id: true,
              configurationId: true,
              type: true,
              sequence: true,
            },
          },
        },
      }),
      tx.termResult.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          studentId: { in: cohortStudentIds },
          isDeleted: false,
        },
        select: {
          id: true,
          classId: true,
          status: true,
          gradingConfigurationId: true,
        },
      }),
      tx.resultPublicationBatch.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classId: academicClass.id,
          isDeleted: false,
          status: { in: ["SUBMITTED", "APPROVED", "PUBLISHED"] },
        },
        select: { id: true, scope: true, status: true },
        orderBy: [{ createdAt: "desc" }],
      }),
    ]);

  const classBlockers: string[] = [];
  const classWarnings: string[] = [];
  if (cohortStudentIds.length === 0) {
    classBlockers.push(
      "No student enrollments were found for this class, academic session and term. Resolve the class cohort before migrating grading records.",
    );
  }
  const activeTermResults = termResults.filter((result) => result.classId === academicClass.id);
  const otherClassTermResult = termResults.find((result) => result.classId !== academicClass.id);

  if (otherClassTermResult) {
    classBlockers.push(
      "At least one student already has a term result for this academic period in a different class. Resolve the student's class-transfer history before migrating this class.",
    );
  }

  if (activeTermResults.some((result) => result.status === "PUBLISHED")) {
    classBlockers.push(
      "This class already has published term results. Published results are immutable and cannot be migrated by this operation.",
    );
  }

  const pendingPublicationBatch = publicationBatches.find(
    (batch) => batch.status === "SUBMITTED" || batch.status === "APPROVED",
  );
  const publishedPublicationBatch = publicationBatches.find(
    (batch) => batch.status === "PUBLISHED",
  );
  if (pendingPublicationBatch) {
    classBlockers.push(
      `A ${pendingPublicationBatch.status.toLowerCase()} ${pendingPublicationBatch.scope.toLowerCase()} result-publication batch exists for this class and term. Complete or reject that in-progress workflow before migrating draft scores.`,
    );
  } else if (publishedPublicationBatch) {
    classBlockers.push(
      `A published ${publishedPublicationBatch.scope.toLowerCase()} result-publication batch exists for this class and term. Its published records are immutable and must not be migrated. Use the published result history for term calculation; use the result-amendment workflow for corrections.`,
    );
  }

  const previousConfigurationIds = new Set<string>();
  for (const result of subjectResults) {
    if (result.gradingConfigurationId && result.gradingConfigurationId !== activeConfiguration.id) {
      previousConfigurationIds.add(result.gradingConfigurationId);
    }
  }
  for (const score of scoreRows) {
    if (score.gradingComponent.configurationId !== activeConfiguration.id) {
      previousConfigurationIds.add(score.gradingComponent.configurationId);
    }
  }
  for (const source of assessmentRows) {
    const isTermScopedForTarget = activeConfiguration.termId === null || source.termId === context.termId;
    if (
      source.gradingComponent &&
      source.gradingComponent.configurationId !== activeConfiguration.id &&
      isTermScopedForTarget &&
      migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
    ) {
      previousConfigurationIds.add(source.gradingComponent.configurationId);
    }
  }
  for (const source of examRows) {
    if (
      source.gradingComponent &&
      source.gradingComponent.configurationId !== activeConfiguration.id &&
      migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
    ) {
      previousConfigurationIds.add(source.gradingComponent.configurationId);
    }
  }

  const historicalConfigurations = previousConfigurationIds.size
    ? await tx.gradingConfiguration.findMany({
        where: {
          id: { in: [...previousConfigurationIds] },
          schoolId: scope.schoolId,
        },
        include: migrationConfigurationInclude,
      })
    : [];
  const historicalConfigurationById = new Map(
    historicalConfigurations.map((configuration) => [configuration.id, configuration] as const),
  );
  const componentPairByOldId = new Map<string, MigrationComponentPair>();
  const historicalConfigurationIssues = new Map<string, string[]>();

  for (const configurationId of previousConfigurationIds) {
    const previous = historicalConfigurationById.get(configurationId);
    if (!previous) {
      historicalConfigurationIssues.set(configurationId, [
        `Previous grading configuration ${configurationId} could not be found.`,
      ]);
      continue;
    }
    if (previous.academicSessionId !== context.academicSessionId) {
      historicalConfigurationIssues.set(configurationId, [
        `Previous configuration "${previous.name}" belongs to a different academic session.`,
      ]);
      continue;
    }
    if (previous.termId && previous.termId !== context.termId) {
      historicalConfigurationIssues.set(configurationId, [
        `Previous configuration "${previous.name}" belongs to a different academic term.`,
      ]);
      continue;
    }

    const configurationIssues: string[] = [];
    for (const previousComponent of previous.components) {
      const hasSavedScores = scoreRows.some(
        (score) => score.gradingComponentId === previousComponent.id,
      );
      const componentRequiresAutomaticSource =
        migrationExpectedSource(activeConfiguration.entryMode, previousComponent.type) === "AUTOMATIC";
      const hasAutomaticAssessmentSource = componentRequiresAutomaticSource && assessmentRows.some(
        (source) => source.gradingComponentId === previousComponent.id,
      );
      const hasAutomaticExamSource = componentRequiresAutomaticSource && examRows.some(
        (source) => source.gradingComponentId === previousComponent.id,
      );
      if (!hasSavedScores && !hasAutomaticAssessmentSource && !hasAutomaticExamSource) {
        continue;
      }

      const matches = activeConfiguration.components.filter(
        (component) =>
          component.sequence === previousComponent.sequence &&
          component.type === previousComponent.type,
      );
      if (matches.length !== 1) {
        configurationIssues.push(
          `Component "${previousComponent.name}" in "${previous.name}" does not have one unambiguous match in the active configuration (matching uses component type and sequence).`,
        );
        continue;
      }

      const target = matches[0]!;
      // Directly saved score snapshots can be carried only when their maximum-
      // mark scale is identical. Source records without saved scores can still
      // be re-synchronized into a new maximum through the automatic collector.
      if (
        hasSavedScores &&
        Math.round(Number(previousComponent.maximumMarks) * 100) !==
        Math.round(Number(target.maximumMarks) * 100)
      ) {
        configurationIssues.push(
          `Component "${previousComponent.name}" cannot be migrated to "${target.name}" because its maximum marks changed from ${Number(previousComponent.maximumMarks)} to ${Number(target.maximumMarks)}. Re-enter or explicitly convert those saved scores instead.`,
        );
        continue;
      }

      componentPairByOldId.set(previousComponent.id, {
        from: previousComponent,
        to: target,
      });
    }

    if (configurationIssues.length) {
      historicalConfigurationIssues.set(configurationId, configurationIssues);
    }
  }

  const scoreRowsBySubject = new Map<string, MigrationScore[]>();
  for (const score of scoreRows as MigrationScore[]) {
    const bucket = scoreRowsBySubject.get(score.classSubjectId) ?? [];
    bucket.push(score);
    scoreRowsBySubject.set(score.classSubjectId, bucket);
  }

  const resultsBySubject = new Map<string, MigrationSubjectResult[]>();
  for (const result of subjectResults as MigrationSubjectResult[]) {
    const bucket = resultsBySubject.get(result.classSubjectId) ?? [];
    bucket.push(result);
    resultsBySubject.set(result.classSubjectId, bucket);
  }

  const assessmentsBySubject = new Map<string, MigrationAssessmentSource[]>();
  for (const source of assessmentRows as MigrationAssessmentSource[]) {
    const bucket = assessmentsBySubject.get(source.classSubjectId) ?? [];
    bucket.push(source);
    assessmentsBySubject.set(source.classSubjectId, bucket);
  }

  const examsBySubject = new Map<string, MigrationExamSource[]>();
  for (const source of examRows as MigrationExamSource[]) {
    const bucket = examsBySubject.get(source.classSubjectId) ?? [];
    bucket.push(source);
    examsBySubject.set(source.classSubjectId, bucket);
  }

  const subjectPlans: MigrationSubjectPlan[] = [];
  const activeComponentById = new Map(
    activeConfiguration.components.map((component) => [component.id, component] as const),
  );

  for (const classSubject of classSubjects as MigrationClassSubject[]) {
    const scores = scoreRowsBySubject.get(classSubject.id) ?? [];
    const results = resultsBySubject.get(classSubject.id) ?? [];
    const assessmentSources = assessmentsBySubject.get(classSubject.id) ?? [];
    const examSources = examsBySubject.get(classSubject.id) ?? [];
    const previousIds = new Set<string>();
    const blockers: string[] = [];
    const warnings: string[] = [];
    const componentPairs: MigrationComponentPair[] = [];

    for (const result of results) {
      if (result.gradingConfigurationId && result.gradingConfigurationId !== activeConfiguration.id) {
        previousIds.add(result.gradingConfigurationId);
      }
    }
    for (const score of scores) {
      if (score.gradingComponent.configurationId !== activeConfiguration.id) {
        previousIds.add(score.gradingComponent.configurationId);
      }
    }
    for (const source of assessmentSources) {
      const isTermScopedForTarget = activeConfiguration.termId === null || source.termId === context.termId;
      if (
        source.gradingComponent &&
        source.gradingComponent.configurationId !== activeConfiguration.id &&
        isTermScopedForTarget &&
        migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
      ) {
        previousIds.add(source.gradingComponent.configurationId);
      }
    }
    for (const source of examSources) {
      if (
        source.gradingComponent &&
        source.gradingComponent.configurationId !== activeConfiguration.id &&
        migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC"
      ) {
        previousIds.add(source.gradingComponent.configurationId);
      }
    }

    for (const configurationId of previousIds) {
      const issue = historicalConfigurationIssues.get(configurationId);
      if (issue) blockers.push(...issue);
      const historical = historicalConfigurationById.get(configurationId);
      if (!historical) continue;
      for (const component of historical.components) {
        const pair = componentPairByOldId.get(component.id);
        if (pair && !componentPairs.some((item) => item.from.id === pair.from.id)) {
          componentPairs.push(pair);
        }
      }
    }

    const needsMigration =
      results.some((result) => result.gradingConfigurationId !== activeConfiguration.id) ||
      scores.some((score) => score.gradingComponent.configurationId !== activeConfiguration.id) ||
      assessmentSources.some((source) => {
        if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
        const termScopedForTarget = activeConfiguration.termId === null || source.termId === context.termId;
        return termScopedForTarget &&
          migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC";
      }) ||
      examSources.some((source) => {
        if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
        return migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC";
      });

    if (needsMigration && results.some((result) => result.status === "PUBLISHED")) {
      blockers.push(
        `Published subject results exist for ${classSubject.subject.name}. Published subject results cannot be migrated or recalculated.`,
      );
    }

    // If no SubjectResult row exists, multiple historical configurations on one
    // student's score snapshots leave no reliable source-of-truth for choosing
    // which policy produced the set. Do not guess even when individual component
    // IDs happen to map to different target components.
    const historicalScoreConfigsByStudent = new Map<string, Set<string>>();
    for (const score of scores) {
      if (score.gradingComponent.configurationId === activeConfiguration.id) continue;
      const configIds = historicalScoreConfigsByStudent.get(score.studentId) ?? new Set<string>();
      configIds.add(score.gradingComponent.configurationId);
      historicalScoreConfigsByStudent.set(score.studentId, configIds);
    }
    const resultStudentIds = new Set(results.map((result) => result.studentId));
    for (const [studentId, configIds] of historicalScoreConfigsByStudent) {
      if (configIds.size > 1 && !resultStudentIds.has(studentId)) {
        blockers.push(
          `A student in ${classSubject.subject.name} has score snapshots from more than one previous grading configuration but no subject result identifies which configuration was used. Resolve that student's score history before migrating.`,
        );
      }
    }

    const scoreCountByStudentTarget = new Map<string, number>();

    for (const score of scores) {
      let target: Configuration["components"][number] | undefined;
      if (score.gradingComponent.configurationId === activeConfiguration.id) {
        target = activeComponentById.get(score.gradingComponentId);
      } else {
        target = componentPairByOldId.get(score.gradingComponentId)?.to;
      }

      if (!target) {
        blockers.push(
          `A saved score for ${classSubject.subject.name} references a component that cannot be mapped to the active grading configuration.`,
        );
        continue;
      }

      const expected = migrationExpectedSource(activeConfiguration.entryMode, target.type);
      if (score.source !== expected) {
        blockers.push(
          `A saved ${score.source.toLowerCase()} score for ${target.name} in ${classSubject.subject.name} is incompatible with the active ${activeConfiguration.entryMode} entry mode, which requires ${expected.toLowerCase()} scores.`,
        );
      }

      const sourceMaximum = Number(score.gradingComponent.maximumMarks);
      const snapshotMaximum = Number(score.maximumMarks);
      const targetMaximum = Number(target.maximumMarks);
      if (
        Math.round(sourceMaximum * 100) !== Math.round(snapshotMaximum * 100) ||
        Math.round(snapshotMaximum * 100) !== Math.round(targetMaximum * 100)
      ) {
        blockers.push(
          `The saved score snapshot for ${target.name} in ${classSubject.subject.name} has a different maximum-mark scale. It cannot be migrated without an explicit score conversion.`,
        );
      }

      if (
        score.gradingComponent.configurationId === activeConfiguration.id &&
        Math.round(Number(score.weight) * 100) !== Math.round(Number(target.weight) * 100)
      ) {
        blockers.push(
          `A score already linked to the active ${target.name} component has an outdated weight snapshot. Review that score before migration.`,
        );
      }

      if (score.gradingComponent.configurationId !== activeConfiguration.id) {
        const previous = historicalConfigurationById.get(score.gradingComponent.configurationId);
        const previousComponent = previous?.components.find((item) => item.id === score.gradingComponentId);
        if (
          previousComponent &&
          Math.round(Number(score.weight) * 100) !== Math.round(Number(previousComponent.weight) * 100)
        ) {
          blockers.push(
            `A saved ${target.name} score in ${classSubject.subject.name} does not match the weight stored in its original grading configuration.`,
          );
        }
      }

      const scoreValue = Number(score.score);
      if (!Number.isFinite(scoreValue) || scoreValue < 0 || scoreValue > targetMaximum) {
        blockers.push(
          `A saved score for ${target.name} in ${classSubject.subject.name} is outside the active component's permitted range.`,
        );
      }

      const key = `${score.studentId}:${target.id}`;
      scoreCountByStudentTarget.set(key, (scoreCountByStudentTarget.get(key) ?? 0) + 1);
    }

    if ([...scoreCountByStudentTarget.values()].some((count) => count > 1)) {
      blockers.push(
        `Some students in ${classSubject.subject.name} have duplicate scores that would map to the same active component. Resolve the duplicates before migrating.`,
      );
    }

    for (const result of results) {
      if (result.status === "PUBLISHED") continue;
      const studentScores = scores.filter((score) => score.studentId === result.studentId);
      if (studentScores.length === 0) {
        blockers.push(
          `A draft subject result for ${classSubject.subject.name} has no saved component-score snapshots. The original marks cannot be reconstructed safely; recover or re-enter those scores first.`,
        );
        continue;
      }

      const scoreConfigurationIds = [...new Set(
        studentScores.map((score) => score.gradingComponent.configurationId),
      )];
      if (!result.gradingConfigurationId && scoreConfigurationIds.length !== 1) {
        blockers.push(
          `A draft subject result for ${classSubject.subject.name} has no grading-configuration reference and its saved component scores do not identify one original configuration.`,
        );
        continue;
      }

      const declaredConfigurationId = result.gradingConfigurationId ?? scoreConfigurationIds[0];
      const unrelatedConfigurationIds = scoreConfigurationIds.filter(
        (id) => id !== activeConfiguration.id && id !== declaredConfigurationId,
      );
      if (unrelatedConfigurationIds.length > 0) {
        blockers.push(
          `A draft subject result for ${classSubject.subject.name} contains component scores from more than one historical grading configuration.`,
        );
      }

      if (
        declaredConfigurationId &&
        declaredConfigurationId !== activeConfiguration.id &&
        !historicalConfigurationById.has(declaredConfigurationId)
      ) {
        blockers.push(
          `A draft subject result for ${classSubject.subject.name} references a previous grading configuration that cannot be found.`,
        );
      }
    }

    const assessmentSourcesToRemap = assessmentSources.filter((source) => {
      if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
      const pair = componentPairByOldId.get(source.gradingComponent.id);
      if (!pair || migrationExpectedSource(activeConfiguration.entryMode, pair.to.type) !== "AUTOMATIC") return false;
      // A term-null assessment is shared across terms. Do not change its
      // component relationship to a term-specific configuration.
      return activeConfiguration.termId === null || source.termId === context.termId;
    });

    const sharedAssessmentSources = assessmentSources.filter((source) => {
      if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
      const matchingTargets = activeConfiguration.components.filter(
        (component) =>
          component.sequence === source.gradingComponent!.sequence &&
          component.type === source.gradingComponent!.type,
      );
      return Boolean(
        matchingTargets.length === 1 &&
        migrationExpectedSource(activeConfiguration.entryMode, source.gradingComponent.type) === "AUTOMATIC" &&
        activeConfiguration.termId !== null &&
        source.termId === null,
      );
    });
    if (sharedAssessmentSources.length) {
      warnings.push(
        `${sharedAssessmentSources.length} shared assessment source(s) for ${classSubject.subject.name} were left linked to the previous component because they are reused across terms. Existing saved scores can be migrated, but these shared sources should not be re-synchronized into a term-specific configuration without a term-scoped source mapping.`,
      );
    }

    const examSourcesToRemap = examSources.filter((source) => {
      if (!source.gradingComponent || source.gradingComponent.configurationId === activeConfiguration.id) return false;
      const pair = componentPairByOldId.get(source.gradingComponent.id);
      return Boolean(
        pair &&
        migrationExpectedSource(activeConfiguration.entryMode, pair.to.type) === "AUTOMATIC",
      );
    });

    subjectPlans.push({
      classSubject,
      previousConfigurations: [...previousIds]
        .map((id) => historicalConfigurationById.get(id))
        .filter((value) => value !== undefined) as MigrationConfiguration[],
      componentPairs,
      scores,
      subjectResults: results,
      assessmentSources: assessmentSourcesToRemap,
      examSources: examSourcesToRemap,
      needsMigration,
      blockers: [...new Set(blockers)],
      warnings: [...new Set(warnings)],
    });
  }

  const mismatchedTermResults = activeTermResults.filter(
    (result) => result.gradingConfigurationId !== activeConfiguration.id,
  );
  const needsMigration =
    subjectPlans.some((subject) => subject.needsMigration) ||
    mismatchedTermResults.length > 0;

  const blockers = [
    ...classBlockers,
    ...subjectPlans.flatMap((subject) =>
      subject.blockers.map((message) => `${subject.classSubject.subject.name}: ${message}`),
    ),
  ];
  const warnings = [
    ...classWarnings,
    ...subjectPlans.flatMap((subject) => subject.warnings),
  ];

  const activeSubjectPlans = subjectPlans.filter((subject) => subject.needsMigration);
  const componentScoresToMigrate = activeSubjectPlans.reduce(
    (sum, subject) => sum + subject.scores.filter(
      (score) => score.gradingComponent.configurationId !== activeConfiguration.id,
    ).length,
    0,
  );
  const assessmentSourcesToRemap = activeSubjectPlans.reduce(
    (sum, subject) => sum + subject.assessmentSources.length,
    0,
  );
  const examSourcesToRemap = activeSubjectPlans.reduce(
    (sum, subject) => sum + subject.examSources.length,
    0,
  );
  const subjectResultsToRecalculate = activeSubjectPlans.reduce(
    (sum, subject) => sum + subject.subjectResults.length,
    0,
  );
  const previewSubjects = subjectPlans.map((subject) => {
    const mappings = subject.componentPairs.map((pair) => ({
      fromComponentId: pair.from.id,
      fromName: pair.from.name,
      toComponentId: pair.to.id,
      toName: pair.to.name,
      type: pair.to.type,
      sequence: pair.to.sequence,
      maximumMarks: Number(pair.to.maximumMarks),
      previousWeight: Number(pair.from.weight),
      activeWeight: Number(pair.to.weight),
    }));
    return {
      classSubjectId: subject.classSubject.id,
      subjectName: subject.classSubject.subject.name,
      needsMigration: subject.needsMigration,
      previousConfigurations: subject.previousConfigurations.map((configuration) => ({
        id: configuration.id,
        name: configuration.name,
      })),
      affectedResultCount: subject.subjectResults.filter(
        (result) => result.gradingConfigurationId !== activeConfiguration.id,
      ).length,
      componentScoresToMigrate: subject.scores.filter(
        (score) => score.gradingComponent.configurationId !== activeConfiguration.id,
      ).length,
      assessmentSourcesToRemap: subject.assessmentSources.length,
      examSourcesToRemap: subject.examSources.length,
      componentMappings: mappings,
      blockers: subject.blockers,
      warnings: subject.warnings,
    };
  });

  const preview: GradingConfigurationMigrationPreview = {
    academicSession: {
      id: context.academicSessionId,
      name: context.academicSessionName,
    },
    term: {
      id: context.termId!,
      name: context.termName!,
      sequence: context.term!.sequence,
    },
    class: academicClass,
    activeGradingConfiguration: {
      id: activeConfiguration.id,
      name: activeConfiguration.name,
      entryMode: activeConfiguration.entryMode,
      termId: activeConfiguration.termId,
    },
    needsMigration,
    canMigrate: needsMigration && blockers.length === 0,
    summary: {
      classSubjects: classSubjects.length,
      affectedSubjects: activeSubjectPlans.length,
      subjectResultsToRecalculate,
      componentScoresToMigrate,
      assessmentSourcesToRemap,
      examSourcesToRemap,
      draftTermResultsToRefresh: needsMigration
        ? activeTermResults.filter((result) => result.status === "DRAFT").length
        : 0,
      previousConfigurations: previousConfigurationIds.size,
    },
    subjects: previewSubjects,
    blockers: [...new Set(blockers)],
    warnings: [...new Set(warnings)],
  };

  return {
    preview,
    activeConfiguration,
    classSubjects: subjectPlans,
    // Any draft term summary may be stale after subject results are recalculated,
    // even when its configuration ID already equals the new active configuration.
    draftTermResultIdsToRefresh: needsMigration
      ? activeTermResults.filter((result) => result.status === "DRAFT").map((result) => result.id)
      : [],
  };
}

export async function previewClassGradingConfigurationMigrationRepository(
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  input: CalculateTermResultsInput,
): Promise<GradingConfigurationMigrationPreview> {
  return prisma.$transaction(
    async (tx) => {
      const plan = await buildClassMigrationPlan(tx, scope, context, input.classId);
      return plan.preview;
    },
    { isolationLevel: "RepeatableRead", timeout: 60_000 },
  );
}

export async function migrateClassGradingConfigurationRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  input: CalculateTermResultsInput,
): Promise<GradingConfigurationMigrationResult> {
  return prisma.$transaction(
    async (tx) => {
      await lockAcademicPeriod(tx, scope.schoolId, context);
      const plan = await buildClassMigrationPlan(tx, scope, context, input.classId);

      if (!plan.preview.needsMigration) {
        throw new ResultCalculationRepositoryError(
          "No previous grading-configuration references were found for this class and term. No migration is required.",
          409,
        );
      }
      if (!plan.preview.canMigrate) {
        throw new ResultCalculationRepositoryError(
          `The migration cannot be completed safely. ${plan.preview.blockers.slice(0, 4).join(" ")}`,
          409,
        );
      }

      let migratedComponentScores = 0;
      let remappedAssessmentSources = 0;
      let remappedExamSources = 0;
      const recalculatedSubjects: GradingConfigurationMigrationResult["recalculatedSubjects"] = [];
      const incompleteStudents: GradingConfigurationMigrationResult["incompleteStudents"] = [];

      for (const subjectPlan of plan.classSubjects) {
        if (!subjectPlan.needsMigration) continue;

        for (const pair of subjectPlan.componentPairs) {
          const sourceScoreRows = subjectPlan.scores.filter(
            (score) => score.gradingComponentId === pair.from.id,
          );

          if (sourceScoreRows.length > 0) {
            const maximumMarks = Number(pair.to.maximumMarks);
            const weight = Number(pair.to.weight);
            await tx.$executeRaw(Prisma.sql`
              UPDATE "SubjectComponentScore"
              SET
                "gradingComponentId" = ${pair.to.id},
                "componentName" = ${pair.to.name},
                "maximumMarks" = ${maximumMarks}::numeric,
                "weight" = ${weight}::numeric,
                "percentage" = ROUND(("score" / ${maximumMarks}::numeric) * 100, 2),
                "contribution" = ROUND((("score" / ${maximumMarks}::numeric) * 100) * ${weight}::numeric / 100, 2),
                "updatedAt" = CURRENT_TIMESTAMP
              WHERE "schoolId" = ${scope.schoolId}
                AND "academicSessionId" = ${context.academicSessionId}
                AND "termId" = ${context.termId!}
                AND "classSubjectId" = ${subjectPlan.classSubject.id}
                AND "gradingComponentId" = ${pair.from.id}
                AND "isDeleted" = false
            `);
            migratedComponentScores += sourceScoreRows.length;
          }

          if (migrationExpectedSource(plan.activeConfiguration.entryMode, pair.to.type) !== "AUTOMATIC") {
            continue;
          }

          const assessmentSourcesForPair = subjectPlan.assessmentSources.filter(
            (source) => source.gradingComponentId === pair.from.id,
          );
          if (assessmentSourcesForPair.length > 0) {
            const result = await tx.assessment.updateMany({
              where: {
                schoolId: scope.schoolId,
                academicSessionId: context.academicSessionId,
                classSubjectId: subjectPlan.classSubject.id,
                gradingComponentId: pair.from.id,
                isDeleted: false,
                OR: plan.activeConfiguration.termId === null
                  ? [{ termId: context.termId }, { termId: null }]
                  : [{ termId: context.termId }],
              },
              data: { gradingComponentId: pair.to.id },
            });
            remappedAssessmentSources += result.count;
          }

          const examSourcesForPair = subjectPlan.examSources.filter(
            (source) => source.gradingComponentId === pair.from.id,
          );
          if (examSourcesForPair.length > 0) {
            const result = await tx.examSubject.updateMany({
              where: {
                classSubjectId: subjectPlan.classSubject.id,
                gradingComponentId: pair.from.id,
                isDeleted: false,
                exam: {
                  is: {
                    schoolId: scope.schoolId,
                    academicSessionId: context.academicSessionId,
                    termId: context.termId,
                    isDeleted: false,
                    sectionId: null,
                    OR: [{ classId: input.classId }, { classId: null }],
                  },
                },
              },
              data: { gradingComponentId: pair.to.id },
            });
            remappedExamSources += result.count;
          }
        }

        const resultsToRelink = subjectPlan.subjectResults
          .filter((result) => result.status === "DRAFT" && result.gradingConfigurationId !== plan.activeConfiguration.id)
          .map((result) => result.id);
        if (resultsToRelink.length > 0) {
          await tx.subjectResult.updateMany({
            where: {
              schoolId: scope.schoolId,
              id: { in: resultsToRelink },
              status: "DRAFT",
              isDeleted: false,
            },
            data: { gradingConfigurationId: plan.activeConfiguration.id },
          });
        }

        const calculated = await calculateSubjectResultsInTransaction(
          tx,
          scope,
          actorUserId,
          context,
          {
            classSubjectId: subjectPlan.classSubject.id,
            academicSessionId: context.academicSessionId,
            termId: context.termId!,
            ...(scope.campusId ? { campusId: scope.campusId } : {}),
          },
          { includeAllProgramsForSharedSubjects: true },
        );

        recalculatedSubjects.push({
          classSubjectId: subjectPlan.classSubject.id,
          subjectName: subjectPlan.classSubject.subject.name,
          calculatedCount: calculated.calculatedCount,
          incompleteCount: calculated.incompleteCount,
        });

        for (const student of calculated.incompleteStudents) {
          incompleteStudents.push({
            classSubjectId: subjectPlan.classSubject.id,
            subjectName: subjectPlan.classSubject.subject.name,
            ...student,
            missingComponents: student.missingComponents ?? [],
          });
        }
      }

      let refreshedDraftTermResults = 0;
      if (plan.draftTermResultIdsToRefresh.length > 0) {
        const updated = await tx.termResult.updateMany({
          where: {
            schoolId: scope.schoolId,
            id: { in: plan.draftTermResultIdsToRefresh },
            classId: input.classId,
            status: "DRAFT",
            isDeleted: false,
          },
          data: { isDeleted: true, position: null },
        });
        refreshedDraftTermResults = updated.count;
      }

      console.info("[RESULTS][GRADING_CONFIGURATION_MIGRATION]", {
        actorUserId,
        schoolId: scope.schoolId,
        academicSessionId: context.academicSessionId,
        termId: context.termId,
        classId: input.classId,
        activeConfigurationId: plan.activeConfiguration.id,
        migratedComponentScores,
        remappedAssessmentSources,
        remappedExamSources,
        recalculatedSubjects: recalculatedSubjects.length,
        refreshedDraftTermResults,
      });

      return {
        academicSession: plan.preview.academicSession,
        term: plan.preview.term,
        class: plan.preview.class,
        activeGradingConfiguration: {
          id: plan.activeConfiguration.id,
          name: plan.activeConfiguration.name,
        },
        migratedComponentScores,
        remappedAssessmentSources,
        remappedExamSources,
        recalculatedSubjects,
        refreshedDraftTermResults,
        incompleteStudents,
      } satisfies GradingConfigurationMigrationResult;
    },
    {
      isolationLevel: "Serializable",
      maxWait: 10_000,
      timeout: 120_000,
    },
  );
}
