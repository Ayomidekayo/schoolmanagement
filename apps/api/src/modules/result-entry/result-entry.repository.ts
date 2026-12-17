// import { randomUUID } from "node:crypto";
// import { prisma } from "../../database/prisma.js";
// import { Prisma } from "../../generated/prisma/client.js";
// import { assertAcademicContextWritable, resolveAcademicContext } from "../academics/academic-context/academic-context.service.js";

// import { getApplicableGradingConfiguration } from "../grading-configurations/grading-configurations.service.js";
// import type { VerifiedAcademicScope } from "./result-entry.types.js";
// import type {
//   AutomaticSyncResult,
//   ResultEntrySheet,
//   ResultEntrySheetQueryInput,
//   SaveResultEntrySheetInput,
// } from "./result-entry.types.js";

// const configurationInclude = {
//   components: {
//     where: { isDeleted: false },
//     orderBy: [{ sequence: "asc" }, { createdAt: "asc" }],
//   },
//   gradeBands: {
//     where: { isDeleted: false },
//     orderBy: [{ sequence: "asc" }, { minimumScore: "asc" }],
//   },
// } satisfies Prisma.GradingConfigurationInclude;

// type RawConfiguration = Prisma.GradingConfigurationGetPayload<{
//   include: typeof configurationInclude;
// }>;
// type Tx = Prisma.TransactionClient;
// type BaseContext = Awaited<ReturnType<typeof loadBaseContext>>;
// type ComponentRecord = RawConfiguration["components"][number];

// type ConfigurationLike = {
//   id: string;
//   name: string;
//   status: "ACTIVE" | "ARCHIVED" | "DRAFT";
//   entryMode: "AUTOMATIC" | "MANUAL" | "HYBRID";
//   academicSessionId: string;
//   termId: string | null;
//   components: Array<{
//     id: string;
//     name: string;
//     type: "ASSESSMENT" | "EXAM";
//     maximumMarks: unknown;
//     weight: unknown;
//     sequence: number;
//     isDeleted?: boolean;
//   }>;
//   gradeBands: Array<{
//     id: string;
//     minimumScore: unknown;
//     maximumScore: unknown;
//     grade: string;
//     remark: string;
//     sequence: number;
//     isDeleted?: boolean;
//   }>;
// };

// export class ResultEntryRepositoryError extends Error {
//   constructor(message: string, public readonly statusCode = 400) {
//     super(message);
//     this.name = "ResultEntryRepositoryError";
//   }
// }

// function round2(value: number): number {
//   return Number(value.toFixed(2));
// }

// function decimal(value: number): Prisma.Decimal {
//   return new Prisma.Decimal(value.toFixed(2));
// }

// type SubjectComponentScoreWrite = {
//   schoolId: string;
//   studentId: string;
//   academicSessionId: string;
//   termId: string;
//   classSubjectId: string;
//   gradingComponentId: string;
//   componentName: string;
//   score: string;
//   maximumMarks: string;
//   weight: string;
//   percentage: string;
//   contribution: string;
//   source: "MANUAL" | "AUTOMATIC";
//   enteredById: string;
//   sourceReferences: Prisma.InputJsonValue | null;
//   syncedAt: Date | null;
// };

// // PostgreSQL allows at most 65,535 bind parameters per statement. Keeping
// // batches at 250 rows leaves ample room for the 17 bound values per score.
// const SUBJECT_COMPONENT_SCORE_BATCH_SIZE = 250;

// async function bulkUpsertSubjectComponentScores(
//   tx: Tx,
//   entries: readonly SubjectComponentScoreWrite[],
// ): Promise<void> {
//   if (entries.length === 0) return;

//   for (let offset = 0; offset < entries.length; offset += SUBJECT_COMPONENT_SCORE_BATCH_SIZE) {
//     const batch = entries.slice(offset, offset + SUBJECT_COMPONENT_SCORE_BATCH_SIZE);
//     const valueRows = batch.map((entry) => Prisma.sql`(
//       ${randomUUID()},
//       ${entry.schoolId},
//       ${entry.studentId},
//       ${entry.academicSessionId},
//       ${entry.termId},
//       ${entry.classSubjectId},
//       ${entry.gradingComponentId},
//       ${entry.componentName},
//       ${entry.score}::numeric,
//       ${entry.maximumMarks}::numeric,
//       ${entry.weight}::numeric,
//       ${entry.percentage}::numeric,
//       ${entry.contribution}::numeric,
//       ${entry.source}::"ResultScoreSource",
//       ${entry.enteredById},
//       ${entry.sourceReferences === null ? null : JSON.stringify(entry.sourceReferences)}::jsonb,
//       ${entry.syncedAt},
//       false,
//       CURRENT_TIMESTAMP,
//       CURRENT_TIMESTAMP
//     )`);

//     await tx.$executeRaw(Prisma.sql`
//       INSERT INTO "SubjectComponentScore" (
//         "id",
//         "schoolId",
//         "studentId",
//         "academicSessionId",
//         "termId",
//         "classSubjectId",
//         "gradingComponentId",
//         "componentName",
//         "score",
//         "maximumMarks",
//         "weight",
//         "percentage",
//         "contribution",
//         "source",
//         "enteredById",
//         "sourceReferences",
//         "syncedAt",
//         "isDeleted",
//         "createdAt",
//         "updatedAt"
//       )
//       VALUES ${Prisma.join(valueRows, ",")}
//       ON CONFLICT (
//         "studentId",
//         "academicSessionId",
//         "termId",
//         "classSubjectId",
//         "gradingComponentId"
//       )
//       DO UPDATE SET
//         "componentName" = EXCLUDED."componentName",
//         "score" = EXCLUDED."score",
//         "maximumMarks" = EXCLUDED."maximumMarks",
//         "weight" = EXCLUDED."weight",
//         "percentage" = EXCLUDED."percentage",
//         "contribution" = EXCLUDED."contribution",
//         "source" = EXCLUDED."source",
//         "enteredById" = EXCLUDED."enteredById",
//         "sourceReferences" = EXCLUDED."sourceReferences",
//         "syncedAt" = EXCLUDED."syncedAt",
//         "isDeleted" = false,
//         "updatedAt" = CURRENT_TIMESTAMP
//     `);
//   }
// }

// function normalizeConfiguration(configuration: ConfigurationLike) {
//   return {
//     id: configuration.id,
//     name: configuration.name,
//     status: configuration.status,
//     entryMode: configuration.entryMode,
//     academicSessionId: configuration.academicSessionId,
//     termId: configuration.termId,
//     components: configuration.components
//       .filter((component) => !component.isDeleted)
//       .sort((a, b) => a.sequence - b.sequence)
//       .map((component) => ({
//         id: component.id,
//         name: component.name,
//         type: component.type,
//         maximumMarks: Number(component.maximumMarks),
//         weight: Number(component.weight),
//         sequence: component.sequence,
//       })),
//     gradeBands: configuration.gradeBands
//       .filter((band) => !band.isDeleted)
//       .sort((a, b) => a.sequence - b.sequence)
//       .map((band) => ({
//         id: band.id,
//         minimumScore: Number(band.minimumScore),
//         maximumScore: Number(band.maximumScore),
//         grade: band.grade,
//         remark: band.remark,
//         sequence: band.sequence,
//       })),
//   };
// }

// async function loadBaseContext(
//   scope: VerifiedAcademicScope,
//   input: ResultEntrySheetQueryInput,
// ) {
//   const academicContext = await resolveAcademicContext({
//     schoolId: scope.schoolId,
//     ...(scope.campusId ? { campusId: scope.campusId } : {}),
//     ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
//     ...(input.termId ? { termId: input.termId } : {}),
//     requireTerm: true,
//   });

//   const term = academicContext.term;
//   if (!term || !academicContext.termId) {
//     throw new ResultEntryRepositoryError("An academic term is required for result entry.", 409);
//   }

//   const classSubject = await prisma.classSubject.findFirst({
//     where: {
//       id: input.classSubjectId,
//       schoolId: scope.schoolId,
//     },
//     select: {
//       id: true,
//       schoolId: true,
//       classId: true,
//       programId: true,
//       isActive: true,
//       isDeleted: true,
//       class: { select: { id: true, name: true, isActive: true, isDeleted: true } },
//       subject: { select: { id: true, name: true, code: true, isActive: true, isDeleted: true } },
//     },
//   });

//   if (!classSubject) {
//     throw new ResultEntryRepositoryError("Class subject was not found for this school.", 404);
//   }

//   const enrollments = await prisma.enrollment.findMany({
//     where: {
//       classId: classSubject.classId,
//       programId: classSubject.programId,
//       academicSessionId: academicContext.academicSessionId,
//       isDeleted: false,
//       OR: [{ termId: academicContext.termId }, { termId: null }],
//       student: {
//         schoolId: scope.schoolId,
//         isDeleted: false,
//       },
//       section: { classId: classSubject.classId },
//     },
//     select: {
//       termId: true,
//       status: true,
//       student: {
//         select: {
//           id: true,
//           admissionNumber: true,
//           firstName: true,
//           middleName: true,
//           lastName: true,
//           status: true,
//         },
//       },
//       section: { select: { id: true, name: true } },
//     },
//     orderBy: [
//       { student: { lastName: "asc" } },
//       { student: { firstName: "asc" } },
//       { student: { admissionNumber: "asc" } },
//     ],
//   });

//   // Prefer a term-specific enrollment over a session-wide enrollment for the
//   // same student. Historical enrollments are not filtered by current status.
//   const enrollmentByStudent = new Map<string, (typeof enrollments)[number]>();
//   for (const enrollment of enrollments) {
//     const existing = enrollmentByStudent.get(enrollment.student.id);
//     if (!existing || (existing.termId === null && enrollment.termId === academicContext.termId)) {
//       enrollmentByStudent.set(enrollment.student.id, enrollment);
//     }
//   }

//   return {
//     academicContext,
//     classSubject,
//     term,
//     enrollments: [...enrollmentByStudent.values()],
//   };
// }

// async function loadConfigurationById(
//   scope: VerifiedAcademicScope,
//   base: BaseContext,
//   configurationId: string,
// ): Promise<RawConfiguration | null> {
//   return prisma.gradingConfiguration.findFirst({
//     where: {
//       id: configurationId,
//       schoolId: scope.schoolId,
//       academicSessionId: base.academicContext.academicSessionId,
//       OR: [
//         { termId: base.academicContext.termId },
//         { termId: null },
//       ],
//       isDeleted: false,
//       ...(scope.campusId
//         ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
//         : {}),
//     },
//     include: configurationInclude,
//   });
// }

// async function loadArchivedConfigurationForPeriod(
//   scope: VerifiedAcademicScope,
//   base: BaseContext,
// ): Promise<RawConfiguration | null> {
//   const commonWhere = {
//     schoolId: scope.schoolId,
//     academicSessionId: base.academicContext.academicSessionId,
//     status: "ARCHIVED" as const,
//     isDeleted: false,
//     ...(scope.campusId
//       ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
//       : {}),
//   };

//   const termConfigurations = await prisma.gradingConfiguration.findMany({
//     where: { ...commonWhere, termId: base.academicContext.termId },
//     include: configurationInclude,
//     orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
//     take: 2,
//   });
//   if (termConfigurations.length > 1) {
//     throw new ResultEntryRepositoryError(
//       "Multiple archived term-specific grading configurations exist and no saved result identifies which one was used. Resolve the configuration history before opening this entry sheet.",
//       409,
//     );
//   }
//   if (termConfigurations[0]) return termConfigurations[0];

//   const sessionConfigurations = await prisma.gradingConfiguration.findMany({
//     where: { ...commonWhere, termId: null },
//     include: configurationInclude,
//     orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
//     take: 2,
//   });
//   if (sessionConfigurations.length > 1) {
//     throw new ResultEntryRepositoryError(
//       "Multiple archived session-wide grading configurations exist and no saved result identifies which one was used. Resolve the configuration history before opening this entry sheet.",
//       409,
//     );
//   }
//   return sessionConfigurations[0] ?? null;
// }

// async function resolveReadConfiguration(
//   scope: VerifiedAcademicScope,
//   base: BaseContext,
//   scores: Array<{ gradingComponent: { configurationId: string } }>,
//   subjectResults: Array<{ gradingConfigurationId: string | null }>,
// ): Promise<ConfigurationLike> {
//   const referencedIds = new Set<string>();
//   for (const score of scores) referencedIds.add(score.gradingComponent.configurationId);
//   for (const result of subjectResults) {
//     if (result.gradingConfigurationId) referencedIds.add(result.gradingConfigurationId);
//   }

//   if (referencedIds.size > 1) {
//     throw new ResultEntryRepositoryError(
//       "This class and term contain records created under multiple grading configurations. They cannot safely be combined into one entry sheet. Use the published result history or ask an administrator to review the configuration change.",
//       409,
//     );
//   }

//   const active = await getApplicableGradingConfiguration(scope, {
//     academicSessionId: base.academicContext.academicSessionId,
//     termId: base.academicContext.termId!,
//   });

//   const referencedId = [...referencedIds][0];
//   if (referencedId) {
//     const referenced = await loadConfigurationById(scope, base, referencedId);
//     if (!referenced) {
//       throw new ResultEntryRepositoryError(
//         "The grading configuration used by the saved result records could not be found.",
//         409,
//       );
//     }
//     // Historical entries always render with the exact configuration that
//     // produced them. If a different configuration is now active, the old
//     // sheet is read-only instead of blending component definitions.
//     return referenced;
//   }

//   if (active) return active as unknown as ConfigurationLike;

//   const archived = await loadArchivedConfigurationForPeriod(scope, base);
//   if (archived) return archived;

//   throw new ResultEntryRepositoryError(
//     "No grading configuration is available for the selected academic term. Configure and activate one before entering results.",
//     409,
//   );
// }

// async function loadResultEntryContext(
//   scope: VerifiedAcademicScope,
//   input: ResultEntrySheetQueryInput,
// ) {
//   const base = await loadBaseContext(scope, input);
//   const studentIds = base.enrollments.map(({ student }) => student.id);
//   const [scores, subjectResults] = await Promise.all([
//     studentIds.length
//       ? prisma.subjectComponentScore.findMany({
//           where: {
//             schoolId: scope.schoolId,
//             academicSessionId: base.academicContext.academicSessionId,
//             termId: base.academicContext.termId!,
//             classSubjectId: base.classSubject.id,
//             studentId: { in: studentIds },
//             isDeleted: false,
//           },
//           select: {
//             studentId: true,
//             gradingComponentId: true,
//             score: true,
//             maximumMarks: true,
//             weight: true,
//             percentage: true,
//             contribution: true,
//             source: true,
//             gradingComponent: { select: { configurationId: true } },
//           },
//         })
//       : Promise.resolve([]),
//     studentIds.length
//       ? prisma.subjectResult.findMany({
//           where: {
//             schoolId: scope.schoolId,
//             academicSessionId: base.academicContext.academicSessionId,
//             termId: base.academicContext.termId!,
//             classSubjectId: base.classSubject.id,
//             studentId: { in: studentIds },
//             isDeleted: false,
//           },
//           select: {
//             studentId: true,
//             status: true,
//             gradingConfigurationId: true,
//             assessmentPercentage: true,
//             assessmentContribution: true,
//             examPercentage: true,
//             examContribution: true,
//             finalPercentage: true,
//             grade: true,
//             remark: true,
//             publishedAt: true,
//             position: true,
//           },
//         })
//       : Promise.resolve([]),
//   ]);

//   const configuration = normalizeConfiguration(
//     await resolveReadConfiguration(scope, base, scores, subjectResults),
//   );

//   const sourceCountEntries = await Promise.all(
//     configuration.components.map(async (component) => {
//       const count = component.type === "ASSESSMENT"
//         ? await prisma.assessment.count({
//             where: {
//               schoolId: scope.schoolId,
//               academicSessionId: base.academicContext.academicSessionId,
//               termId: base.academicContext.termId,
//               classSubjectId: base.classSubject.id,
//               gradingComponentId: component.id,
//               status: "PUBLISHED",
//               isDeleted: false,
//             },
//           })
//         : await prisma.examSubject.count({
//             where: {
//               classSubjectId: base.classSubject.id,
//               gradingComponentId: component.id,
//               isDeleted: false,
//               exam: {
//                 is: {
//                   schoolId: scope.schoolId,
//                   academicSessionId: base.academicContext.academicSessionId,
//                   termId: base.academicContext.termId,
//                   publicationStatus: "PUBLISHED",
//                   status: { in: ["CLOSED", "PUBLISHED"] },
//                   isDeleted: false,
//                   sectionId: null,
//                   OR: [{ classId: base.classSubject.classId }, { classId: null }],
//                 },
//               },
//             },
//           });
//       return [component.id, count] as const;
//     }),
//   );
//   const sourceCounts = new Map(sourceCountEntries);

//   return { ...base, scores, subjectResults, configuration, sourceCounts };
// }

// function buildEntrySheet(
//   context: Awaited<ReturnType<typeof loadResultEntryContext>>,
// ): ResultEntrySheet {
//   const scoreByStudentAndComponent = new Map<string, (typeof context.scores)[number]>();
//   for (const score of context.scores) {
//     scoreByStudentAndComponent.set(`${score.studentId}:${score.gradingComponentId}`, score);
//   }

//   const resultByStudent = new Map(
//     context.subjectResults.map((result) => [result.studentId, result] as const),
//   );

//   const components = context.configuration.components.map((component) => ({
//     id: component.id,
//     name: component.name,
//     type: component.type,
//     maximumMarks: component.maximumMarks,
//     weight: component.weight,
//     sequence: component.sequence,
//     entrySource:
//       context.configuration.entryMode === "MANUAL" ||
//       (context.configuration.entryMode === "HYBRID" && component.type === "ASSESSMENT")
//         ? "MANUAL" as const
//         : "AUTOMATIC" as const,
//     mappedSourceCount: context.sourceCounts.get(component.id) ?? 0,
//   }));

//   const writablePeriod =
//     context.academicContext.academicSession.isActive &&
//     context.term.isActive &&
//     context.academicContext.campusIsActive !== false &&
//     context.classSubject.isActive &&
//     !context.classSubject.isDeleted &&
//     context.classSubject.class.isActive &&
//     !context.classSubject.class.isDeleted &&
//     context.classSubject.subject.isActive &&
//     !context.classSubject.subject.isDeleted &&
//     context.configuration.status === "ACTIVE";

//   const rows = context.enrollments.map((enrollment) => {
//     const rowComponents = components.map((component) => {
//       const saved = scoreByStudentAndComponent.get(
//         `${enrollment.student.id}:${component.id}`,
//       );
//       return {
//         gradingComponentId: component.id,
//         score: saved ? Number(saved.score) : null,
//         maximumMarks: saved ? Number(saved.maximumMarks) : component.maximumMarks,
//         weight: saved ? Number(saved.weight) : component.weight,
//         percentage: saved ? Number(saved.percentage) : null,
//         contribution: saved ? Number(saved.contribution) : null,
//         source: saved ? (saved.source as "MANUAL" | "AUTOMATIC") : null,
//       };
//     });
//     const result = resultByStudent.get(enrollment.student.id);
//     const published = result?.status === "PUBLISHED";
//     const hasUnknownConfiguration = Boolean(result && !result.gradingConfigurationId);
//     return {
//       student: enrollment.student,
//       section: enrollment.section,
//       enrollmentStatus: enrollment.status,
//       components: rowComponents,
//       existingResult: result
//         ? {
//             assessmentPercentage: Number(result.assessmentPercentage),
//             assessmentContribution: Number(result.assessmentContribution),
//             examPercentage: Number(result.examPercentage),
//             examContribution: Number(result.examContribution),
//             finalPercentage: Number(result.finalPercentage),
//             grade: result.grade,
//             remark: result.remark,
//             position: result.position,
//             publishedAt: result.publishedAt?.toISOString() ?? null,
//             gradingConfigurationId: result.gradingConfigurationId,
//           }
//         : null,
//       resultStatus: (result?.status as "DRAFT" | "PUBLISHED" | undefined) ?? null,
//       // Older published SubjectResult rows may predate component-level score
//       // storage. Keep them readable as complete results without inventing a
//       // CA1/CA2 split that the database never recorded.
//       isComplete: rowComponents.every((component) => component.score !== null) || published,
//       canEdit: writablePeriod && !published && !hasUnknownConfiguration &&
//         enrollment.status === "ACTIVE" && enrollment.student.status === "ACTIVE",
//     };
//   });

//   const completeEntries = rows.filter((row) => row.isComplete).length;
//   const publishedResults = rows.filter((row) => row.resultStatus === "PUBLISHED").length;

//   return {
//     classSubject: {
//       id: context.classSubject.id,
//       classId: context.classSubject.classId,
//       programId: context.classSubject.programId,
//       subject: context.classSubject.subject,
//       class: context.classSubject.class,
//     },
//     academicSession: {
//       id: context.academicContext.academicSessionId,
//       name: context.academicContext.academicSessionName,
//       isActive: context.academicContext.academicSession.isActive,
//     },
//     term: {
//       id: context.term.id,
//       name: context.term.name,
//       sequence: context.term.sequence,
//       isActive: context.term.isActive,
//     },
//     gradingConfiguration: {
//       id: context.configuration.id,
//       name: context.configuration.name,
//       status: context.configuration.status as "ACTIVE" | "ARCHIVED",
//       entryMode: context.configuration.entryMode,
//       components,
//       gradeBands: context.configuration.gradeBands,
//     },
//     isWritable: writablePeriod,
//     rows,
//     summary: {
//       totalStudents: rows.length,
//       completeEntries,
//       incompleteEntries: rows.length - completeEntries,
//       publishedResults,
//     },
//   };
// }

// export async function getResultEntrySheetRepository(
//   scope: VerifiedAcademicScope,
//   input: ResultEntrySheetQueryInput,
// ): Promise<ResultEntrySheet> {
//   const context = await loadResultEntryContext(scope, input);
//   return buildEntrySheet(context);
// }

// async function lockAcademicPeriodForWrite(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   academicSessionId: string,
//   termId: string,
// ) {
//   const sessions = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//     SELECT "id", "isActive"
//     FROM "AcademicSession"
//     WHERE "id" = ${academicSessionId}
//       AND "schoolId" = ${scope.schoolId}
//       AND "isDeleted" = false
//     FOR SHARE
//   `);
//   if (!sessions[0]) {
//     throw new ResultEntryRepositoryError("The selected academic session was not found.", 404);
//   }
//   if (!sessions[0].isActive) {
//     throw new ResultEntryRepositoryError("Historical academic sessions are read-only.", 409);
//   }

//   const terms = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//     SELECT "id", "isActive"
//     FROM "Term"
//     WHERE "id" = ${termId}
//       AND "academicSessionId" = ${academicSessionId}
//       AND "isDeleted" = false
//     FOR SHARE
//   `);
//   if (!terms[0]) {
//     throw new ResultEntryRepositoryError("The selected term was not found in this session.", 404);
//   }
//   if (!terms[0].isActive) {
//     throw new ResultEntryRepositoryError("Historical academic terms are read-only.", 409);
//   }

//   if (scope.campusId) {
//     const campuses = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//       SELECT "id", "isActive"
//       FROM "Campus"
//       WHERE "id" = ${scope.campusId}
//         AND "schoolId" = ${scope.schoolId}
//         AND "isDeleted" = false
//       FOR SHARE
//     `);
//     if (!campuses[0]) {
//       throw new ResultEntryRepositoryError("The selected campus was not found.", 404);
//     }
//     if (!campuses[0].isActive) {
//       throw new ResultEntryRepositoryError("Inactive campuses are read-only.", 409);
//     }
//   }
// }

// async function lockActiveConfiguration(tx: Tx, schoolId: string, configurationId: string) {
//   const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "GradingConfiguration"
//     WHERE "id" = ${configurationId}
//       AND "schoolId" = ${schoolId}
//       AND "status" = 'ACTIVE'
//       AND "isDeleted" = false
//     FOR SHARE
//   `);
//   if (!rows[0]) {
//     throw new ResultEntryRepositoryError(
//       "The grading configuration is no longer active. Refresh the entry sheet before saving.",
//       409,
//     );
//   }
// }

// async function assertNoPublishedResults(
//   tx: Tx,
//   schoolId: string,
//   academicSessionId: string,
//   termId: string,
//   classSubjectId: string,
//   studentIds: string[],
// ) {
//   if (!studentIds.length) return;
//   const published = await tx.subjectResult.findFirst({
//     where: {
//       schoolId,
//       academicSessionId,
//       termId,
//       classSubjectId,
//       studentId: { in: studentIds },
//       status: "PUBLISHED",
//       isDeleted: false,
//     },
//     select: { studentId: true },
//   });
//   if (published) {
//     throw new ResultEntryRepositoryError(
//       "Published results cannot be changed from the entry sheet. Use the result-amendment workflow.",
//       409,
//     );
//   }
// }

// async function assertNoConfigurationMix(
//   tx: Tx,
//   schoolId: string,
//   academicSessionId: string,
//   termId: string,
//   classSubjectId: string,
//   configurationId: string,
// ) {
//   const [scores, subjectResult] = await Promise.all([
//     tx.subjectComponentScore.findFirst({
//       where: {
//         schoolId,
//         academicSessionId,
//         termId,
//         classSubjectId,
//         isDeleted: false,
//         gradingComponent: { is: { configurationId: { not: configurationId } } },
//       },
//       select: { id: true },
//     }),
//     tx.subjectResult.findFirst({
//       where: {
//         schoolId,
//         academicSessionId,
//         termId,
//         classSubjectId,
//         isDeleted: false,
//         OR: [
//           { gradingConfigurationId: null },
//           { gradingConfigurationId: { not: configurationId } },
//         ],
//       },
//       select: { id: true },
//     }),
//   ]);

//   if (scores || subjectResult) {
//     throw new ResultEntryRepositoryError(
//       "Existing component scores or subject results belong to another or unknown grading configuration. The period's configuration must not be changed after result entry or calculation has started.",
//       409,
//     );
//   }
// }

// async function assertStudentsRemainActivelyEnrolled(
//   tx: Tx,
//   input: {
//     schoolId: string;
//     academicSessionId: string;
//     termId: string;
//     classId: string;
//     programId: string | null;
//     studentIds: string[];
//   },
// ): Promise<void> {
//   if (!input.studentIds.length) return;

//   const enrollments = await tx.enrollment.findMany({
//     where: {
//       studentId: { in: input.studentIds },
//       academicSessionId: input.academicSessionId,
//       classId: input.classId,
//       programId: input.programId,
//       status: "ACTIVE",
//       isDeleted: false,
//       OR: [{ termId: input.termId }, { termId: null }],
//       student: {
//         schoolId: input.schoolId,
//         status: "ACTIVE",
//         isDeleted: false,
//       },
//     },
//     select: { studentId: true },
//   });

//   const activeStudentIds = new Set(enrollments.map((item) => item.studentId));
//   const invalidStudentIds = input.studentIds.filter((id) => !activeStudentIds.has(id));
//   if (invalidStudentIds.length) {
//     throw new ResultEntryRepositoryError(
//       "One or more students are no longer actively enrolled in this class, academic session and term. Refresh the entry sheet before saving.",
//       409,
//     );
//   }
// }

// export async function saveResultEntrySheetRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   input: SaveResultEntrySheetInput,
// ) {
//   const base = await loadBaseContext(scope, input);
//   assertAcademicContextWritable(base.academicContext, { requireTerm: true });

//   if (
//     !base.classSubject.isActive ||
//     base.classSubject.isDeleted ||
//     !base.classSubject.class.isActive ||
//     base.classSubject.class.isDeleted ||
//     !base.classSubject.subject.isActive ||
//     base.classSubject.subject.isDeleted
//   ) {
//     throw new ResultEntryRepositoryError("Inactive classes or subjects cannot receive new result entries.", 409);
//   }

//   const configuration = await getApplicableGradingConfiguration(scope, {
//     academicSessionId: base.academicContext.academicSessionId,
//     termId: base.academicContext.termId!,
//   });
//   if (!configuration || configuration.status !== "ACTIVE") {
//     throw new ResultEntryRepositoryError(
//       "An active grading configuration is required before entering marks.",
//       409,
//     );
//   }
//   const config = configuration as unknown as ConfigurationLike;

//   if (config.entryMode === "AUTOMATIC") {
//     throw new ResultEntryRepositoryError(
//       "This configuration uses AUTOMATIC entry. Populate its marks from the linked assessment and examination records instead.",
//       409,
//     );
//   }

//   const enrolledById = new Map(base.enrollments.map((enrollment) => [enrollment.student.id, enrollment]));
//   const componentById = new Map(config.components.map((component) => [component.id, component] as const));
//   const submittedStudentIds = input.rows.map((row) => row.studentId);

//   for (const row of input.rows) {
//     const enrollment = enrolledById.get(row.studentId);
//     if (
//       !enrollment ||
//       enrollment.status !== "ACTIVE" ||
//       enrollment.student.status !== "ACTIVE"
//     ) {
//       throw new ResultEntryRepositoryError(
//         "Every submitted student must have an active enrollment in this class, session and term.",
//         400,
//       );
//     }

//     for (const item of row.components) {
//       const component = componentById.get(item.gradingComponentId);
//       if (!component) {
//         throw new ResultEntryRepositoryError(
//           "A submitted component does not belong to the active grading configuration.",
//           400,
//         );
//       }
//       if (config.entryMode === "HYBRID" && component.type === "EXAM") {
//         throw new ResultEntryRepositoryError(
//           "In HYBRID mode, assessment components are entered manually; the examination component is populated from published examination results.",
//           400,
//         );
//       }
//       if (item.score !== null && item.score > Number(component.maximumMarks)) {
//         throw new ResultEntryRepositoryError(
//           `${component.name} cannot exceed ${Number(component.maximumMarks)} marks.`,
//           400,
//         );
//       }
//     }
//   }

//   const sessionId = base.academicContext.academicSessionId;
//   const termId = base.academicContext.termId!;

//   await prisma.$transaction(async (tx) => {
//     await lockAcademicPeriodForWrite(tx, scope, sessionId, termId);
//     await assertStudentsRemainActivelyEnrolled(tx, {
//       schoolId: scope.schoolId,
//       academicSessionId: sessionId,
//       termId,
//       classId: base.classSubject.classId,
//       programId: base.classSubject.programId,
//       studentIds: submittedStudentIds,
//     });
//     await lockActiveConfiguration(tx, scope.schoolId, config.id);
//     await assertNoConfigurationMix(
//       tx,
//       scope.schoolId,
//       sessionId,
//       termId,
//       base.classSubject.id,
//       config.id,
//     );
//     await assertNoPublishedResults(
//       tx,
//       scope.schoolId,
//       sessionId,
//       termId,
//       base.classSubject.id,
//       submittedStudentIds,
//     );

//     // A single entry-sheet save may contain thousands of cells. Keep the
//     // last submitted operation for each student/component pair, then apply
//     // clears in grouped updateMany calls and scores in batched SQL upserts.
//     const operationsByStudentComponent = new Map<
//       string,
//       {
//         studentId: string;
//         gradingComponentId: string;
//         write: SubjectComponentScoreWrite | null;
//       }
//     >();

//     for (const row of input.rows) {
//       for (const item of row.components) {
//         const component = componentById.get(item.gradingComponentId)!;
//         const operationKey = `${row.studentId}:${component.id}`;

//         if (item.score === null) {
//           operationsByStudentComponent.set(operationKey, {
//             studentId: row.studentId,
//             gradingComponentId: component.id,
//             write: null,
//           });
//           continue;
//         }

//         const maximumMarks = Number(component.maximumMarks);
//         const weight = Number(component.weight);
//         const percentage = round2((item.score / maximumMarks) * 100);
//         const contribution = round2((percentage * weight) / 100);

//         operationsByStudentComponent.set(operationKey, {
//           studentId: row.studentId,
//           gradingComponentId: component.id,
//           write: {
//             schoolId: scope.schoolId,
//             studentId: row.studentId,
//             academicSessionId: sessionId,
//             termId,
//             classSubjectId: base.classSubject.id,
//             gradingComponentId: component.id,
//             componentName: component.name,
//             score: decimal(item.score).toString(),
//             maximumMarks: decimal(maximumMarks).toString(),
//             weight: decimal(weight).toString(),
//             percentage: decimal(percentage).toString(),
//             contribution: decimal(contribution).toString(),
//             source: "MANUAL",
//             enteredById: actorUserId,
//             sourceReferences: null,
//             syncedAt: null,
//           },
//         });
//       }
//     }

//     const scoreWrites: SubjectComponentScoreWrite[] = [];
//     const clearsByComponent = new Map<string, string[]>();

//     for (const operation of operationsByStudentComponent.values()) {
//       if (operation.write) {
//         scoreWrites.push(operation.write);
//       } else {
//         const studentIds = clearsByComponent.get(operation.gradingComponentId) ?? [];
//         studentIds.push(operation.studentId);
//         clearsByComponent.set(operation.gradingComponentId, studentIds);
//       }
//     }

//     for (const [gradingComponentId, studentIds] of clearsByComponent) {
//       await tx.subjectComponentScore.updateMany({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: sessionId,
//           termId,
//           classSubjectId: base.classSubject.id,
//           gradingComponentId,
//           studentId: { in: studentIds },
//           isDeleted: false,
//           source: "MANUAL",
//         },
//         data: { isDeleted: true },
//       });
//     }

//     try {
//       await bulkUpsertSubjectComponentScores(tx, scoreWrites);
//     } catch (error: unknown) {
//       const prismaError =
//         typeof error === "object" && error !== null
//           ? (error as {
//               code?: unknown;
//               meta?: unknown;
//               clientVersion?: unknown;
//               name?: unknown;
//             })
//           : null;

//       console.error("[RESULT_ENTRY_SCORE_BULK_UPSERT_FAILED]", {
//         operation: "subjectComponentScore.bulkUpsert",
//         errorName:
//           error instanceof Error
//             ? error.name
//             : typeof prismaError?.name === "string"
//               ? prismaError.name
//               : "UnknownError",
//         message: error instanceof Error ? error.message : String(error),
//         prismaCode: typeof prismaError?.code === "string" ? prismaError.code : null,
//         prismaMeta: prismaError?.meta ?? null,
//         prismaClientVersion:
//           typeof prismaError?.clientVersion === "string" ? prismaError.clientVersion : null,
//         stack: error instanceof Error ? error.stack : null,
//         context: {
//           schoolId: scope.schoolId,
//           actorUserId,
//           academicSessionId: sessionId,
//           termId,
//           classSubjectId: base.classSubject.id,
//           scoreCount: scoreWrites.length,
//           batchSize: SUBJECT_COMPONENT_SCORE_BATCH_SIZE,
//           transactionIsolationLevel: "RepeatableRead",
//         },
//       });
//       throw error;
//     }
//   }, {
//     isolationLevel: "RepeatableRead",
//     maxWait: 10_000,
//     timeout: 60_000,
//   });

//   return getResultEntrySheetRepository(scope, {
//     classSubjectId: input.classSubjectId,
//     ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
//     ...(input.termId ? { termId: input.termId } : {}),
//     ...(input.campusId ? { campusId: input.campusId } : {}),
//   });
// }

// function calculateNormalizedComponentScore(
//   scoreSum: number,
//   maximumSum: number,
//   component: ComponentRecord,
// ) {
//   if (maximumSum <= 0) return null;
//   if (!Number.isFinite(scoreSum) || scoreSum < 0 || scoreSum > maximumSum) {
//     throw new ResultEntryRepositoryError(
//       "The source records contain an invalid aggregate score. Correct the source records before synchronizing.",
//       409,
//     );
//   }
//   const percentage = round2((scoreSum / maximumSum) * 100);
//   const maximumMarks = Number(component.maximumMarks);
//   const weight = Number(component.weight);
//   const score = round2((percentage / 100) * maximumMarks);
//   const contribution = round2((percentage * weight) / 100);
//   return { score, percentage, contribution, maximumMarks, weight };
// }

// async function collectAssessmentComponent(
//   tx: Tx,
//   base: BaseContext,
//   component: ComponentRecord,
//   studentIds: string[],
// ) {
//   const assessments = await tx.assessment.findMany({
//     where: {
//       schoolId: base.academicContext.schoolId,
//       academicSessionId: base.academicContext.academicSessionId,
//       termId: base.academicContext.termId,
//       classSubjectId: base.classSubject.id,
//       gradingComponentId: component.id,
//       status: "PUBLISHED",
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       name: true,
//       totalMarks: true,
//       scores: {
//         where: { studentId: { in: studentIds }, isDeleted: false },
//         select: { studentId: true, score: true },
//       },
//     },
//     orderBy: [{ createdAt: "asc" }, { id: "asc" }],
//   });

//   if (!assessments.length) {
//     return {
//       scores: new Map<string, {
//         calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
//         references: Array<Record<string, string | number>>;
//       }>(),
//       incomplete: [...studentIds],
//       sourceCount: 0,
//     };
//   }

//   const scores = new Map<string, {
//     calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
//     references: Array<Record<string, string | number>>;
//   }>();
//   const incomplete: string[] = [];

//   for (const studentId of studentIds) {
//     let scoreSum = 0;
//     let maximumSum = 0;
//     const references: Array<Record<string, string | number>> = [];
//     let complete = true;

//     for (const assessment of assessments) {
//       const studentScore = assessment.scores.find((item) => item.studentId === studentId);
//       const maximum = Number(assessment.totalMarks);
//       if (!studentScore || maximum <= 0) {
//         complete = false;
//         break;
//       }
//       const earned = Number(studentScore.score);
//       if (!Number.isFinite(earned) || earned < 0 || earned > maximum) {
//         throw new ResultEntryRepositoryError(
//           `Assessment ${assessment.name} contains a score outside its 0–${maximum} mark range. Correct the source assessment before synchronizing.`,
//           409,
//         );
//       }
//       scoreSum += earned;
//       maximumSum += maximum;
//       references.push({
//         kind: "ASSESSMENT",
//         assessmentId: assessment.id,
//         assessmentName: assessment.name,
//         score: Number(studentScore.score),
//         maximumMarks: maximum,
//       });
//     }

//     const calculated = complete
//       ? calculateNormalizedComponentScore(scoreSum, maximumSum, component)
//       : null;
//     if (!calculated) {
//       incomplete.push(studentId);
//       continue;
//     }
//     scores.set(studentId, { calculated, references });
//   }

//   return { scores, incomplete, sourceCount: assessments.length };
// }

// async function collectExamComponent(
//   tx: Tx,
//   base: BaseContext,
//   component: ComponentRecord,
//   studentIds: string[],
// ) {
//   const examSubjects = await tx.examSubject.findMany({
//     where: {
//       classSubjectId: base.classSubject.id,
//       gradingComponentId: component.id,
//       isDeleted: false,
//       exam: {
//         is: {
//           schoolId: base.academicContext.schoolId,
//           academicSessionId: base.academicContext.academicSessionId,
//           termId: base.academicContext.termId,
//           publicationStatus: "PUBLISHED",
//           status: { in: ["CLOSED", "PUBLISHED"] },
//           isDeleted: false,
//           sectionId: null,
//           OR: [{ classId: base.classSubject.classId }, { classId: null }],
//         },
//       },
//     },
//     select: {
//       id: true,
//       totalMarks: true,
//       exam: { select: { id: true, name: true } },
//       resultItems: {
//         where: { studentId: { in: studentIds }, isDeleted: false },
//         select: {
//           id: true,
//           studentId: true,
//           score: true,
//           totalMarks: true,
//           attempt: { select: { status: true } },
//         },
//       },
//     },
//     orderBy: [{ createdAt: "asc" }, { id: "asc" }],
//   });

//   if (!examSubjects.length) {
//     return {
//       scores: new Map<string, {
//         calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
//         references: Array<Record<string, string | number>>;
//       }>(),
//       incomplete: [...studentIds],
//       sourceCount: 0,
//     };
//   }

//   const acceptedAttemptStatuses = new Set(["GRADED", "AUTO_SUBMITTED", "PUBLISHED"]);
//   const scores = new Map<string, {
//     calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
//     references: Array<Record<string, string | number>>;
//   }>();
//   const incomplete: string[] = [];

//   for (const studentId of studentIds) {
//     let scoreSum = 0;
//     let maximumSum = 0;
//     const references: Array<Record<string, string | number>> = [];
//     let complete = true;

//     for (const examSubject of examSubjects) {
//       const result = examSubject.resultItems.find((item) => {
//         if (item.studentId !== studentId) return false;
//         return !item.attempt || acceptedAttemptStatuses.has(item.attempt.status);
//       });
//       const maximum = Number(result?.totalMarks ?? 0);
//       const paperMaximum = Number(examSubject.totalMarks);
//       if (!result || maximum <= 0 || paperMaximum <= 0) {
//         complete = false;
//         break;
//       }
//       if (Math.abs(maximum - paperMaximum) > 0.01) {
//         throw new ResultEntryRepositoryError(
//           `The saved result maximum for examination ${examSubject.exam.name} no longer matches its paper maximum. Review the examination result before synchronizing.`,
//           409,
//         );
//       }
//       const earned = Number(result.score);
//       if (!Number.isFinite(earned) || earned < 0 || earned > maximum) {
//         throw new ResultEntryRepositoryError(
//           `Examination ${examSubject.exam.name} contains a score outside its 0–${maximum} mark range. Correct the examination result before synchronizing.`,
//           409,
//         );
//       }
//       scoreSum += earned;
//       maximumSum += maximum;
//       references.push({
//         kind: "EXAM",
//         examId: examSubject.exam.id,
//         examName: examSubject.exam.name,
//         examSubjectId: examSubject.id,
//         resultItemId: result.id,
//         score: Number(result.score),
//         maximumMarks: maximum,
//       });
//     }

//     const calculated = complete
//       ? calculateNormalizedComponentScore(scoreSum, maximumSum, component)
//       : null;
//     if (!calculated) {
//       incomplete.push(studentId);
//       continue;
//     }
//     scores.set(studentId, { calculated, references });
//   }

//   return { scores, incomplete, sourceCount: examSubjects.length };
// }

// export async function synchronizeAutomaticScoresRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   input: ResultEntrySheetQueryInput,
// ): Promise<AutomaticSyncResult> {
//   const base = await loadBaseContext(scope, input);
//   assertAcademicContextWritable(base.academicContext, { requireTerm: true });

//   if (
//     !base.classSubject.isActive ||
//     base.classSubject.isDeleted ||
//     !base.classSubject.class.isActive ||
//     base.classSubject.class.isDeleted ||
//     !base.classSubject.subject.isActive ||
//     base.classSubject.subject.isDeleted
//   ) {
//     throw new ResultEntryRepositoryError("Inactive classes or subjects cannot receive new result entries.", 409);
//   }

//   const configuration = await getApplicableGradingConfiguration(scope, {
//     academicSessionId: base.academicContext.academicSessionId,
//     termId: base.academicContext.termId!,
//   });
//   if (!configuration || configuration.status !== "ACTIVE") {
//     throw new ResultEntryRepositoryError("An active grading configuration is required to synchronize scores.", 409);
//   }
//   const config = configuration as unknown as ConfigurationLike;

//   if (config.entryMode === "MANUAL") {
//     throw new ResultEntryRepositoryError(
//       "MANUAL mode does not synchronize source records. Enter all components through the result-entry sheet.",
//       409,
//     );
//   }

//   const automaticComponents = config.components.filter((component) =>
//     config.entryMode === "AUTOMATIC" || component.type === "EXAM",
//   );
//   if (!automaticComponents.length) {
//     throw new ResultEntryRepositoryError("No components are configured for automatic synchronization.", 409);
//   }

//   const writableEnrollments = base.enrollments.filter(
//     (enrollment) => enrollment.status === "ACTIVE" && enrollment.student.status === "ACTIVE",
//   );
//   const studentIds = writableEnrollments.map(({ student }) => student.id);
//   if (!studentIds.length) {
//     throw new ResultEntryRepositoryError(
//       "There are no actively enrolled students to synchronize for this class, session and term.",
//       409,
//     );
//   }

//   const sessionId = base.academicContext.academicSessionId;
//   const termId = base.academicContext.termId!;
//   const classSubjectId = base.classSubject.id;

//   const syncResult = await prisma.$transaction(async (tx) => {
//     await lockAcademicPeriodForWrite(tx, scope, sessionId, termId);
//     await assertStudentsRemainActivelyEnrolled(tx, {
//       schoolId: scope.schoolId,
//       academicSessionId: sessionId,
//       termId,
//       classId: base.classSubject.classId,
//       programId: base.classSubject.programId,
//       studentIds,
//     });
//     await lockActiveConfiguration(tx, scope.schoolId, config.id);
//     await assertNoConfigurationMix(tx, scope.schoolId, sessionId, termId, classSubjectId, config.id);
//     await assertNoPublishedResults(tx, scope.schoolId, sessionId, termId, classSubjectId, studentIds);

//     let synchronizedScores = 0;
//     const synchronizedComponents: string[] = [];
//     const incompleteStudentsByComponent: AutomaticSyncResult["incompleteStudentsByComponent"] = [];
//     const automaticScoreWrites: SubjectComponentScoreWrite[] = [];

//     for (const component of automaticComponents) {
//       const source = component.type === "ASSESSMENT"
//         ? await collectAssessmentComponent(tx, base, component as ComponentRecord, studentIds)
//         : await collectExamComponent(tx, base, component as ComponentRecord, studentIds);

//       synchronizedComponents.push(component.id);
//       if (source.incomplete.length) {
//         incompleteStudentsByComponent.push({
//           gradingComponentId: component.id,
//           componentName: component.name,
//           studentIds: source.incomplete,
//         });
//       }

//       // A previously synchronized score must not survive after one of its
//       // source records becomes incomplete or is withdrawn.
//       if (source.incomplete.length) {
//         await tx.subjectComponentScore.updateMany({
//           where: {
//             schoolId: scope.schoolId,
//             academicSessionId: sessionId,
//             termId,
//             classSubjectId,
//             gradingComponentId: component.id,
//             studentId: { in: source.incomplete },
//             source: "AUTOMATIC",
//             isDeleted: false,
//           },
//           data: { isDeleted: true },
//         });
//       }

//       for (const [studentId, entry] of source.scores) {
//         const values = entry.calculated;
//         automaticScoreWrites.push({
//           schoolId: scope.schoolId,
//           studentId,
//           academicSessionId: sessionId,
//           termId,
//           classSubjectId,
//           gradingComponentId: component.id,
//           componentName: component.name,
//           score: decimal(values.score).toString(),
//           maximumMarks: decimal(values.maximumMarks).toString(),
//           weight: decimal(values.weight).toString(),
//           percentage: decimal(values.percentage).toString(),
//           contribution: decimal(values.contribution).toString(),
//           source: "AUTOMATIC",
//           enteredById: actorUserId,
//           sourceReferences: entry.references as unknown as Prisma.InputJsonValue,
//           syncedAt: new Date(),
//         });
//         synchronizedScores += 1;
//       }
//     }

//     await bulkUpsertSubjectComponentScores(tx, automaticScoreWrites);

//     return {
//       configurationId: config.id,
//       mode: config.entryMode as "AUTOMATIC" | "HYBRID",
//       synchronizedComponents,
//       synchronizedScores,
//       incompleteStudentsByComponent,
//     } satisfies AutomaticSyncResult;
//   }, {
//     isolationLevel: "RepeatableRead",
//     maxWait: 10_000,
//     timeout: 60_000,
//   });

//   return syncResult;
// }
import { randomUUID } from "node:crypto";
import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import { assertAcademicContextWritable, resolveAcademicContext } from "../academics/academic-context/academic-context.service.js";

import { getApplicableGradingConfiguration } from "../grading-configurations/grading-configurations.service.js";
import type { VerifiedAcademicScope } from "./result-entry.types.js";
import type {
  AutomaticSyncResult,
  ResultEntrySheet,
  ResultEntrySheetQueryInput,
  SaveResultEntrySheetInput,
} from "./result-entry.types.js";

const configurationInclude = {
  components: {
    where: { isDeleted: false },
    orderBy: [{ sequence: "asc" }, { createdAt: "asc" }],
  },
  gradeBands: {
    where: { isDeleted: false },
    orderBy: [{ sequence: "asc" }, { minimumScore: "asc" }],
  },
} satisfies Prisma.GradingConfigurationInclude;

type RawConfiguration = Prisma.GradingConfigurationGetPayload<{
  include: typeof configurationInclude;
}>;
type Tx = Prisma.TransactionClient;
type BaseContext = Awaited<ReturnType<typeof loadBaseContext>>;
type ComponentRecord = RawConfiguration["components"][number];

type ConfigurationLike = {
  id: string;
  name: string;
  status: "ACTIVE" | "ARCHIVED" | "DRAFT";
  entryMode: "AUTOMATIC" | "MANUAL" | "HYBRID";
  academicSessionId: string;
  termId: string | null;
  components: Array<{
    id: string;
    name: string;
    type: "ASSESSMENT" | "EXAM";
    maximumMarks: unknown;
    weight: unknown;
    sequence: number;
    isDeleted?: boolean;
  }>;
  gradeBands: Array<{
    id: string;
    minimumScore: unknown;
    maximumScore: unknown;
    grade: string;
    remark: string;
    sequence: number;
    isDeleted?: boolean;
  }>;
};

export class ResultEntryRepositoryError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultEntryRepositoryError";
  }
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function decimal(value: number): Prisma.Decimal {
  return new Prisma.Decimal(value.toFixed(2));
}

type SubjectComponentScoreWrite = {
  schoolId: string;
  studentId: string;
  academicSessionId: string;
  termId: string;
  classSubjectId: string;
  gradingComponentId: string;
  componentName: string;
  score: string;
  maximumMarks: string;
  weight: string;
  percentage: string;
  contribution: string;
  source: "MANUAL" | "AUTOMATIC";
  enteredById: string;
  sourceReferences: Prisma.InputJsonValue | null;
  syncedAt: Date | null;
};

// PostgreSQL allows at most 65,535 bind parameters per statement. Keeping
// batches at 250 rows leaves ample room for the 17 bound values per score.
const SUBJECT_COMPONENT_SCORE_BATCH_SIZE = 250;

async function bulkUpsertSubjectComponentScores(
  tx: Tx,
  entries: readonly SubjectComponentScoreWrite[],
): Promise<void> {
  if (entries.length === 0) return;

  for (let offset = 0; offset < entries.length; offset += SUBJECT_COMPONENT_SCORE_BATCH_SIZE) {
    const batch = entries.slice(offset, offset + SUBJECT_COMPONENT_SCORE_BATCH_SIZE);
    const valueRows = batch.map((entry) => Prisma.sql`(
      ${randomUUID()},
      ${entry.schoolId},
      ${entry.studentId},
      ${entry.academicSessionId},
      ${entry.termId},
      ${entry.classSubjectId},
      ${entry.gradingComponentId},
      ${entry.componentName},
      ${entry.score}::numeric,
      ${entry.maximumMarks}::numeric,
      ${entry.weight}::numeric,
      ${entry.percentage}::numeric,
      ${entry.contribution}::numeric,
      ${entry.source}::"ResultScoreSource",
      ${entry.enteredById},
      ${entry.sourceReferences === null ? null : JSON.stringify(entry.sourceReferences)}::jsonb,
      ${entry.syncedAt},
      false,
      CURRENT_TIMESTAMP,
      CURRENT_TIMESTAMP
    )`);

    await tx.$executeRaw(Prisma.sql`
      INSERT INTO "SubjectComponentScore" (
        "id",
        "schoolId",
        "studentId",
        "academicSessionId",
        "termId",
        "classSubjectId",
        "gradingComponentId",
        "componentName",
        "score",
        "maximumMarks",
        "weight",
        "percentage",
        "contribution",
        "source",
        "enteredById",
        "sourceReferences",
        "syncedAt",
        "isDeleted",
        "createdAt",
        "updatedAt"
      )
      VALUES ${Prisma.join(valueRows, ",")}
      ON CONFLICT (
        "studentId",
        "academicSessionId",
        "termId",
        "classSubjectId",
        "gradingComponentId"
      )
      DO UPDATE SET
        "componentName" = EXCLUDED."componentName",
        "score" = EXCLUDED."score",
        "maximumMarks" = EXCLUDED."maximumMarks",
        "weight" = EXCLUDED."weight",
        "percentage" = EXCLUDED."percentage",
        "contribution" = EXCLUDED."contribution",
        "source" = EXCLUDED."source",
        "enteredById" = EXCLUDED."enteredById",
        "sourceReferences" = EXCLUDED."sourceReferences",
        "syncedAt" = EXCLUDED."syncedAt",
        "isDeleted" = false,
        "updatedAt" = CURRENT_TIMESTAMP
    `);
  }
}

function normalizeConfiguration(configuration: ConfigurationLike) {
  return {
    id: configuration.id,
    name: configuration.name,
    status: configuration.status,
    entryMode: configuration.entryMode,
    academicSessionId: configuration.academicSessionId,
    termId: configuration.termId,
    components: configuration.components
      .filter((component) => !component.isDeleted)
      .sort((a, b) => a.sequence - b.sequence)
      .map((component) => ({
        id: component.id,
        name: component.name,
        type: component.type,
        maximumMarks: Number(component.maximumMarks),
        weight: Number(component.weight),
        sequence: component.sequence,
      })),
    gradeBands: configuration.gradeBands
      .filter((band) => !band.isDeleted)
      .sort((a, b) => a.sequence - b.sequence)
      .map((band) => ({
        id: band.id,
        minimumScore: Number(band.minimumScore),
        maximumScore: Number(band.maximumScore),
        grade: band.grade,
        remark: band.remark,
        sequence: band.sequence,
      })),
  };
}

async function loadBaseContext(
  scope: VerifiedAcademicScope,
  input: ResultEntrySheetQueryInput,
) {
  const academicContext = await resolveAcademicContext({
    schoolId: scope.schoolId,
    ...(scope.campusId ? { campusId: scope.campusId } : {}),
    ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
    ...(input.termId ? { termId: input.termId } : {}),
    requireTerm: true,
  });

  const term = academicContext.term;
  if (!term || !academicContext.termId) {
    throw new ResultEntryRepositoryError("An academic term is required for result entry.", 409);
  }

  const classSubject = await prisma.classSubject.findFirst({
    where: {
      id: input.classSubjectId,
      schoolId: scope.schoolId,
    },
    select: {
      id: true,
      schoolId: true,
      classId: true,
      programId: true,
      isActive: true,
      isDeleted: true,
      class: { select: { id: true, name: true, isActive: true, isDeleted: true } },
      subject: { select: { id: true, name: true, code: true, isActive: true, isDeleted: true } },
    },
  });

  if (!classSubject) {
    throw new ResultEntryRepositoryError("Class subject was not found for this school.", 404);
  }

  const enrollments = await prisma.enrollment.findMany({
    where: {
      classId: classSubject.classId,
      programId: classSubject.programId,
      academicSessionId: academicContext.academicSessionId,
      isDeleted: false,
      OR: [{ termId: academicContext.termId }, { termId: null }],
      student: {
        schoolId: scope.schoolId,
        isDeleted: false,
      },
      section: { classId: classSubject.classId },
    },
    select: {
      termId: true,
      status: true,
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          middleName: true,
          lastName: true,
          status: true,
        },
      },
      section: { select: { id: true, name: true } },
    },
    orderBy: [
      { student: { lastName: "asc" } },
      { student: { firstName: "asc" } },
      { student: { admissionNumber: "asc" } },
    ],
  });

  // Prefer a term-specific enrollment over a session-wide enrollment for the
  // same student. Historical enrollments are not filtered by current status.
  const enrollmentByStudent = new Map<string, (typeof enrollments)[number]>();
  for (const enrollment of enrollments) {
    const existing = enrollmentByStudent.get(enrollment.student.id);
    if (!existing || (existing.termId === null && enrollment.termId === academicContext.termId)) {
      enrollmentByStudent.set(enrollment.student.id, enrollment);
    }
  }

  return {
    academicContext,
    classSubject,
    term,
    enrollments: [...enrollmentByStudent.values()],
  };
}

async function loadConfigurationById(
  scope: VerifiedAcademicScope,
  base: BaseContext,
  configurationId: string,
): Promise<RawConfiguration | null> {
  return prisma.gradingConfiguration.findFirst({
    where: {
      id: configurationId,
      schoolId: scope.schoolId,
      academicSessionId: base.academicContext.academicSessionId,
      OR: [
        { termId: base.academicContext.termId },
        { termId: null },
      ],
      isDeleted: false,
      ...(scope.campusId
        ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
        : {}),
    },
    include: configurationInclude,
  });
}

async function loadArchivedConfigurationForPeriod(
  scope: VerifiedAcademicScope,
  base: BaseContext,
): Promise<RawConfiguration | null> {
  const commonWhere = {
    schoolId: scope.schoolId,
    academicSessionId: base.academicContext.academicSessionId,
    status: "ARCHIVED" as const,
    isDeleted: false,
    ...(scope.campusId
      ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
      : {}),
  };

  const termConfigurations = await prisma.gradingConfiguration.findMany({
    where: { ...commonWhere, termId: base.academicContext.termId },
    include: configurationInclude,
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    take: 2,
  });
  // More than one archived configuration is not a reason to hide the entire
  // entry sheet. Students with saved references can still be grouped by their
  // exact configuration; students without a reference will be isolated for review.
  if (termConfigurations.length > 1) return null;
  if (termConfigurations[0]) return termConfigurations[0];

  const sessionConfigurations = await prisma.gradingConfiguration.findMany({
    where: { ...commonWhere, termId: null },
    include: configurationInclude,
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    take: 2,
  });
  if (sessionConfigurations.length > 1) return null;
  return sessionConfigurations[0] ?? null;
}

async function loadResultEntryContext(
  scope: VerifiedAcademicScope,
  input: ResultEntrySheetQueryInput,
) {
  const base = await loadBaseContext(scope, input);
  const studentIds = base.enrollments.map(({ student }) => student.id);
  const [scores, subjectResults, activeRaw] = await Promise.all([
    studentIds.length
      ? prisma.subjectComponentScore.findMany({
          where: {
            schoolId: scope.schoolId,
            academicSessionId: base.academicContext.academicSessionId,
            termId: base.academicContext.termId!,
            classSubjectId: base.classSubject.id,
            studentId: { in: studentIds },
            isDeleted: false,
          },
          select: {
            studentId: true,
            gradingComponentId: true,
            score: true,
            maximumMarks: true,
            weight: true,
            percentage: true,
            contribution: true,
            source: true,
            gradingComponent: { select: { configurationId: true } },
          },
        })
      : Promise.resolve([]),
    studentIds.length
      ? prisma.subjectResult.findMany({
          where: {
            schoolId: scope.schoolId,
            academicSessionId: base.academicContext.academicSessionId,
            termId: base.academicContext.termId!,
            classSubjectId: base.classSubject.id,
            studentId: { in: studentIds },
            isDeleted: false,
          },
          select: {
            id: true,
            studentId: true,
            status: true,
            gradingConfigurationId: true,
            assessmentPercentage: true,
            assessmentContribution: true,
            examPercentage: true,
            examContribution: true,
            finalPercentage: true,
            grade: true,
            remark: true,
            publishedAt: true,
            position: true,
          },
        })
      : Promise.resolve([]),
    getApplicableGradingConfiguration(scope, {
      academicSessionId: base.academicContext.academicSessionId,
      termId: base.academicContext.termId!,
    }),
  ]);

  // A published subject batch stores the configuration ID used at publication
  // time. It is a reliable recovery source for legacy SubjectResult rows whose
  // own gradingConfigurationId is null, but only when the published batch mapping
  // is unique and belongs to this exact class subject and academic period.
  const publishedBatchItems = subjectResults.length
    ? await prisma.resultPublicationBatchItem.findMany({
        where: {
          schoolId: scope.schoolId,
          subjectResultId: {
            in: subjectResults
              .map((result) => result.id)
              .filter((id): id is string => typeof id === "string" && id.length > 0),
          },
          batch: {
            is: {
              schoolId: scope.schoolId,
              academicSessionId: base.academicContext.academicSessionId,
              termId: base.academicContext.termId!,
              classId: base.classSubject.classId,
              classSubjectId: base.classSubject.id,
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
  for (const item of publishedBatchItems) {
    if (!item.subjectResultId) continue;
    const ids = publishedBatchConfigurationIdsByResultId.get(item.subjectResultId) ?? new Set<string>();
    ids.add(item.batch.gradingConfigurationId);
    publishedBatchConfigurationIdsByResultId.set(item.subjectResultId, ids);
  }

  const configurationCatalog = new Map<string, RawConfiguration>();
  const activeConfiguration = activeRaw
    ? (activeRaw as unknown as RawConfiguration)
    : null;
  if (activeConfiguration) {
    configurationCatalog.set(activeConfiguration.id, activeConfiguration);
  }

  const referencedConfigurationIds = new Set<string>();
  for (const score of scores) {
    referencedConfigurationIds.add(score.gradingComponent.configurationId);
  }
  for (const result of subjectResults) {
    if (result.gradingConfigurationId) {
      referencedConfigurationIds.add(result.gradingConfigurationId);
    }
  }
  for (const configurationIds of publishedBatchConfigurationIdsByResultId.values()) {
    for (const configurationId of configurationIds) {
      referencedConfigurationIds.add(configurationId);
    }
  }

  // Load every configuration actually referenced by saved records. Do not
  // infer a configuration from the newest/active status or mix its columns.
  for (const configurationId of referencedConfigurationIds) {
    if (configurationCatalog.has(configurationId)) continue;
    const historical = await loadConfigurationById(scope, base, configurationId);
    if (historical) configurationCatalog.set(configurationId, historical);
  }

  let defaultConfiguration: RawConfiguration | null = activeConfiguration;
  if (!defaultConfiguration) {
    defaultConfiguration = await loadArchivedConfigurationForPeriod(scope, base);
    if (defaultConfiguration) {
      configurationCatalog.set(defaultConfiguration.id, defaultConfiguration);
    }
  }
  // Never assign unreferenced students to a configuration merely because it
  // happens to be the only one referenced by another student. Without an active
  // configuration or one uniquely archived configuration, that assignment is
  // ambiguous and those rows must be reviewed instead.
  // Do not fail the whole request when the active configuration is absent or
  // historical configuration selection is ambiguous. Known student references
  // are still displayable; unreferenced students will be sent to NEEDS_REVIEW.

  const sourceCounts = new Map<string, number>();
  for (const configuration of configurationCatalog.values()) {
    for (const component of configuration.components.filter((item) => !item.isDeleted)) {
      const count = component.type === "ASSESSMENT"
        ? await prisma.assessment.count({
            where: {
              schoolId: scope.schoolId,
              academicSessionId: base.academicContext.academicSessionId,
              termId: base.academicContext.termId,
              classSubjectId: base.classSubject.id,
              gradingComponentId: component.id,
              status: "PUBLISHED",
              isDeleted: false,
            },
          })
        : await prisma.examSubject.count({
            where: {
              classSubjectId: base.classSubject.id,
              gradingComponentId: component.id,
              isDeleted: false,
              exam: {
                is: {
                  schoolId: scope.schoolId,
                  academicSessionId: base.academicContext.academicSessionId,
                  termId: base.academicContext.termId,
                  publicationStatus: "PUBLISHED",
                  status: { in: ["CLOSED", "PUBLISHED"] },
                  isDeleted: false,
                  sectionId: null,
                  OR: [{ classId: base.classSubject.classId }, { classId: null }],
                },
              },
            },
          });
      sourceCounts.set(`${configuration.id}:${component.id}`, count);
    }
  }

  return {
    ...base,
    scores,
    subjectResults,
    configurationCatalog,
    activeConfiguration,
    defaultConfiguration,
    sourceCounts,
    publishedBatchConfigurationIdsByResultId,
  };
}

function buildEntrySheet(
  context: Awaited<ReturnType<typeof loadResultEntryContext>>,
): ResultEntrySheet {
  const resultByStudent = new Map(
    context.subjectResults.map((result) => [result.studentId, result] as const),
  );
  const scoresByStudent = new Map<string, typeof context.scores>();
  for (const score of context.scores) {
    const current = scoresByStudent.get(score.studentId) ?? [];
    current.push(score);
    scoresByStudent.set(score.studentId, current);
  }

  const writablePeriod =
    context.academicContext.academicSession.isActive &&
    context.term.isActive &&
    context.academicContext.campusIsActive !== false &&
    context.classSubject.isActive &&
    !context.classSubject.isDeleted &&
    context.classSubject.class.isActive &&
    !context.classSubject.class.isDeleted &&
    context.classSubject.subject.isActive &&
    !context.classSubject.subject.isDeleted;

  type GroupBuild = {
    id: string;
    status: "ACTIVE" | "HISTORICAL" | "NEEDS_REVIEW";
    label: string;
    configuration: RawConfiguration | null;
    rows: ResultEntrySheet["rows"];
    readOnlyReason: string | null;
  };

  const groups = new Map<string, GroupBuild>();
  const ensureConfigurationGroup = (configuration: RawConfiguration): GroupBuild => {
    const normalized = normalizeConfiguration(configuration as unknown as ConfigurationLike);
    const isActive = Boolean(
      context.activeConfiguration &&
      context.activeConfiguration.id === configuration.id &&
      configuration.status === "ACTIVE",
    );
    const existing = groups.get(configuration.id);
    if (existing) return existing;
    const group: GroupBuild = {
      id: configuration.id,
      status: isActive ? "ACTIVE" : "HISTORICAL",
      label: normalized.name,
      configuration,
      rows: [],
      readOnlyReason: isActive
        ? null
        : "These records belong to a previous grading configuration. They are shown using their original component definitions and cannot be edited from the current entry sheet.",
    };
    groups.set(configuration.id, group);
    return group;
  };

  // Keep the current configuration group available even when it has no saved
  // scores yet, so unentered students can still be entered under the active setup.
  if (context.defaultConfiguration) {
    ensureConfigurationGroup(context.defaultConfiguration);
  }

  const reviewGroup: GroupBuild = {
    id: "needs-review",
    status: "NEEDS_REVIEW",
    label: "Configuration review required",
    configuration: null,
    rows: [],
    readOnlyReason: "Some records for an individual student reference multiple, unknown or deleted grading components. Those records are isolated here and must be reviewed before any edit.",
  };

  for (const enrollment of context.enrollments) {
    const studentId = enrollment.student.id;
    const studentScores = scoresByStudent.get(studentId) ?? [];
    const result = resultByStudent.get(studentId);
    const referencedIds = new Set<string>(
      studentScores.map((score) => score.gradingComponent.configurationId),
    );
    const publishedBatchConfigurationIds = result
      ? context.publishedBatchConfigurationIdsByResultId.get(result.id) ?? new Set<string>()
      : new Set<string>();
    const resolvedResultConfigurationId = result?.gradingConfigurationId ??
      (result?.status === "PUBLISHED" && publishedBatchConfigurationIds.size === 1
        ? [...publishedBatchConfigurationIds][0]
        : null);

    let configuration: RawConfiguration | null = null;
    let configurationIssue: string | null = null;
    if (publishedBatchConfigurationIds.size > 1) {
      configurationIssue = "More than one published subject-result batch points to different grading configurations for this student.";
    } else if (
      result?.gradingConfigurationId &&
      publishedBatchConfigurationIds.size === 1 &&
      !publishedBatchConfigurationIds.has(result.gradingConfigurationId)
    ) {
      configurationIssue = "The subject result and its published batch history identify different grading configurations.";
    } else if (result && !resolvedResultConfigurationId) {
      configurationIssue = "The saved subject result has no grading-configuration reference, and published history does not provide one unique reference.";
    } else if (resolvedResultConfigurationId) {
      referencedIds.add(resolvedResultConfigurationId);
    }

    if (!configurationIssue && referencedIds.size > 1) {
      configurationIssue = "This student's saved scores and/or subject result reference more than one grading configuration.";
    }
    if (!configurationIssue) {
      const referencedId = [...referencedIds][0];
      configuration = referencedId
        ? context.configurationCatalog.get(referencedId) ?? null
        : context.defaultConfiguration;

      if (!configuration) {
        configurationIssue = referencedId
          ? "The grading configuration referenced by this student's records could not be found."
          : "No active or uniquely identifiable historical grading configuration is available for this student.";
      } else {
        const componentIds = new Set(
          configuration.components.filter((component) => !component.isDeleted).map((component) => component.id),
        );
        const hasUnmappedScore = studentScores.some(
          (score) => !componentIds.has(score.gradingComponentId),
        );
        if (hasUnmappedScore) {
          configurationIssue = "At least one saved score points to a deleted or unavailable component in this grading configuration.";
          configuration = null;
        }
      }
    }

    const buildRow = (
      rowConfiguration: RawConfiguration | null,
      issue: string | null,
    ): ResultEntrySheet["rows"][number] => {
      const published = result?.status === "PUBLISHED";
      if (!rowConfiguration || issue) {
        return {
          student: enrollment.student,
          section: enrollment.section,
          enrollmentStatus: enrollment.status,
          gradingConfigurationId: resolvedResultConfigurationId ?? [...referencedIds][0] ?? null,
          configurationIssue: issue,
          components: [],
          existingResult: result
            ? {
                assessmentPercentage: Number(result.assessmentPercentage),
                assessmentContribution: Number(result.assessmentContribution),
                examPercentage: Number(result.examPercentage),
                examContribution: Number(result.examContribution),
                finalPercentage: Number(result.finalPercentage),
                grade: result.grade,
                remark: result.remark,
                position: result.position,
                publishedAt: result.publishedAt?.toISOString() ?? null,
                gradingConfigurationId: resolvedResultConfigurationId,
              }
            : null,
          resultStatus: (result?.status as "DRAFT" | "PUBLISHED" | undefined) ?? null,
          isComplete: Boolean(published),
          canEdit: false,
        };
      }

      const normalized = normalizeConfiguration(rowConfiguration as unknown as ConfigurationLike);
      const componentRows = normalized.components.map((component) => {
        const saved = studentScores.find(
          (score) => score.gradingComponentId === component.id,
        );
        return {
          gradingComponentId: component.id,
          score: saved ? Number(saved.score) : null,
          maximumMarks: saved ? Number(saved.maximumMarks) : component.maximumMarks,
          weight: saved ? Number(saved.weight) : component.weight,
          percentage: saved ? Number(saved.percentage) : null,
          contribution: saved ? Number(saved.contribution) : null,
          source: saved ? (saved.source as "MANUAL" | "AUTOMATIC") : null,
        };
      });
      const rowMatchesActive = Boolean(
        context.activeConfiguration &&
        rowConfiguration.id === context.activeConfiguration.id &&
        rowConfiguration.status === "ACTIVE",
      );
      const canEdit = writablePeriod && rowMatchesActive && !published &&
        enrollment.status === "ACTIVE" && enrollment.student.status === "ACTIVE";

      return {
        student: enrollment.student,
        section: enrollment.section,
        enrollmentStatus: enrollment.status,
        gradingConfigurationId: rowConfiguration.id,
        configurationIssue: null,
        components: componentRows,
        existingResult: result
          ? {
              assessmentPercentage: Number(result.assessmentPercentage),
              assessmentContribution: Number(result.assessmentContribution),
              examPercentage: Number(result.examPercentage),
              examContribution: Number(result.examContribution),
              finalPercentage: Number(result.finalPercentage),
              grade: result.grade,
              remark: result.remark,
              position: result.position,
              publishedAt: result.publishedAt?.toISOString() ?? null,
              gradingConfigurationId: result.gradingConfigurationId,
            }
          : null,
        resultStatus: (result?.status as "DRAFT" | "PUBLISHED" | undefined) ?? null,
        isComplete: published || (componentRows.length > 0 && componentRows.every((component) => component.score !== null)),
        canEdit,
      };
    };

    if (configurationIssue || !configuration) {
      reviewGroup.rows.push(buildRow(null, configurationIssue ?? "Unable to identify this student's grading configuration."));
    } else {
      ensureConfigurationGroup(configuration).rows.push(buildRow(configuration, null));
    }
  }

  const toGroupDto = (group: GroupBuild): ResultEntrySheet["configurationGroups"][number] => {
    const normalized = group.configuration
      ? normalizeConfiguration(group.configuration as unknown as ConfigurationLike)
      : null;
    const components = normalized?.components.map((component) => ({
      ...component,
      entrySource:
        normalized.entryMode === "MANUAL" ||
        (normalized.entryMode === "HYBRID" && component.type === "ASSESSMENT")
          ? "MANUAL" as const
          : "AUTOMATIC" as const,
      mappedSourceCount: context.sourceCounts.get(`${normalized.id}:${component.id}`) ?? 0,
    })) ?? [];
    const groupIsWritable = group.status === "ACTIVE" && writablePeriod &&
      Boolean(group.configuration && group.configuration.status === "ACTIVE");
    const rows = group.rows;
    return {
      id: group.id,
      status: group.status,
      label: group.label,
      gradingConfiguration: normalized
        ? {
            id: normalized.id,
            name: normalized.name,
            status: normalized.status as "ACTIVE" | "ARCHIVED" | "DRAFT",
            entryMode: normalized.entryMode,
            components,
            gradeBands: normalized.gradeBands,
          }
        : null,
      isWritable: groupIsWritable,
      readOnlyReason: groupIsWritable ? null : group.readOnlyReason,
      rows,
      summary: {
        totalStudents: rows.length,
        completeEntries: rows.filter((row) => row.isComplete).length,
        incompleteEntries: rows.filter((row) => !row.isComplete).length,
        publishedResults: rows.filter((row) => row.resultStatus === "PUBLISHED").length,
      },
    };
  };

  const configurationGroups = [...groups.values()]
    .sort((a, b) => {
      if (a.status === "ACTIVE" && b.status !== "ACTIVE") return -1;
      if (b.status === "ACTIVE" && a.status !== "ACTIVE") return 1;
      return a.label.localeCompare(b.label);
    })
    .map(toGroupDto);
  if (reviewGroup.rows.length) configurationGroups.push(toGroupDto(reviewGroup));

  const activeOrDefaultGroup = configurationGroups.find((group) => group.status === "ACTIVE")
    ?? (context.defaultConfiguration
      ? configurationGroups.find((group) => group.gradingConfiguration?.id === context.defaultConfiguration?.id)
      : undefined)
    ?? configurationGroups.find((group) => group.gradingConfiguration !== null)
    ?? configurationGroups[0];
  const allRows = configurationGroups.flatMap((group) => group.rows);
  const fallbackConfiguration = activeOrDefaultGroup?.gradingConfiguration ??
    (context.defaultConfiguration
      ? (() => {
          const normalized = normalizeConfiguration(context.defaultConfiguration as unknown as ConfigurationLike);
          return {
            id: normalized.id,
            name: normalized.name,
            status: normalized.status as "ACTIVE" | "ARCHIVED" | "DRAFT",
            entryMode: normalized.entryMode,
            components: [],
            gradeBands: normalized.gradeBands,
          };
        })()
      : {
          id: "unresolved",
          name: "Configuration review required",
          status: "ARCHIVED" as const,
          entryMode: "MANUAL" as const,
          components: [],
          gradeBands: [],
        });

  return {
    classSubject: {
      id: context.classSubject.id,
      classId: context.classSubject.classId,
      programId: context.classSubject.programId,
      subject: context.classSubject.subject,
      class: context.classSubject.class,
    },
    academicSession: {
      id: context.academicContext.academicSessionId,
      name: context.academicContext.academicSessionName,
      isActive: context.academicContext.academicSession.isActive,
    },
    term: {
      id: context.term.id,
      name: context.term.name,
      sequence: context.term.sequence,
      isActive: context.term.isActive,
    },
    // Compatibility defaults point only to the active/default group. The new
    // frontend reads configurationGroups and never renders mixed layouts.
    gradingConfiguration: fallbackConfiguration,
    isWritable: Boolean(activeOrDefaultGroup?.isWritable),
    rows: activeOrDefaultGroup?.rows ?? [],
    configurationGroups,
    summary: {
      totalStudents: allRows.length,
      completeEntries: allRows.filter((row) => row.isComplete).length,
      incompleteEntries: allRows.filter((row) => !row.isComplete).length,
      publishedResults: allRows.filter((row) => row.resultStatus === "PUBLISHED").length,
    },
  };
}

export async function getResultEntrySheetRepository(
  scope: VerifiedAcademicScope,
  input: ResultEntrySheetQueryInput,
): Promise<ResultEntrySheet> {
  const context = await loadResultEntryContext(scope, input);
  return buildEntrySheet(context);
}

async function lockAcademicPeriodForWrite(
  tx: Tx,
  scope: VerifiedAcademicScope,
  academicSessionId: string,
  termId: string,
) {
  const sessions = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
    SELECT "id", "isActive"
    FROM "AcademicSession"
    WHERE "id" = ${academicSessionId}
      AND "schoolId" = ${scope.schoolId}
      AND "isDeleted" = false
    FOR SHARE
  `);
  if (!sessions[0]) {
    throw new ResultEntryRepositoryError("The selected academic session was not found.", 404);
  }
  if (!sessions[0].isActive) {
    throw new ResultEntryRepositoryError("Historical academic sessions are read-only.", 409);
  }

  const terms = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
    SELECT "id", "isActive"
    FROM "Term"
    WHERE "id" = ${termId}
      AND "academicSessionId" = ${academicSessionId}
      AND "isDeleted" = false
    FOR SHARE
  `);
  if (!terms[0]) {
    throw new ResultEntryRepositoryError("The selected term was not found in this session.", 404);
  }
  if (!terms[0].isActive) {
    throw new ResultEntryRepositoryError("Historical academic terms are read-only.", 409);
  }

  if (scope.campusId) {
    const campuses = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
      SELECT "id", "isActive"
      FROM "Campus"
      WHERE "id" = ${scope.campusId}
        AND "schoolId" = ${scope.schoolId}
        AND "isDeleted" = false
      FOR SHARE
    `);
    if (!campuses[0]) {
      throw new ResultEntryRepositoryError("The selected campus was not found.", 404);
    }
    if (!campuses[0].isActive) {
      throw new ResultEntryRepositoryError("Inactive campuses are read-only.", 409);
    }
  }
}

async function lockActiveConfiguration(tx: Tx, schoolId: string, configurationId: string) {
  const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "GradingConfiguration"
    WHERE "id" = ${configurationId}
      AND "schoolId" = ${schoolId}
      AND "status" = 'ACTIVE'
      AND "isDeleted" = false
    FOR SHARE
  `);
  if (!rows[0]) {
    throw new ResultEntryRepositoryError(
      "The grading configuration is no longer active. Refresh the entry sheet before saving.",
      409,
    );
  }
}

async function assertNoPublishedResults(
  tx: Tx,
  schoolId: string,
  academicSessionId: string,
  termId: string,
  classSubjectId: string,
  studentIds: string[],
) {
  if (!studentIds.length) return;
  const published = await tx.subjectResult.findFirst({
    where: {
      schoolId,
      academicSessionId,
      termId,
      classSubjectId,
      studentId: { in: studentIds },
      status: "PUBLISHED",
      isDeleted: false,
    },
    select: { studentId: true },
  });
  if (published) {
    throw new ResultEntryRepositoryError(
      "Published results cannot be changed from the entry sheet. Use the result-amendment workflow.",
      409,
    );
  }
}

async function assertNoConfigurationMix(
  tx: Tx,
  schoolId: string,
  academicSessionId: string,
  termId: string,
  classSubjectId: string,
  configurationId: string,
  studentIds: string[],
) {
  if (studentIds.length === 0) return;
  const [scores, subjectResult] = await Promise.all([
    tx.subjectComponentScore.findFirst({
      where: {
        schoolId,
        academicSessionId,
        termId,
        classSubjectId,
        studentId: { in: studentIds },
        isDeleted: false,
        gradingComponent: { is: { configurationId: { not: configurationId } } },
      },
      select: { id: true },
    }),
    tx.subjectResult.findFirst({
      where: {
        schoolId,
        academicSessionId,
        termId,
        classSubjectId,
        studentId: { in: studentIds },
        isDeleted: false,
        OR: [
          { gradingConfigurationId: null },
          { gradingConfigurationId: { not: configurationId } },
        ],
      },
      select: { id: true },
    }),
  ]);

  if (scores || subjectResult) {
    throw new ResultEntryRepositoryError(
      "Existing component scores or subject results belong to another or unknown grading configuration. The period's configuration must not be changed after result entry or calculation has started.",
      409,
    );
  }
}

async function assertStudentsRemainActivelyEnrolled(
  tx: Tx,
  input: {
    schoolId: string;
    academicSessionId: string;
    termId: string;
    classId: string;
    programId: string | null;
    studentIds: string[];
  },
): Promise<void> {
  if (!input.studentIds.length) return;

  const enrollments = await tx.enrollment.findMany({
    where: {
      studentId: { in: input.studentIds },
      academicSessionId: input.academicSessionId,
      classId: input.classId,
      programId: input.programId,
      status: "ACTIVE",
      isDeleted: false,
      OR: [{ termId: input.termId }, { termId: null }],
      student: {
        schoolId: input.schoolId,
        status: "ACTIVE",
        isDeleted: false,
      },
    },
    select: { studentId: true },
  });

  const activeStudentIds = new Set(enrollments.map((item) => item.studentId));
  const invalidStudentIds = input.studentIds.filter((id) => !activeStudentIds.has(id));
  if (invalidStudentIds.length) {
    throw new ResultEntryRepositoryError(
      "One or more students are no longer actively enrolled in this class, academic session and term. Refresh the entry sheet before saving.",
      409,
    );
  }
}

export async function saveResultEntrySheetRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: SaveResultEntrySheetInput,
) {
  const base = await loadBaseContext(scope, input);
  assertAcademicContextWritable(base.academicContext, { requireTerm: true });

  if (
    !base.classSubject.isActive ||
    base.classSubject.isDeleted ||
    !base.classSubject.class.isActive ||
    base.classSubject.class.isDeleted ||
    !base.classSubject.subject.isActive ||
    base.classSubject.subject.isDeleted
  ) {
    throw new ResultEntryRepositoryError("Inactive classes or subjects cannot receive new result entries.", 409);
  }

  const configuration = await getApplicableGradingConfiguration(scope, {
    academicSessionId: base.academicContext.academicSessionId,
    termId: base.academicContext.termId!,
  });
  if (!configuration || configuration.status !== "ACTIVE") {
    throw new ResultEntryRepositoryError(
      "An active grading configuration is required before entering marks.",
      409,
    );
  }
  const config = configuration as unknown as ConfigurationLike;

  if (config.entryMode === "AUTOMATIC") {
    throw new ResultEntryRepositoryError(
      "This configuration uses AUTOMATIC entry. Populate its marks from the linked assessment and examination records instead.",
      409,
    );
  }

  const enrolledById = new Map(base.enrollments.map((enrollment) => [enrollment.student.id, enrollment]));
  const componentById = new Map(config.components.map((component) => [component.id, component] as const));
  const submittedStudentIds = input.rows.map((row) => row.studentId);

  for (const row of input.rows) {
    const enrollment = enrolledById.get(row.studentId);
    if (
      !enrollment ||
      enrollment.status !== "ACTIVE" ||
      enrollment.student.status !== "ACTIVE"
    ) {
      throw new ResultEntryRepositoryError(
        "Every submitted student must have an active enrollment in this class, session and term.",
        400,
      );
    }

    for (const item of row.components) {
      const component = componentById.get(item.gradingComponentId);
      if (!component) {
        throw new ResultEntryRepositoryError(
          "A submitted component does not belong to the active grading configuration.",
          400,
        );
      }
      if (config.entryMode === "HYBRID" && component.type === "EXAM") {
        throw new ResultEntryRepositoryError(
          "In HYBRID mode, assessment components are entered manually; the examination component is populated from published examination results.",
          400,
        );
      }
      if (item.score !== null && item.score > Number(component.maximumMarks)) {
        throw new ResultEntryRepositoryError(
          `${component.name} cannot exceed ${Number(component.maximumMarks)} marks.`,
          400,
        );
      }
    }
  }

  const sessionId = base.academicContext.academicSessionId;
  const termId = base.academicContext.termId!;

  await prisma.$transaction(async (tx) => {
    await lockAcademicPeriodForWrite(tx, scope, sessionId, termId);
    await assertStudentsRemainActivelyEnrolled(tx, {
      schoolId: scope.schoolId,
      academicSessionId: sessionId,
      termId,
      classId: base.classSubject.classId,
      programId: base.classSubject.programId,
      studentIds: submittedStudentIds,
    });
    await lockActiveConfiguration(tx, scope.schoolId, config.id);
    await assertNoConfigurationMix(
      tx,
      scope.schoolId,
      sessionId,
      termId,
      base.classSubject.id,
      config.id,
      submittedStudentIds,
    );
    await assertNoPublishedResults(
      tx,
      scope.schoolId,
      sessionId,
      termId,
      base.classSubject.id,
      submittedStudentIds,
    );

    // A single entry-sheet save may contain thousands of cells. Keep the
    // last submitted operation for each student/component pair, then apply
    // clears in grouped updateMany calls and scores in batched SQL upserts.
    const operationsByStudentComponent = new Map<
      string,
      {
        studentId: string;
        gradingComponentId: string;
        write: SubjectComponentScoreWrite | null;
      }
    >();

    for (const row of input.rows) {
      for (const item of row.components) {
        const component = componentById.get(item.gradingComponentId)!;
        const operationKey = `${row.studentId}:${component.id}`;

        if (item.score === null) {
          operationsByStudentComponent.set(operationKey, {
            studentId: row.studentId,
            gradingComponentId: component.id,
            write: null,
          });
          continue;
        }

        const maximumMarks = Number(component.maximumMarks);
        const weight = Number(component.weight);
        const percentage = round2((item.score / maximumMarks) * 100);
        const contribution = round2((percentage * weight) / 100);

        operationsByStudentComponent.set(operationKey, {
          studentId: row.studentId,
          gradingComponentId: component.id,
          write: {
            schoolId: scope.schoolId,
            studentId: row.studentId,
            academicSessionId: sessionId,
            termId,
            classSubjectId: base.classSubject.id,
            gradingComponentId: component.id,
            componentName: component.name,
            score: decimal(item.score).toString(),
            maximumMarks: decimal(maximumMarks).toString(),
            weight: decimal(weight).toString(),
            percentage: decimal(percentage).toString(),
            contribution: decimal(contribution).toString(),
            source: "MANUAL",
            enteredById: actorUserId,
            sourceReferences: null,
            syncedAt: null,
          },
        });
      }
    }

    const scoreWrites: SubjectComponentScoreWrite[] = [];
    const clearsByComponent = new Map<string, string[]>();

    for (const operation of operationsByStudentComponent.values()) {
      if (operation.write) {
        scoreWrites.push(operation.write);
      } else {
        const studentIds = clearsByComponent.get(operation.gradingComponentId) ?? [];
        studentIds.push(operation.studentId);
        clearsByComponent.set(operation.gradingComponentId, studentIds);
      }
    }

    for (const [gradingComponentId, studentIds] of clearsByComponent) {
      await tx.subjectComponentScore.updateMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: sessionId,
          termId,
          classSubjectId: base.classSubject.id,
          gradingComponentId,
          studentId: { in: studentIds },
          isDeleted: false,
          source: "MANUAL",
        },
        data: { isDeleted: true },
      });
    }

    try {
      await bulkUpsertSubjectComponentScores(tx, scoreWrites);
    } catch (error: unknown) {
      const prismaError =
        typeof error === "object" && error !== null
          ? (error as {
              code?: unknown;
              meta?: unknown;
              clientVersion?: unknown;
              name?: unknown;
            })
          : null;

      console.error("[RESULT_ENTRY_SCORE_BULK_UPSERT_FAILED]", {
        operation: "subjectComponentScore.bulkUpsert",
        errorName:
          error instanceof Error
            ? error.name
            : typeof prismaError?.name === "string"
              ? prismaError.name
              : "UnknownError",
        message: error instanceof Error ? error.message : String(error),
        prismaCode: typeof prismaError?.code === "string" ? prismaError.code : null,
        prismaMeta: prismaError?.meta ?? null,
        prismaClientVersion:
          typeof prismaError?.clientVersion === "string" ? prismaError.clientVersion : null,
        stack: error instanceof Error ? error.stack : null,
        context: {
          schoolId: scope.schoolId,
          actorUserId,
          academicSessionId: sessionId,
          termId,
          classSubjectId: base.classSubject.id,
          scoreCount: scoreWrites.length,
          batchSize: SUBJECT_COMPONENT_SCORE_BATCH_SIZE,
          transactionIsolationLevel: "RepeatableRead",
        },
      });
      throw error;
    }
  }, {
    isolationLevel: "RepeatableRead",
    maxWait: 10_000,
    timeout: 60_000,
  });

  return getResultEntrySheetRepository(scope, {
    classSubjectId: input.classSubjectId,
    ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
    ...(input.termId ? { termId: input.termId } : {}),
    ...(input.campusId ? { campusId: input.campusId } : {}),
  });
}

function calculateNormalizedComponentScore(
  scoreSum: number,
  maximumSum: number,
  component: ComponentRecord,
) {
  if (maximumSum <= 0) return null;
  if (!Number.isFinite(scoreSum) || scoreSum < 0 || scoreSum > maximumSum) {
    throw new ResultEntryRepositoryError(
      "The source records contain an invalid aggregate score. Correct the source records before synchronizing.",
      409,
    );
  }
  const percentage = round2((scoreSum / maximumSum) * 100);
  const maximumMarks = Number(component.maximumMarks);
  const weight = Number(component.weight);
  const score = round2((percentage / 100) * maximumMarks);
  const contribution = round2((percentage * weight) / 100);
  return { score, percentage, contribution, maximumMarks, weight };
}

async function collectAssessmentComponent(
  tx: Tx,
  base: BaseContext,
  component: ComponentRecord,
  studentIds: string[],
) {
  const assessments = await tx.assessment.findMany({
    where: {
      schoolId: base.academicContext.schoolId,
      academicSessionId: base.academicContext.academicSessionId,
      termId: base.academicContext.termId,
      classSubjectId: base.classSubject.id,
      gradingComponentId: component.id,
      status: "PUBLISHED",
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      totalMarks: true,
      scores: {
        where: { studentId: { in: studentIds }, isDeleted: false },
        select: { studentId: true, score: true },
      },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  if (!assessments.length) {
    return {
      scores: new Map<string, {
        calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
        references: Array<Record<string, string | number>>;
      }>(),
      incomplete: [...studentIds],
      sourceCount: 0,
    };
  }

  const scores = new Map<string, {
    calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
    references: Array<Record<string, string | number>>;
  }>();
  const incomplete: string[] = [];

  for (const studentId of studentIds) {
    let scoreSum = 0;
    let maximumSum = 0;
    const references: Array<Record<string, string | number>> = [];
    let complete = true;

    for (const assessment of assessments) {
      const studentScore = assessment.scores.find((item) => item.studentId === studentId);
      const maximum = Number(assessment.totalMarks);
      if (!studentScore || maximum <= 0) {
        complete = false;
        break;
      }
      const earned = Number(studentScore.score);
      if (!Number.isFinite(earned) || earned < 0 || earned > maximum) {
        throw new ResultEntryRepositoryError(
          `Assessment ${assessment.name} contains a score outside its 0–${maximum} mark range. Correct the source assessment before synchronizing.`,
          409,
        );
      }
      scoreSum += earned;
      maximumSum += maximum;
      references.push({
        kind: "ASSESSMENT",
        assessmentId: assessment.id,
        assessmentName: assessment.name,
        score: Number(studentScore.score),
        maximumMarks: maximum,
      });
    }

    const calculated = complete
      ? calculateNormalizedComponentScore(scoreSum, maximumSum, component)
      : null;
    if (!calculated) {
      incomplete.push(studentId);
      continue;
    }
    scores.set(studentId, { calculated, references });
  }

  return { scores, incomplete, sourceCount: assessments.length };
}

async function collectExamComponent(
  tx: Tx,
  base: BaseContext,
  component: ComponentRecord,
  studentIds: string[],
) {
  const examSubjects = await tx.examSubject.findMany({
    where: {
      classSubjectId: base.classSubject.id,
      gradingComponentId: component.id,
      isDeleted: false,
      exam: {
        is: {
          schoolId: base.academicContext.schoolId,
          academicSessionId: base.academicContext.academicSessionId,
          termId: base.academicContext.termId,
          publicationStatus: "PUBLISHED",
          status: { in: ["CLOSED", "PUBLISHED"] },
          isDeleted: false,
          sectionId: null,
          OR: [{ classId: base.classSubject.classId }, { classId: null }],
        },
      },
    },
    select: {
      id: true,
      totalMarks: true,
      exam: { select: { id: true, name: true } },
      resultItems: {
        where: { studentId: { in: studentIds }, isDeleted: false },
        select: {
          id: true,
          studentId: true,
          score: true,
          totalMarks: true,
          attempt: { select: { status: true } },
        },
      },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  if (!examSubjects.length) {
    return {
      scores: new Map<string, {
        calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
        references: Array<Record<string, string | number>>;
      }>(),
      incomplete: [...studentIds],
      sourceCount: 0,
    };
  }

  const acceptedAttemptStatuses = new Set(["GRADED", "AUTO_SUBMITTED", "PUBLISHED"]);
  const scores = new Map<string, {
    calculated: { score: number; percentage: number; contribution: number; maximumMarks: number; weight: number };
    references: Array<Record<string, string | number>>;
  }>();
  const incomplete: string[] = [];

  for (const studentId of studentIds) {
    let scoreSum = 0;
    let maximumSum = 0;
    const references: Array<Record<string, string | number>> = [];
    let complete = true;

    for (const examSubject of examSubjects) {
      const result = examSubject.resultItems.find((item) => {
        if (item.studentId !== studentId) return false;
        return !item.attempt || acceptedAttemptStatuses.has(item.attempt.status);
      });
      const maximum = Number(result?.totalMarks ?? 0);
      const paperMaximum = Number(examSubject.totalMarks);
      if (!result || maximum <= 0 || paperMaximum <= 0) {
        complete = false;
        break;
      }
      if (Math.abs(maximum - paperMaximum) > 0.01) {
        throw new ResultEntryRepositoryError(
          `The saved result maximum for examination ${examSubject.exam.name} no longer matches its paper maximum. Review the examination result before synchronizing.`,
          409,
        );
      }
      const earned = Number(result.score);
      if (!Number.isFinite(earned) || earned < 0 || earned > maximum) {
        throw new ResultEntryRepositoryError(
          `Examination ${examSubject.exam.name} contains a score outside its 0–${maximum} mark range. Correct the examination result before synchronizing.`,
          409,
        );
      }
      scoreSum += earned;
      maximumSum += maximum;
      references.push({
        kind: "EXAM",
        examId: examSubject.exam.id,
        examName: examSubject.exam.name,
        examSubjectId: examSubject.id,
        resultItemId: result.id,
        score: Number(result.score),
        maximumMarks: maximum,
      });
    }

    const calculated = complete
      ? calculateNormalizedComponentScore(scoreSum, maximumSum, component)
      : null;
    if (!calculated) {
      incomplete.push(studentId);
      continue;
    }
    scores.set(studentId, { calculated, references });
  }

  return { scores, incomplete, sourceCount: examSubjects.length };
}

export async function synchronizeAutomaticScoresRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: ResultEntrySheetQueryInput,
): Promise<AutomaticSyncResult> {
  const base = await loadBaseContext(scope, input);
  assertAcademicContextWritable(base.academicContext, { requireTerm: true });

  if (
    !base.classSubject.isActive ||
    base.classSubject.isDeleted ||
    !base.classSubject.class.isActive ||
    base.classSubject.class.isDeleted ||
    !base.classSubject.subject.isActive ||
    base.classSubject.subject.isDeleted
  ) {
    throw new ResultEntryRepositoryError("Inactive classes or subjects cannot receive new result entries.", 409);
  }

  const configuration = await getApplicableGradingConfiguration(scope, {
    academicSessionId: base.academicContext.academicSessionId,
    termId: base.academicContext.termId!,
  });
  if (!configuration || configuration.status !== "ACTIVE") {
    throw new ResultEntryRepositoryError("An active grading configuration is required to synchronize scores.", 409);
  }
  const config = configuration as unknown as ConfigurationLike;

  if (config.entryMode === "MANUAL") {
    throw new ResultEntryRepositoryError(
      "MANUAL mode does not synchronize source records. Enter all components through the result-entry sheet.",
      409,
    );
  }

  const automaticComponents = config.components.filter((component) =>
    config.entryMode === "AUTOMATIC" || component.type === "EXAM",
  );
  if (!automaticComponents.length) {
    throw new ResultEntryRepositoryError("No components are configured for automatic synchronization.", 409);
  }

  const writableEnrollments = base.enrollments.filter(
    (enrollment) => enrollment.status === "ACTIVE" && enrollment.student.status === "ACTIVE",
  );
  const studentIds = writableEnrollments.map(({ student }) => student.id);
  if (!studentIds.length) {
    throw new ResultEntryRepositoryError(
      "There are no actively enrolled students to synchronize for this class, session and term.",
      409,
    );
  }

  const sessionId = base.academicContext.academicSessionId;
  const termId = base.academicContext.termId!;
  const classSubjectId = base.classSubject.id;

  const syncResult = await prisma.$transaction(async (tx) => {
    await lockAcademicPeriodForWrite(tx, scope, sessionId, termId);
    await lockActiveConfiguration(tx, scope.schoolId, config.id);

    const [existingScores, existingResults] = await Promise.all([
      tx.subjectComponentScore.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: sessionId,
          termId,
          classSubjectId,
          studentId: { in: studentIds },
          isDeleted: false,
        },
        select: {
          studentId: true,
          gradingComponent: { select: { configurationId: true } },
        },
      }),
      tx.subjectResult.findMany({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: sessionId,
          termId,
          classSubjectId,
          studentId: { in: studentIds },
          isDeleted: false,
        },
        select: { studentId: true, status: true, gradingConfigurationId: true },
      }),
    ]);

    const referencedByStudent = new Map<string, Set<string>>();
    const blockedStudentIds = new Set<string>();
    for (const score of existingScores) {
      const ids = referencedByStudent.get(score.studentId) ?? new Set<string>();
      ids.add(score.gradingComponent.configurationId);
      referencedByStudent.set(score.studentId, ids);
    }
    for (const result of existingResults) {
      if (result.status === "PUBLISHED" || !result.gradingConfigurationId) {
        blockedStudentIds.add(result.studentId);
      } else {
        const ids = referencedByStudent.get(result.studentId) ?? new Set<string>();
        ids.add(result.gradingConfigurationId);
        referencedByStudent.set(result.studentId, ids);
      }
    }

    const eligibleStudentIds = studentIds.filter((studentId) => {
      if (blockedStudentIds.has(studentId)) return false;
      const ids = referencedByStudent.get(studentId) ?? new Set<string>();
      return ids.size <= 1 && (ids.size === 0 || ids.has(config.id));
    });
    if (!eligibleStudentIds.length) {
      throw new ResultEntryRepositoryError(
        "No students are eligible for synchronization under the active grading configuration. Historical or published rows remain available in their separate read-only configuration groups.",
        409,
      );
    }

    await assertStudentsRemainActivelyEnrolled(tx, {
      schoolId: scope.schoolId,
      academicSessionId: sessionId,
      termId,
      classId: base.classSubject.classId,
      programId: base.classSubject.programId,
      studentIds: eligibleStudentIds,
    });
    await assertNoConfigurationMix(
      tx,
      scope.schoolId,
      sessionId,
      termId,
      classSubjectId,
      config.id,
      eligibleStudentIds,
    );
    await assertNoPublishedResults(tx, scope.schoolId, sessionId, termId, classSubjectId, eligibleStudentIds);

    let synchronizedScores = 0;
    const synchronizedComponents: string[] = [];
    const incompleteStudentsByComponent: AutomaticSyncResult["incompleteStudentsByComponent"] = [];
    const automaticScoreWrites: SubjectComponentScoreWrite[] = [];

    for (const component of automaticComponents) {
      const source = component.type === "ASSESSMENT"
        ? await collectAssessmentComponent(tx, base, component as ComponentRecord, eligibleStudentIds)
        : await collectExamComponent(tx, base, component as ComponentRecord, eligibleStudentIds);

      synchronizedComponents.push(component.id);
      if (source.incomplete.length) {
        incompleteStudentsByComponent.push({
          gradingComponentId: component.id,
          componentName: component.name,
          studentIds: source.incomplete,
        });
      }

      // A previously synchronized score must not survive after one of its
      // source records becomes incomplete or is withdrawn.
      if (source.incomplete.length) {
        await tx.subjectComponentScore.updateMany({
          where: {
            schoolId: scope.schoolId,
            academicSessionId: sessionId,
            termId,
            classSubjectId,
            gradingComponentId: component.id,
            studentId: { in: source.incomplete },
            source: "AUTOMATIC",
            isDeleted: false,
          },
          data: { isDeleted: true },
        });
      }

      for (const [studentId, entry] of source.scores) {
        const values = entry.calculated;
        automaticScoreWrites.push({
          schoolId: scope.schoolId,
          studentId,
          academicSessionId: sessionId,
          termId,
          classSubjectId,
          gradingComponentId: component.id,
          componentName: component.name,
          score: decimal(values.score).toString(),
          maximumMarks: decimal(values.maximumMarks).toString(),
          weight: decimal(values.weight).toString(),
          percentage: decimal(values.percentage).toString(),
          contribution: decimal(values.contribution).toString(),
          source: "AUTOMATIC",
          enteredById: actorUserId,
          sourceReferences: entry.references as unknown as Prisma.InputJsonValue,
          syncedAt: new Date(),
        });
        synchronizedScores += 1;
      }
    }

    await bulkUpsertSubjectComponentScores(tx, automaticScoreWrites);

    return {
      configurationId: config.id,
      mode: config.entryMode as "AUTOMATIC" | "HYBRID",
      synchronizedComponents,
      synchronizedScores,
      skippedStudents: studentIds.length - eligibleStudentIds.length,
      incompleteStudentsByComponent,
    } satisfies AutomaticSyncResult;
  }, {
    isolationLevel: "RepeatableRead",
    maxWait: 10_000,
    timeout: 60_000,
  });

  return syncResult;
}
