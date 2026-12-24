// import { prisma } from "../../database/prisma.js";
// import { Prisma } from "../../generated/prisma/client.js";
// import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
// import {
//   calculateSubjectSnapshot,
//   calculateTermSummary,
//   findGradeBand,
//   rankCompetition,
// } from "../result-calculation/result-calculation.rules.js";

// import type {
//   ListResultAmendmentsQuery,
//   RejectResultAmendmentInput,
//   RequestSubjectResultAmendmentInput,
// } from "./result-amendments.schema.js";
// import type {
//   ResultAmendmentPage,
//   VerifiedAcademicScope,
// } from "./result-amendments.types.js";

// const amendmentConfigurationInclude = {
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
//   include: typeof amendmentConfigurationInclude;
// }>;

// type SubjectSnapshot = {
//   id: string;
//   studentId: string;
//   schoolId: string;
//   academicSessionId: string;
//   termId: string;
//   classSubjectId: string;
//   gradingConfigurationId: string | null;
//   assessmentPercentage: Prisma.Decimal;
//   assessmentContribution: Prisma.Decimal;
//   examPercentage: Prisma.Decimal;
//   examContribution: Prisma.Decimal;
//   finalPercentage: Prisma.Decimal;
//   grade: string;
//   remark: string;
//   position: number | null;
//   status: "DRAFT" | "PUBLISHED";
//   classSubject: {
//     id: string;
//     classId: string;
//     programId: string | null;
//     isCompulsory: boolean;
//     subject: { id: string; name: string; code: string };
//   };
// };

// export class ResultAmendmentRepositoryError extends Error {
//   constructor(message: string, public readonly statusCode = 400) {
//     super(message);
//     this.name = "ResultAmendmentRepositoryError";
//   }
// }

// function decimal(value: number): Prisma.Decimal {
//   return new Prisma.Decimal(value.toFixed(2));
// }

// function round2(value: number): number {
//   return Number(value.toFixed(2));
// }

// function jsonObject(value: Record<string, unknown>): Prisma.InputJsonValue {
//   return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
// }

// function toNumber(value: Prisma.Decimal | number | string): number {
//   return Number(value);
// }

// async function lockHistoricalPeriod(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
// ): Promise<void> {
//   // Amendments are the controlled exception to the normal writable-period
//   // rule. Inactive historical periods are allowed because the caller must
//   // have the dedicated result-amendment permission and selected the exact term.
//   const session = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "AcademicSession"
//     WHERE "id" = ${context.academicSessionId}
//       AND "schoolId" = ${scope.schoolId}
//       AND "isDeleted" = false
//     FOR UPDATE
//   `);
//   if (!session[0]) {
//     throw new ResultAmendmentRepositoryError(
//       "The selected academic session could not be found.",
//       404,
//     );
//   }

//   const term = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "Term"
//     WHERE "id" = ${context.termId!}
//       AND "academicSessionId" = ${context.academicSessionId}
//       AND "isDeleted" = false
//     FOR UPDATE
//   `);
//   if (!term[0]) {
//     throw new ResultAmendmentRepositoryError(
//       "The selected academic term could not be found in this session.",
//       404,
//     );
//   }
// }

// async function assertSessionWithinVerifiedCampus(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   academicSessionId: string,
// ): Promise<void> {
//   if (!scope.campusId) return;
//   const session = await tx.academicSession.findFirst({
//     where: {
//       id: academicSessionId,
//       schoolId: scope.schoolId,
//       isDeleted: false,
//       OR: [{ campusId: scope.campusId }, { campusId: null }],
//     },
//     select: { id: true },
//   });
//   if (!session) {
//     throw new ResultAmendmentRepositoryError(
//       "This amendment is outside your verified campus scope.",
//       404,
//     );
//   }
// }

// async function getPublishedSubjectResult(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   subjectResultId: string,
// ): Promise<SubjectSnapshot> {
//   const result = await tx.subjectResult.findFirst({
//     where: {
//       id: subjectResultId,
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       studentId: true,
//       schoolId: true,
//       academicSessionId: true,
//       termId: true,
//       classSubjectId: true,
//       gradingConfigurationId: true,
//       assessmentPercentage: true,
//       assessmentContribution: true,
//       examPercentage: true,
//       examContribution: true,
//       finalPercentage: true,
//       grade: true,
//       remark: true,
//       position: true,
//       status: true,
//       classSubject: {
//         select: {
//           id: true,
//           classId: true,
//           programId: true,
//           isCompulsory: true,
//           subject: { select: { id: true, name: true, code: true } },
//         },
//       },
//     },
//   });

//   if (!result) {
//     throw new ResultAmendmentRepositoryError(
//       "The selected subject result was not found in the selected school, session and term.",
//       404,
//     );
//   }
//   if (result.status !== "PUBLISHED") {
//     throw new ResultAmendmentRepositoryError(
//       "Only published subject results can be amended through this workflow.",
//       409,
//     );
//   }
//   if (!result.gradingConfigurationId) {
//     throw new ResultAmendmentRepositoryError(
//       "This published result has no grading-configuration snapshot. It must be reviewed and mapped before it can be amended.",
//       409,
//     );
//   }

//   return result as SubjectSnapshot;
// }

// async function getResultComponentScore(
//   tx: Tx,
//   subject: SubjectSnapshot,
//   gradingComponentId: string,
// ) {
//   const score = await tx.subjectComponentScore.findFirst({
//     where: {
//       schoolId: subject.schoolId,
//       studentId: subject.studentId,
//       academicSessionId: subject.academicSessionId,
//       termId: subject.termId,
//       classSubjectId: subject.classSubjectId,
//       gradingComponentId,
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       gradingComponentId: true,
//       componentName: true,
//       score: true,
//       maximumMarks: true,
//       weight: true,
//       percentage: true,
//       contribution: true,
//       source: true,
//       sourceReferences: true,
//       gradingComponent: {
//         select: { configurationId: true, type: true },
//       },
//     },
//   });

//   if (!score) {
//     throw new ResultAmendmentRepositoryError(
//       "The component score was not found for this published subject result.",
//       404,
//     );
//   }
//   if (score.gradingComponent.configurationId !== subject.gradingConfigurationId) {
//     throw new ResultAmendmentRepositoryError(
//       "The component score belongs to a different grading configuration.",
//       409,
//     );
//   }
//   if (score.source !== "MANUAL") {
//     throw new ResultAmendmentRepositoryError(
//       "This component score was imported automatically. Correct it in its source assessment or examination, then synchronize the result entry sheet again.",
//       409,
//     );
//   }
//   return score;
// }

// function serializeComponentScore(score: {
//   id: string;
//   gradingComponentId: string;
//   componentName: string;
//   score: Prisma.Decimal;
//   maximumMarks: Prisma.Decimal;
//   weight: Prisma.Decimal;
//   percentage: Prisma.Decimal;
//   contribution: Prisma.Decimal;
//   source: "MANUAL" | "AUTOMATIC";
// }) {
//   return {
//     id: score.id,
//     gradingComponentId: score.gradingComponentId,
//     componentName: score.componentName,
//     score: toNumber(score.score),
//     maximumMarks: toNumber(score.maximumMarks),
//     weight: toNumber(score.weight),
//     percentage: toNumber(score.percentage),
//     contribution: toNumber(score.contribution),
//     source: score.source,
//   };
// }

// export async function requestSubjectResultAmendmentRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   context: AcademicContext,
//   subjectResultId: string,
//   input: RequestSubjectResultAmendmentInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     await lockHistoricalPeriod(tx, scope, context);

//     const subjectLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//       SELECT "id"
//       FROM "SubjectResult"
//       WHERE "id" = ${subjectResultId}
//         AND "schoolId" = ${scope.schoolId}
//         AND "academicSessionId" = ${context.academicSessionId}
//         AND "termId" = ${context.termId!}
//         AND "isDeleted" = false
//       FOR UPDATE
//     `);
//     if (!subjectLock[0]) {
//       throw new ResultAmendmentRepositoryError("Subject result not found.", 404);
//     }

//     const subject = await getPublishedSubjectResult(tx, scope, context, subjectResultId);
//     const componentScore = await getResultComponentScore(
//       tx,
//       subject,
//       input.gradingComponentId,
//     );

//     if (input.newScore > toNumber(componentScore.maximumMarks)) {
//       throw new ResultAmendmentRepositoryError(
//         `The new score cannot exceed ${toNumber(componentScore.maximumMarks)} marks for ${componentScore.componentName}.`,
//         400,
//       );
//     }

//     const component = await tx.gradingComponent.findFirst({
//       where: {
//         id: input.gradingComponentId,
//         configurationId: subject.gradingConfigurationId!,
//         isDeleted: false,
//       },
//       select: { id: true, type: true, name: true, maximumMarks: true, weight: true },
//     });
//     if (!component) {
//       throw new ResultAmendmentRepositoryError(
//         "The grading component is no longer available in the original grading configuration.",
//         409,
//       );
//     }

//     const pending = await tx.resultAmendment.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         subjectResultId,
//         status: "PENDING",
//         isDeleted: false,
//       },
//       select: { id: true },
//     });
//     if (pending) {
//       throw new ResultAmendmentRepositoryError(
//         "A pending amendment already exists for this subject result. Resolve it before submitting another correction.",
//         409,
//       );
//     }

//     const oldComponent = serializeComponentScore(componentScore);
//     const previousTermResult = await tx.termResult.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         studentId: subject.studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         isDeleted: false,
//       },
//       select: {
//         id: true,
//         totalScore: true,
//         averageScore: true,
//         totalSubjects: true,
//         passedSubjects: true,
//         failedSubjects: true,
//         grade: true,
//         remark: true,
//         position: true,
//         programId: true,
//         status: true,
//       },
//     });
//     const newPercentage = round2((input.newScore / toNumber(componentScore.maximumMarks)) * 100);
//     const newContribution = round2((newPercentage * toNumber(componentScore.weight)) / 100);
//     const newComponent = {
//       ...oldComponent,
//       score: input.newScore,
//       percentage: newPercentage,
//       contribution: newContribution,
//     };

//     const amendment = await tx.resultAmendment.create({
//       data: {
//         schoolId: scope.schoolId,
//         studentId: subject.studentId,
//         subjectResultId: subject.id,
//         termResultId: null,
//         requestedById: actorUserId,
//         reason: input.reason,
//         oldValue: jsonObject({
//           kind: "SUBJECT_COMPONENT_SCORE",
//           component: oldComponent,
//           subjectResult: {
//             assessmentPercentage: toNumber(subject.assessmentPercentage),
//             assessmentContribution: toNumber(subject.assessmentContribution),
//             examPercentage: toNumber(subject.examPercentage),
//             examContribution: toNumber(subject.examContribution),
//             finalPercentage: toNumber(subject.finalPercentage),
//             grade: subject.grade,
//             remark: subject.remark,
//             position: subject.position,
//           },
//           termResult: previousTermResult ? {
//             id: previousTermResult.id,
//             totalScore: toNumber(previousTermResult.totalScore),
//             averageScore: toNumber(previousTermResult.averageScore),
//             totalSubjects: previousTermResult.totalSubjects,
//             passedSubjects: previousTermResult.passedSubjects,
//             failedSubjects: previousTermResult.failedSubjects,
//             grade: previousTermResult.grade,
//             remark: previousTermResult.remark,
//             position: previousTermResult.position,
//             programId: previousTermResult.programId,
//             status: previousTermResult.status,
//           } : null,
//         }),
//         newValue: jsonObject({
//           kind: "SUBJECT_COMPONENT_SCORE",
//           component: newComponent,
//           proposedOnly: true,
//         }),
//       },
//       select: {
//         id: true,
//         studentId: true,
//         subjectResultId: true,
//         reason: true,
//         status: true,
//         oldValue: true,
//         newValue: true,
//         createdAt: true,
//       },
//     });

//     return amendment;
//   }, { isolationLevel: "Serializable", timeout: 30_000 });
// }

// async function loadAmendmentForReview(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   amendmentId: string,
// ) {
//   const amendment = await tx.resultAmendment.findFirst({
//     where: { id: amendmentId, schoolId: scope.schoolId, isDeleted: false },
//     select: {
//       id: true,
//       schoolId: true,
//       studentId: true,
//       subjectResultId: true,
//       termResultId: true,
//       requestedById: true,
//       status: true,
//       reason: true,
//       oldValue: true,
//       newValue: true,
//       subjectResult: {
//         select: {
//           id: true,
//           schoolId: true,
//           studentId: true,
//           academicSessionId: true,
//           termId: true,
//           classSubjectId: true,
//           gradingConfigurationId: true,
//           assessmentPercentage: true,
//           assessmentContribution: true,
//           examPercentage: true,
//           examContribution: true,
//           finalPercentage: true,
//           grade: true,
//           remark: true,
//           position: true,
//           status: true,
//           isDeleted: true,
//           classSubject: {
//             select: {
//               id: true,
//               classId: true,
//               programId: true,
//               isCompulsory: true,
//               subject: { select: { id: true, name: true, code: true } },
//             },
//           },
//         },
//       },
//     },
//   });
//   if (!amendment) throw new ResultAmendmentRepositoryError("Result amendment not found.", 404);
//   if (amendment.status !== "PENDING") {
//     throw new ResultAmendmentRepositoryError("Only pending amendments can be reviewed.", 409);
//   }
//   if (!amendment.subjectResultId || amendment.termResultId) {
//     throw new ResultAmendmentRepositoryError(
//       "This amendment does not target a supported subject-result component correction.",
//       409,
//     );
//   }
//   const subjectResult = amendment.subjectResult;
//   if (!subjectResult || subjectResult.isDeleted) {
//     throw new ResultAmendmentRepositoryError("The amended subject result is no longer available.", 409);
//   }
//   await assertSessionWithinVerifiedCampus(
//     tx,
//     scope,
//     subjectResult.academicSessionId,
//   );
//   if (amendment.studentId !== subjectResult.studentId) {
//     throw new ResultAmendmentRepositoryError("The amendment student does not match its subject result.", 409);
//   }
//   return amendment;
// }

// type LoadedAmendmentForReview = NonNullable<Awaited<ReturnType<typeof loadAmendmentForReview>>>;
// type LoadedAmendmentSubjectResult = NonNullable<LoadedAmendmentForReview["subjectResult"]>;

// function readAmendmentPayload(value: Prisma.JsonValue): {
//   kind: string;
//   component: { id: string; gradingComponentId: string; score: number };
// } {
//   if (!value || typeof value !== "object" || Array.isArray(value)) {
//     throw new ResultAmendmentRepositoryError("The amendment snapshot is invalid.", 409);
//   }
//   const root = value as Record<string, Prisma.JsonValue>;
//   const componentValue = root.component;
//   if (!componentValue || typeof componentValue !== "object" || Array.isArray(componentValue)) {
//     throw new ResultAmendmentRepositoryError("The amendment component snapshot is invalid.", 409);
//   }
//   const component = componentValue as Record<string, Prisma.JsonValue>;
//   if (
//     typeof root.kind !== "string" ||
//     typeof component.id !== "string" ||
//     typeof component.gradingComponentId !== "string" ||
//     typeof component.score !== "number"
//   ) {
//     throw new ResultAmendmentRepositoryError("The amendment component snapshot is incomplete.", 409);
//   }
//   return {
//     kind: root.kind,
//     component: {
//       id: component.id,
//       gradingComponentId: component.gradingComponentId,
//       score: component.score,
//     },
//   };
// }

// async function recalculateSubjectResult(
//   tx: Tx,
//   subjectResult: LoadedAmendmentSubjectResult,
// ) {
//   if (!subjectResult.gradingConfigurationId) {
//     throw new ResultAmendmentRepositoryError("The published result has no grading configuration snapshot.", 409);
//   }
//   if (subjectResult.status !== "PUBLISHED") {
//     throw new ResultAmendmentRepositoryError("The target subject result is no longer published.", 409);
//   }

//   const configuration = await tx.gradingConfiguration.findFirst({
//     where: {
//       id: subjectResult.gradingConfigurationId,
//       schoolId: subjectResult.schoolId,
//       isDeleted: false,
//     },
//     include: amendmentConfigurationInclude,
//   });
//   if (!configuration) {
//     throw new ResultAmendmentRepositoryError("The original grading configuration is unavailable.", 409);
//   }

//   const componentScores = await tx.subjectComponentScore.findMany({
//     where: {
//       schoolId: subjectResult.schoolId,
//       studentId: subjectResult.studentId,
//       academicSessionId: subjectResult.academicSessionId,
//       termId: subjectResult.termId,
//       classSubjectId: subjectResult.classSubjectId,
//       isDeleted: false,
//       gradingComponent: { is: { configurationId: configuration.id, isDeleted: false } },
//     },
//     select: {
//       id: true,
//       gradingComponentId: true,
//       componentName: true,
//       score: true,
//       maximumMarks: true,
//       weight: true,
//       source: true,
//       gradingComponent: { select: { configurationId: true, type: true } },
//     },
//   });

//   const componentById = new Map(componentScores.map((score) => [score.gradingComponentId, score]));
//   const missing = configuration.components.filter((component) => !componentById.has(component.id));
//   if (missing.length > 0) {
//     throw new ResultAmendmentRepositoryError(
//       `Cannot apply this amendment because component scores are missing: ${missing.map((item) => item.name).join(", ")}.`,
//       409,
//     );
//   }

//   const snapshot = calculateSubjectSnapshot(
//     configuration.components.map((component) => ({
//       id: component.id,
//       name: component.name,
//       type: component.type,
//       maximumMarks: toNumber(component.maximumMarks),
//       weight: toNumber(component.weight),
//       sequence: component.sequence,
//     })),
//     configuration.components.map((component) => {
//       const saved = componentById.get(component.id)!;
//       if (saved.gradingComponent.configurationId !== configuration.id || saved.gradingComponent.type !== component.type) {
//         throw new ResultAmendmentRepositoryError("A saved component score does not match the original grading configuration.", 409);
//       }
//       return {
//         gradingComponentId: component.id,
//         componentName: saved.componentName,
//         score: toNumber(saved.score),
//         maximumMarks: toNumber(saved.maximumMarks),
//         weight: toNumber(saved.weight),
//         source: saved.source,
//       };
//     }),
//     configuration.gradeBands.map((band) => ({
//       minimumScore: toNumber(band.minimumScore),
//       maximumScore: toNumber(band.maximumScore),
//       grade: band.grade,
//       remark: band.remark,
//       isPassing: band.isPassing,
//       sequence: band.sequence,
//     })),
//   );

//   const updated = await tx.subjectResult.update({
//     where: { id: subjectResult.id },
//     data: {
//       assessmentPercentage: decimal(snapshot.assessmentPercentage),
//       assessmentContribution: decimal(snapshot.assessmentContribution),
//       examPercentage: decimal(snapshot.examPercentage),
//       examContribution: decimal(snapshot.examContribution),
//       finalPercentage: decimal(snapshot.finalPercentage),
//       grade: snapshot.grade,
//       remark: snapshot.remark,
//       status: "PUBLISHED",
//     },
//     select: {
//       id: true,
//       studentId: true,
//       academicSessionId: true,
//       termId: true,
//       classSubjectId: true,
//       finalPercentage: true,
//       grade: true,
//       remark: true,
//       position: true,
//       status: true,
//       gradingConfigurationId: true,
//     },
//   });

//   return { configuration, snapshot, updated };
// }

// async function recalculateSubjectRanking(tx: Tx, subjectResult: {
//   id: string;
//   schoolId: string;
//   academicSessionId: string;
//   termId: string;
//   classSubjectId: string;
// }) {
//   const peers = await tx.subjectResult.findMany({
//     where: {
//       schoolId: subjectResult.schoolId,
//       academicSessionId: subjectResult.academicSessionId,
//       termId: subjectResult.termId,
//       classSubjectId: subjectResult.classSubjectId,
//       status: "PUBLISHED",
//       isDeleted: false,
//     },
//     select: { id: true, position: true, finalPercentage: true },
//   });
//   const ranked = rankCompetition(peers.map((peer) => ({ id: peer.id, score: toNumber(peer.finalPercentage) })));
//   const oldPositionById = new Map(peers.map((peer) => [peer.id, peer.position]));
//   const changes: Array<{ resultId: string; previousPosition: number | null; position: number }> = [];

//   for (const item of ranked) {
//     const oldPosition = oldPositionById.get(item.id) ?? null;
//     if (oldPosition !== item.position) {
//       await tx.subjectResult.update({ where: { id: item.id }, data: { position: item.position } });
//       changes.push({ resultId: item.id, previousPosition: oldPosition, position: item.position });
//     }
//   }
//   return {
//     changes,
//     currentPosition: ranked.find((item) => item.id === subjectResult.id)?.position ?? null,
//   };
// }

// async function resolveHistoricalProgramId(
//   tx: Tx,
//   subjectResult: { studentId: string; academicSessionId: string; termId: string },
//   termResult: { classId: string; programId: string | null },
// ): Promise<string | null> {
//   if (termResult.programId !== null) return termResult.programId;
//   const enrollments = await tx.enrollment.findMany({
//     where: {
//       studentId: subjectResult.studentId,
//       academicSessionId: subjectResult.academicSessionId,
//       classId: termResult.classId,
//       isDeleted: false,
//       OR: [{ termId: subjectResult.termId }, { termId: null }],
//     },
//     select: { termId: true, programId: true },
//   });
//   const exactTermEnrollment = enrollments.find((item) => item.termId === subjectResult.termId);
//   if (exactTermEnrollment) return exactTermEnrollment.programId;
//   return enrollments.find((item) => item.termId === null)?.programId ?? null;
// }

// async function recalculateTermResult(
//   tx: Tx,
//   subjectResult: LoadedAmendmentSubjectResult,
//   configuration: Configuration,
// ) {
//   const termResult = await tx.termResult.findFirst({
//     where: {
//       schoolId: subjectResult.schoolId,
//       studentId: subjectResult.studentId,
//       academicSessionId: subjectResult.academicSessionId,
//       termId: subjectResult.termId,
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       classId: true,
//       programId: true,
//       sectionId: true,
//       gradingConfigurationId: true,
//       status: true,
//       averageScore: true,
//       totalSubjects: true,
//       position: true,
//     },
//   });
//   if (!termResult) return null;
//   if (!termResult.gradingConfigurationId || termResult.gradingConfigurationId !== configuration.id) {
//     throw new ResultAmendmentRepositoryError(
//       "The student's published term result uses a different or unknown grading configuration. The subject amendment cannot safely update the term summary.",
//       409,
//     );
//   }

//   const programId = await resolveHistoricalProgramId(tx, subjectResult, termResult);
//   // Rebuild from the student's persisted subject-result cohort, not the
//   // school's present-day subject catalogue. Class/program assignments may
//   // have changed since this historical term was published.
//   const subjectResults = await tx.subjectResult.findMany({
//     where: {
//       schoolId: subjectResult.schoolId,
//       studentId: subjectResult.studentId,
//       academicSessionId: subjectResult.academicSessionId,
//       termId: subjectResult.termId,
//       classSubject: {
//         is: {
//           schoolId: subjectResult.schoolId,
//           classId: termResult.classId,
//           ...(programId === null
//             ? { programId: null }
//             : { OR: [{ programId: null }, { programId }] }),
//         },
//       },
//       ...(termResult.status === "PUBLISHED" ? { status: "PUBLISHED" as const } : {}),
//       isDeleted: false,
//     },
//     select: { classSubjectId: true, finalPercentage: true },
//   });
//   if (subjectResults.length === 0) {
//     throw new ResultAmendmentRepositoryError(
//       "Cannot refresh the term summary because no subject-result snapshots remain for this student and historical programme cohort.",
//       409,
//     );
//   }
//   if (subjectResults.length !== termResult.totalSubjects) {
//     throw new ResultAmendmentRepositoryError(
//       "The saved term subject count does not match the available subject-result snapshots. Reconcile the historical subject results before applying this amendment.",
//       409,
//     );
//   }

//   const scoreRows = subjectResults.map((result) => {
//     const band = findGradeBand(toNumber(result.finalPercentage), configuration.gradeBands.map((item) => ({
//       minimumScore: toNumber(item.minimumScore),
//       maximumScore: toNumber(item.maximumScore),
//       grade: item.grade,
//       remark: item.remark,
//       isPassing: item.isPassing,
//       sequence: item.sequence,
//     })));
//     if (band.isPassing === null) {
//       throw new ResultAmendmentRepositoryError(
//         `Grade ${band.grade} has no pass/fail definition. Configure the original grading scale before amending this result.`,
//         409,
//       );
//     }
//     return { finalPercentage: toNumber(result.finalPercentage), isPassing: band.isPassing };
//   });
//   const summary = calculateTermSummary(scoreRows, configuration.gradeBands.map((item) => ({
//     minimumScore: toNumber(item.minimumScore),
//     maximumScore: toNumber(item.maximumScore),
//     grade: item.grade,
//     remark: item.remark,
//     isPassing: item.isPassing,
//     sequence: item.sequence,
//   })));

//   const updated = await tx.termResult.update({
//     where: { id: termResult.id },
//     data: {
//       programId,
//       totalScore: decimal(summary.totalScore),
//       averageScore: decimal(summary.averageScore),
//       totalSubjects: summary.totalSubjects,
//       passedSubjects: summary.passedSubjects,
//       failedSubjects: summary.failedSubjects,
//       grade: summary.grade,
//       remark: summary.remark,
//     },
//     select: { id: true, averageScore: true, totalScore: true, grade: true, remark: true, position: true, status: true, programId: true },
//   });

//   const termPeers = await tx.termResult.findMany({
//     where: {
//       schoolId: subjectResult.schoolId,
//       academicSessionId: subjectResult.academicSessionId,
//       termId: subjectResult.termId,
//       classId: termResult.classId,
//       programId,
//       status: termResult.status,
//       isDeleted: false,
//     },
//     select: { id: true, averageScore: true, position: true },
//   });
//   const termRanks = rankCompetition(termPeers.map((peer) => ({ id: peer.id, score: toNumber(peer.averageScore) })));
//   const oldTermPositionById = new Map(termPeers.map((peer) => [peer.id, peer.position]));
//   const rankingChanges: Array<{ termResultId: string; previousPosition: number | null; position: number }> = [];
//   for (const ranked of termRanks) {
//     const oldPosition = oldTermPositionById.get(ranked.id) ?? null;
//     if (oldPosition !== ranked.position) {
//       await tx.termResult.update({ where: { id: ranked.id }, data: { position: ranked.position } });
//       rankingChanges.push({ termResultId: ranked.id, previousPosition: oldPosition, position: ranked.position });
//     }
//   }

//   return {
//     previous: {
//       id: termResult.id,
//       averageScore: toNumber(termResult.averageScore),
//       position: termResult.position,
//       programId: termResult.programId,
//     },
//     updated: {
//       ...updated,
//       position: termRanks.find((item) => item.id === termResult.id)?.position ?? null,
//     },
//     rankingChanges,
//   };
// }

// export async function approveResultAmendmentRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   amendmentId: string,
//   note?: string,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const lock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//       SELECT "id"
//       FROM "ResultAmendment"
//       WHERE "id" = ${amendmentId}
//         AND "schoolId" = ${scope.schoolId}
//         AND "status" = 'PENDING'
//         AND "isDeleted" = false
//       FOR UPDATE
//     `);
//     if (!lock[0]) throw new ResultAmendmentRepositoryError("Pending amendment not found.", 404);

//     const amendment = await loadAmendmentForReview(tx, scope, amendmentId);
//     if (amendment.requestedById === actorUserId) {
//       throw new ResultAmendmentRepositoryError("The person who requested an amendment cannot approve it.", 403);
//     }
//     // loadAmendmentForReview validates this relation at runtime, but Prisma's
//     // inferred return type correctly keeps the optional relation nullable.
//     // Narrow it again at the approval boundary before using the snapshot.
//     const subjectResult = amendment.subjectResult;
//     if (!subjectResult || subjectResult.isDeleted) {
//       throw new ResultAmendmentRepositoryError(
//         "The amended subject result is no longer available.",
//         409,
//       );
//     }

//     const oldPayload = readAmendmentPayload(amendment.oldValue);
//     const newPayload = readAmendmentPayload(amendment.newValue);
//     if (oldPayload.kind !== "SUBJECT_COMPONENT_SCORE" || newPayload.kind !== "SUBJECT_COMPONENT_SCORE") {
//       throw new ResultAmendmentRepositoryError("The amendment snapshot type is not supported.", 409);
//     }
//     if (
//       oldPayload.component.id !== newPayload.component.id ||
//       oldPayload.component.gradingComponentId !== newPayload.component.gradingComponentId
//     ) {
//       throw new ResultAmendmentRepositoryError("The amendment target changed after the request was submitted.", 409);
//     }

//     const scoreLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//       SELECT "id"
//       FROM "SubjectComponentScore"
//       WHERE "id" = ${oldPayload.component.id}
//         AND "schoolId" = ${scope.schoolId}
//         AND "isDeleted" = false
//       FOR UPDATE
//     `);
//     if (!scoreLock[0]) throw new ResultAmendmentRepositoryError("The component score no longer exists.", 409);

//     const currentScore = await getResultComponentScore(tx, subjectResult, oldPayload.component.gradingComponentId);
//     if (currentScore.id !== oldPayload.component.id || toNumber(currentScore.score) !== oldPayload.component.score) {
//       throw new ResultAmendmentRepositoryError(
//         "The component score has changed since this amendment was requested. Submit a new amendment using the latest value.",
//         409,
//       );
//     }
//     const newScore = newPayload.component.score;
//     if (newScore < 0 || newScore > toNumber(currentScore.maximumMarks)) {
//       throw new ResultAmendmentRepositoryError("The amended score is outside the permitted mark range.", 409);
//     }

//     const percentage = round2((newScore / toNumber(currentScore.maximumMarks)) * 100);
//     const contribution = round2((percentage * toNumber(currentScore.weight)) / 100);
//     await tx.subjectComponentScore.update({
//       where: { id: currentScore.id },
//       data: {
//         score: decimal(newScore),
//         percentage: decimal(percentage),
//         contribution: decimal(contribution),
//       },
//     });

//     const subjectCalculation = await recalculateSubjectResult(tx, subjectResult);
//     const subjectRankChanges = await recalculateSubjectRanking(tx, {
//       id: subjectResult.id,
//       schoolId: subjectResult.schoolId,
//       academicSessionId: subjectResult.academicSessionId,
//       termId: subjectResult.termId,
//       classSubjectId: subjectResult.classSubjectId,
//     });
//     const termCalculation = await recalculateTermResult(
//       tx,
//       subjectResult,
//       subjectCalculation.configuration,
//     );

//     const newValue = {
//       kind: "SUBJECT_COMPONENT_SCORE",
//       component: {
//         ...serializeComponentScore({
//           ...currentScore,
//           score: decimal(newScore),
//           percentage: decimal(percentage),
//           contribution: decimal(contribution),
//         }),
//       },
//       subjectResult: {
//         assessmentPercentage: subjectCalculation.snapshot.assessmentPercentage,
//         assessmentContribution: subjectCalculation.snapshot.assessmentContribution,
//         examPercentage: subjectCalculation.snapshot.examPercentage,
//         examContribution: subjectCalculation.snapshot.examContribution,
//         finalPercentage: subjectCalculation.snapshot.finalPercentage,
//         grade: subjectCalculation.snapshot.grade,
//         remark: subjectCalculation.snapshot.remark,
//         position: subjectRankChanges.currentPosition,
//       },
//       subjectRankingChanges: subjectRankChanges.changes,
//       termResult: termCalculation,
//       review: { note: note ?? null, reviewedById: actorUserId, reviewedAt: new Date().toISOString() },
//     };

//     return tx.resultAmendment.update({
//       where: { id: amendment.id },
//       data: {
//         status: "APPROVED",
//         approvedById: actorUserId,
//         approvedAt: new Date(),
//         reviewedById: actorUserId,
//         reviewedAt: new Date(),
//         reviewNote: note ?? null,
//         newValue: jsonObject(newValue),
//       },
//       select: {
//         id: true,
//         studentId: true,
//         subjectResultId: true,
//         status: true,
//         approvedById: true,
//         approvedAt: true,
//         reviewedById: true,
//         reviewedAt: true,
//         reviewNote: true,
//         oldValue: true,
//         newValue: true,
//       },
//     });
//   }, { isolationLevel: "Serializable", timeout: 60_000 });
// }

// export async function rejectResultAmendmentRepository(
//   scope: VerifiedAcademicScope,
//   actorUserId: string,
//   amendmentId: string,
//   input: RejectResultAmendmentInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const lock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//       SELECT "id"
//       FROM "ResultAmendment"
//       WHERE "id" = ${amendmentId}
//         AND "schoolId" = ${scope.schoolId}
//         AND "status" = 'PENDING'
//         AND "isDeleted" = false
//       FOR UPDATE
//     `);
//     if (!lock[0]) throw new ResultAmendmentRepositoryError("Pending amendment not found.", 404);

//     const amendment = await loadAmendmentForReview(tx, scope, amendmentId);
//     if (amendment.requestedById === actorUserId) {
//       throw new ResultAmendmentRepositoryError("The person who requested an amendment cannot reject it.", 403);
//     }

//     return tx.resultAmendment.update({
//       where: { id: amendment.id },
//       data: {
//         status: "REJECTED",
//         reviewedById: actorUserId,
//         reviewedAt: new Date(),
//         reviewNote: input.reason,
//       },
//       select: {
//         id: true,
//         studentId: true,
//         subjectResultId: true,
//         status: true,
//         reviewedById: true,
//         reviewedAt: true,
//         reviewNote: true,
//         oldValue: true,
//         newValue: true,
//       },
//     });
//   }, { isolationLevel: "Serializable", timeout: 30_000 });
// }

// export async function getResultAmendmentRepository(
//   scope: VerifiedAcademicScope,
//   amendmentId: string,
// ) {
//   const item = await prisma.resultAmendment.findFirst({
//     where: { id: amendmentId, schoolId: scope.schoolId, isDeleted: false },
//     include: {
//       student: { select: { id: true, admissionNumber: true, firstName: true, middleName: true, lastName: true } },
//       requestedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
//       reviewedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
//       approvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
//       subjectResult: {
//         select: {
//           id: true,
//           academicSessionId: true,
//           termId: true,
//           finalPercentage: true,
//           grade: true,
//           remark: true,
//           position: true,
//           academicSession: { select: { campusId: true } },
//           classSubject: { select: { subject: { select: { id: true, name: true, code: true } } } },
//         },
//       },
//     },
//   });
//   if (!item) throw new ResultAmendmentRepositoryError("Result amendment not found.", 404);
//   if (
//     scope.campusId &&
//     item.subjectResult?.academicSession.campusId !== null &&
//     item.subjectResult?.academicSession.campusId !== scope.campusId
//   ) {
//     throw new ResultAmendmentRepositoryError("This amendment is outside your verified campus scope.", 404);
//   }
//   return item;
// }

// export async function listResultAmendmentsRepository(
//   scope: VerifiedAcademicScope,
//   query: ListResultAmendmentsQuery,
// ): Promise<ResultAmendmentPage<unknown>> {
//   const where: Prisma.ResultAmendmentWhereInput = {
//     schoolId: scope.schoolId,
//     isDeleted: false,
//     ...(query.status ? { status: query.status } : {}),
//     ...(query.studentId ? { studentId: query.studentId } : {}),
//     ...(query.subjectResultId ? { subjectResultId: query.subjectResultId } : {}),
//     ...(query.academicSessionId || query.termId
//       ? {
//           subjectResult: {
//             is: {
//               ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
//               ...(query.termId ? { termId: query.termId } : {}),
//             },
//           },
//         }
//       : {}),
//   };
//   if (scope.campusId) {
//     where.AND = [
//       {
//         subjectResult: {
//           is: {
//             academicSession: {
//               is: { OR: [{ campusId: scope.campusId }, { campusId: null }] },
//             },
//           },
//         },
//       },
//     ];
//   }
//   const skip = (query.page - 1) * query.pageSize;
//   const [items, totalItems] = await prisma.$transaction([
//     prisma.resultAmendment.findMany({
//       where,
//       skip,
//       take: query.pageSize,
//       orderBy: [{ createdAt: "desc" }, { id: "desc" }],
//       include: {
//         student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
//         requestedBy: { select: { id: true, firstName: true, lastName: true } },
//         reviewedBy: { select: { id: true, firstName: true, lastName: true } },
//         subjectResult: { select: { id: true, academicSessionId: true, termId: true, finalPercentage: true, grade: true, position: true } },
//       },
//     }),
//     prisma.resultAmendment.count({ where }),
//   ]);
//   return {
//     items,
//     pagination: {
//       page: query.page,
//       pageSize: query.pageSize,
//       totalItems,
//       totalPages: Math.ceil(totalItems / query.pageSize),
//     },
//   };
// }

import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
import {
  calculateSubjectSnapshot,
  calculateTermSummary,
  findGradeBand,
  rankCompetition,
} from "../result-calculation/result-calculation.rules.js";

import type {
  ListResultAmendmentsQuery,
  RejectResultAmendmentInput,
  RequestSubjectResultAmendmentInput,
} from "./result-amendments.schema.js";
import type {
  ResultAmendmentPage,
  VerifiedAcademicScope,
} from "./result-amendments.types.js";

const amendmentConfigurationInclude = {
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
  include: typeof amendmentConfigurationInclude;
}>;

type SubjectSnapshot = {
  id: string;
  studentId: string;
  schoolId: string;
  academicSessionId: string;
  termId: string;
  classSubjectId: string;
  gradingConfigurationId: string | null;
  assessmentPercentage: Prisma.Decimal;
  assessmentContribution: Prisma.Decimal;
  examPercentage: Prisma.Decimal;
  examContribution: Prisma.Decimal;
  finalPercentage: Prisma.Decimal;
  grade: string;
  remark: string;
  position: number | null;
  status: "DRAFT" | "PUBLISHED";
  classSubject: {
    id: string;
    classId: string;
    programId: string | null;
    isCompulsory: boolean;
    subject: { id: string; name: string; code: string };
  };
};

export class ResultAmendmentRepositoryError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultAmendmentRepositoryError";
  }
}

function decimal(value: number): Prisma.Decimal {
  return new Prisma.Decimal(value.toFixed(2));
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function jsonObject(value: Record<string, unknown>): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function toNumber(value: Prisma.Decimal | number | string): number {
  return Number(value);
}

async function lockHistoricalPeriod(
  tx: Tx,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
): Promise<void> {
  // Amendments are the controlled exception to the normal writable-period
  // rule. Inactive historical periods are allowed because the caller must
  // have the dedicated result-amendment permission and selected the exact term.
  const session = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "AcademicSession"
    WHERE "id" = ${context.academicSessionId}
      AND "schoolId" = ${scope.schoolId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (!session[0]) {
    throw new ResultAmendmentRepositoryError(
      "The selected academic session could not be found.",
      404,
    );
  }

  const term = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "Term"
    WHERE "id" = ${context.termId!}
      AND "academicSessionId" = ${context.academicSessionId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (!term[0]) {
    throw new ResultAmendmentRepositoryError(
      "The selected academic term could not be found in this session.",
      404,
    );
  }
}

async function assertSessionWithinVerifiedCampus(
  tx: Tx,
  scope: VerifiedAcademicScope,
  academicSessionId: string,
): Promise<void> {
  if (!scope.campusId) return;
  const session = await tx.academicSession.findFirst({
    where: {
      id: academicSessionId,
      schoolId: scope.schoolId,
      isDeleted: false,
      OR: [{ campusId: scope.campusId }, { campusId: null }],
    },
    select: { id: true },
  });
  if (!session) {
    throw new ResultAmendmentRepositoryError(
      "This amendment is outside your verified campus scope.",
      404,
    );
  }
}

async function getPublishedSubjectResult(
  tx: Tx,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  subjectResultId: string,
): Promise<SubjectSnapshot> {
  const result = await tx.subjectResult.findFirst({
    where: {
      id: subjectResultId,
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      isDeleted: false,
    },
    select: {
      id: true,
      studentId: true,
      schoolId: true,
      academicSessionId: true,
      termId: true,
      classSubjectId: true,
      gradingConfigurationId: true,
      assessmentPercentage: true,
      assessmentContribution: true,
      examPercentage: true,
      examContribution: true,
      finalPercentage: true,
      grade: true,
      remark: true,
      position: true,
      status: true,
      classSubject: {
        select: {
          id: true,
          classId: true,
          programId: true,
          isCompulsory: true,
          subject: { select: { id: true, name: true, code: true } },
        },
      },
    },
  });

  if (!result) {
    throw new ResultAmendmentRepositoryError(
      "The selected subject result was not found in the selected school, session and term.",
      404,
    );
  }
  if (result.status !== "PUBLISHED") {
    throw new ResultAmendmentRepositoryError(
      "Only published subject results can be amended through this workflow.",
      409,
    );
  }
  if (!result.gradingConfigurationId) {
    throw new ResultAmendmentRepositoryError(
      "This published result has no grading-configuration snapshot. It must be reviewed and mapped before it can be amended.",
      409,
    );
  }

  return result as SubjectSnapshot;
}

async function getResultComponentScore(
  tx: Tx,
  subject: SubjectSnapshot,
  gradingComponentId: string,
) {
  const score = await tx.subjectComponentScore.findFirst({
    where: {
      schoolId: subject.schoolId,
      studentId: subject.studentId,
      academicSessionId: subject.academicSessionId,
      termId: subject.termId,
      classSubjectId: subject.classSubjectId,
      gradingComponentId,
      isDeleted: false,
    },
    select: {
      id: true,
      gradingComponentId: true,
      componentName: true,
      score: true,
      maximumMarks: true,
      weight: true,
      percentage: true,
      contribution: true,
      source: true,
      sourceReferences: true,
      gradingComponent: {
        select: { configurationId: true, type: true },
      },
    },
  });

  if (!score) {
    throw new ResultAmendmentRepositoryError(
      "The component score was not found for this published subject result.",
      404,
    );
  }
  if (score.gradingComponent.configurationId !== subject.gradingConfigurationId) {
    throw new ResultAmendmentRepositoryError(
      "The component score belongs to a different grading configuration.",
      409,
    );
  }
  if (score.source !== "MANUAL") {
    throw new ResultAmendmentRepositoryError(
      "This component score was imported automatically. Correct it in its source assessment or examination, then synchronize the result entry sheet again.",
      409,
    );
  }
  return score;
}

function serializeComponentScore(score: {
  id: string;
  gradingComponentId: string;
  componentName: string;
  score: Prisma.Decimal;
  maximumMarks: Prisma.Decimal;
  weight: Prisma.Decimal;
  percentage: Prisma.Decimal;
  contribution: Prisma.Decimal;
  source: "MANUAL" | "AUTOMATIC";
}) {
  return {
    id: score.id,
    gradingComponentId: score.gradingComponentId,
    componentName: score.componentName,
    score: toNumber(score.score),
    maximumMarks: toNumber(score.maximumMarks),
    weight: toNumber(score.weight),
    percentage: toNumber(score.percentage),
    contribution: toNumber(score.contribution),
    source: score.source,
  };
}

export async function requestSubjectResultAmendmentRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  context: AcademicContext,
  subjectResultId: string,
  input: RequestSubjectResultAmendmentInput,
) {
  return prisma.$transaction(async (tx) => {
    await lockHistoricalPeriod(tx, scope, context);

    const subjectLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT "id"
      FROM "SubjectResult"
      WHERE "id" = ${subjectResultId}
        AND "schoolId" = ${scope.schoolId}
        AND "academicSessionId" = ${context.academicSessionId}
        AND "termId" = ${context.termId!}
        AND "isDeleted" = false
      FOR UPDATE
    `);
    if (!subjectLock[0]) {
      throw new ResultAmendmentRepositoryError("Subject result not found.", 404);
    }

    const subject = await getPublishedSubjectResult(tx, scope, context, subjectResultId);
    const componentScore = await getResultComponentScore(
      tx,
      subject,
      input.gradingComponentId,
    );

    if (input.newScore > toNumber(componentScore.maximumMarks)) {
      throw new ResultAmendmentRepositoryError(
        `The new score cannot exceed ${toNumber(componentScore.maximumMarks)} marks for ${componentScore.componentName}.`,
        400,
      );
    }

    const component = await tx.gradingComponent.findFirst({
      where: {
        id: input.gradingComponentId,
        configurationId: subject.gradingConfigurationId!,
        isDeleted: false,
      },
      select: { id: true, type: true, name: true, maximumMarks: true, weight: true },
    });
    if (!component) {
      throw new ResultAmendmentRepositoryError(
        "The grading component is no longer available in the original grading configuration.",
        409,
      );
    }

    const pending = await tx.resultAmendment.findFirst({
      where: {
        schoolId: scope.schoolId,
        subjectResultId,
        status: "PENDING",
        isDeleted: false,
      },
      select: { id: true },
    });
    if (pending) {
      throw new ResultAmendmentRepositoryError(
        "A pending amendment already exists for this subject result. Resolve it before submitting another correction.",
        409,
      );
    }

    const oldComponent = serializeComponentScore(componentScore);
    const previousTermResult = await tx.termResult.findFirst({
      where: {
        schoolId: scope.schoolId,
        studentId: subject.studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        isDeleted: false,
      },
      select: {
        id: true,
        totalScore: true,
        averageScore: true,
        totalSubjects: true,
        passedSubjects: true,
        failedSubjects: true,
        grade: true,
        remark: true,
        position: true,
        programId: true,
        status: true,
      },
    });
    const newPercentage = round2((input.newScore / toNumber(componentScore.maximumMarks)) * 100);
    const newContribution = round2((newPercentage * toNumber(componentScore.weight)) / 100);
    const newComponent = {
      ...oldComponent,
      score: input.newScore,
      percentage: newPercentage,
      contribution: newContribution,
    };

    const amendment = await tx.resultAmendment.create({
      data: {
        schoolId: scope.schoolId,
        studentId: subject.studentId,
        subjectResultId: subject.id,
        termResultId: null,
        requestedById: actorUserId,
        reason: input.reason,
        oldValue: jsonObject({
          kind: "SUBJECT_COMPONENT_SCORE",
          component: oldComponent,
          subjectResult: {
            assessmentPercentage: toNumber(subject.assessmentPercentage),
            assessmentContribution: toNumber(subject.assessmentContribution),
            examPercentage: toNumber(subject.examPercentage),
            examContribution: toNumber(subject.examContribution),
            finalPercentage: toNumber(subject.finalPercentage),
            grade: subject.grade,
            remark: subject.remark,
            position: subject.position,
          },
          termResult: previousTermResult ? {
            id: previousTermResult.id,
            totalScore: toNumber(previousTermResult.totalScore),
            averageScore: toNumber(previousTermResult.averageScore),
            totalSubjects: previousTermResult.totalSubjects,
            passedSubjects: previousTermResult.passedSubjects,
            failedSubjects: previousTermResult.failedSubjects,
            grade: previousTermResult.grade,
            remark: previousTermResult.remark,
            position: previousTermResult.position,
            programId: previousTermResult.programId,
            status: previousTermResult.status,
          } : null,
        }),
        newValue: jsonObject({
          kind: "SUBJECT_COMPONENT_SCORE",
          component: newComponent,
          proposedOnly: true,
        }),
      },
      select: {
        id: true,
        studentId: true,
        subjectResultId: true,
        reason: true,
        status: true,
        oldValue: true,
        newValue: true,
        createdAt: true,
      },
    });

    return amendment;
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

async function loadAmendmentForReview(
  tx: Tx,
  scope: VerifiedAcademicScope,
  amendmentId: string,
) {
  const amendment = await tx.resultAmendment.findFirst({
    where: { id: amendmentId, schoolId: scope.schoolId, isDeleted: false },
    select: {
      id: true,
      schoolId: true,
      studentId: true,
      subjectResultId: true,
      termResultId: true,
      requestedById: true,
      status: true,
      reason: true,
      oldValue: true,
      newValue: true,
      subjectResult: {
        select: {
          id: true,
          schoolId: true,
          studentId: true,
          academicSessionId: true,
          termId: true,
          classSubjectId: true,
          gradingConfigurationId: true,
          assessmentPercentage: true,
          assessmentContribution: true,
          examPercentage: true,
          examContribution: true,
          finalPercentage: true,
          grade: true,
          remark: true,
          position: true,
          status: true,
          isDeleted: true,
          classSubject: {
            select: {
              id: true,
              classId: true,
              programId: true,
              isCompulsory: true,
              subject: { select: { id: true, name: true, code: true } },
            },
          },
        },
      },
    },
  });
  if (!amendment) throw new ResultAmendmentRepositoryError("Result amendment not found.", 404);
  if (amendment.status !== "PENDING") {
    throw new ResultAmendmentRepositoryError("Only pending amendments can be reviewed.", 409);
  }
  if (!amendment.subjectResultId || amendment.termResultId) {
    throw new ResultAmendmentRepositoryError(
      "This amendment does not target a supported subject-result component correction.",
      409,
    );
  }
  const subjectResult = amendment.subjectResult;
  if (!subjectResult || subjectResult.isDeleted) {
    throw new ResultAmendmentRepositoryError("The amended subject result is no longer available.", 409);
  }
  await assertSessionWithinVerifiedCampus(
    tx,
    scope,
    subjectResult.academicSessionId,
  );
  if (amendment.studentId !== subjectResult.studentId) {
    throw new ResultAmendmentRepositoryError("The amendment student does not match its subject result.", 409);
  }
  return amendment;
}

type LoadedAmendmentForReview = NonNullable<Awaited<ReturnType<typeof loadAmendmentForReview>>>;
type LoadedAmendmentSubjectResult = NonNullable<LoadedAmendmentForReview["subjectResult"]>;

function readAmendmentPayload(value: Prisma.JsonValue): {
  kind: string;
  component: { id: string; gradingComponentId: string; score: number };
} {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ResultAmendmentRepositoryError("The amendment snapshot is invalid.", 409);
  }
  const root = value as Record<string, Prisma.JsonValue>;
  const componentValue = root.component;
  if (!componentValue || typeof componentValue !== "object" || Array.isArray(componentValue)) {
    throw new ResultAmendmentRepositoryError("The amendment component snapshot is invalid.", 409);
  }
  const component = componentValue as Record<string, Prisma.JsonValue>;
  if (
    typeof root.kind !== "string" ||
    typeof component.id !== "string" ||
    typeof component.gradingComponentId !== "string" ||
    typeof component.score !== "number"
  ) {
    throw new ResultAmendmentRepositoryError("The amendment component snapshot is incomplete.", 409);
  }
  return {
    kind: root.kind,
    component: {
      id: component.id,
      gradingComponentId: component.gradingComponentId,
      score: component.score,
    },
  };
}

async function recalculateSubjectResult(
  tx: Tx,
  subjectResult: LoadedAmendmentSubjectResult,
) {
  if (!subjectResult.gradingConfigurationId) {
    throw new ResultAmendmentRepositoryError("The published result has no grading configuration snapshot.", 409);
  }
  if (subjectResult.status !== "PUBLISHED") {
    throw new ResultAmendmentRepositoryError("The target subject result is no longer published.", 409);
  }

  const configuration = await tx.gradingConfiguration.findFirst({
    where: {
      id: subjectResult.gradingConfigurationId,
      schoolId: subjectResult.schoolId,
      isDeleted: false,
    },
    include: amendmentConfigurationInclude,
  });
  if (!configuration) {
    throw new ResultAmendmentRepositoryError("The original grading configuration is unavailable.", 409);
  }

  const componentScores = await tx.subjectComponentScore.findMany({
    where: {
      schoolId: subjectResult.schoolId,
      studentId: subjectResult.studentId,
      academicSessionId: subjectResult.academicSessionId,
      termId: subjectResult.termId,
      classSubjectId: subjectResult.classSubjectId,
      isDeleted: false,
      gradingComponent: { is: { configurationId: configuration.id, isDeleted: false } },
    },
    select: {
      id: true,
      gradingComponentId: true,
      componentName: true,
      score: true,
      maximumMarks: true,
      weight: true,
      source: true,
      gradingComponent: { select: { configurationId: true, type: true } },
    },
  });

  const componentById = new Map(componentScores.map((score) => [score.gradingComponentId, score]));
  const missing = configuration.components.filter((component) => !componentById.has(component.id));
  if (missing.length > 0) {
    throw new ResultAmendmentRepositoryError(
      `Cannot apply this amendment because component scores are missing: ${missing.map((item) => item.name).join(", ")}.`,
      409,
    );
  }

  const snapshot = calculateSubjectSnapshot(
    configuration.components.map((component) => ({
      id: component.id,
      name: component.name,
      type: component.type,
      maximumMarks: toNumber(component.maximumMarks),
      weight: toNumber(component.weight),
      sequence: component.sequence,
    })),
    configuration.components.map((component) => {
      const saved = componentById.get(component.id)!;
      if (saved.gradingComponent.configurationId !== configuration.id || saved.gradingComponent.type !== component.type) {
        throw new ResultAmendmentRepositoryError("A saved component score does not match the original grading configuration.", 409);
      }
      return {
        gradingComponentId: component.id,
        componentName: saved.componentName,
        score: toNumber(saved.score),
        maximumMarks: toNumber(saved.maximumMarks),
        weight: toNumber(saved.weight),
        source: saved.source,
      };
    }),
    configuration.gradeBands.map((band) => ({
      minimumScore: toNumber(band.minimumScore),
      maximumScore: toNumber(band.maximumScore),
      grade: band.grade,
      remark: band.remark,
      isPassing: band.isPassing,
      sequence: band.sequence,
    })),
  );

  const updated = await tx.subjectResult.update({
    where: { id: subjectResult.id },
    data: {
      assessmentPercentage: decimal(snapshot.assessmentPercentage),
      assessmentContribution: decimal(snapshot.assessmentContribution),
      examPercentage: decimal(snapshot.examPercentage),
      examContribution: decimal(snapshot.examContribution),
      finalPercentage: decimal(snapshot.finalPercentage),
      grade: snapshot.grade,
      remark: snapshot.remark,
      status: "PUBLISHED",
    },
    select: {
      id: true,
      studentId: true,
      academicSessionId: true,
      termId: true,
      classSubjectId: true,
      finalPercentage: true,
      grade: true,
      remark: true,
      position: true,
      status: true,
      gradingConfigurationId: true,
    },
  });

  return { configuration, snapshot, updated };
}

async function recalculateSubjectRanking(
  tx: Tx,
  subjectResult: {
    id: string;
    schoolId: string;
    academicSessionId: string;
    termId: string;
    classSubjectId: string;
    classId: string;
  },
  subjectRankingScope: "CLASS" | "SECTION",
) {
  const peers = await tx.subjectResult.findMany({
    where: {
      schoolId: subjectResult.schoolId,
      academicSessionId: subjectResult.academicSessionId,
      termId: subjectResult.termId,
      classSubjectId: subjectResult.classSubjectId,
      status: "PUBLISHED",
      isDeleted: false,
    },
    select: { id: true, studentId: true, position: true, finalPercentage: true },
  });

  const peerStudentIds = peers.map((peer) => peer.studentId);
  const enrollmentRows = peerStudentIds.length
    ? await tx.enrollment.findMany({
        where: {
          classId: subjectResult.classId,
          academicSessionId: subjectResult.academicSessionId,
          studentId: { in: peerStudentIds },
          isDeleted: false,
          OR: [{ termId: subjectResult.termId }, { termId: null }],
        },
        select: { studentId: true, termId: true, programId: true, sectionId: true },
      })
    : [];

  // Prefer the exact term enrollment over a session-wide enrollment, matching
  // the cohort-selection rule used by result calculation.
  const enrollmentByStudentId = new Map<string, (typeof enrollmentRows)[number]>();
  for (const enrollment of enrollmentRows) {
    const current = enrollmentByStudentId.get(enrollment.studentId);
    if (!current || (current.termId === null && enrollment.termId === subjectResult.termId)) {
      enrollmentByStudentId.set(enrollment.studentId, enrollment);
    }
  }

  const cohorts = new Map<string, typeof peers>();
  for (const peer of peers) {
    const enrollment = enrollmentByStudentId.get(peer.studentId);
    if (!enrollment) {
      throw new ResultAmendmentRepositoryError(
        "Cannot recalculate subject positions because a published student has no matching enrollment for this academic term.",
        409,
      );
    }
    // Programme cohorts remain separate. SECTION additionally isolates each
    // arm; CLASS compares the same programme across all arms in the class.
    const cohortKey = JSON.stringify([
      enrollment.programId ?? "__NO_PROGRAM__",
      subjectRankingScope === "SECTION"
        ? (enrollment.sectionId ?? "__NO_SECTION__")
        : null,
    ]);
    const bucket = cohorts.get(cohortKey) ?? [];
    bucket.push(peer);
    cohorts.set(cohortKey, bucket);
  }

  const rankedById = new Map<string, number>();
  for (const cohort of cohorts.values()) {
    const ranked = rankCompetition(cohort.map((peer) => ({
      id: peer.id,
      score: toNumber(peer.finalPercentage),
    })));
    for (const item of ranked) rankedById.set(item.id, item.position);
  }

  const oldPositionById = new Map(peers.map((peer) => [peer.id, peer.position]));
  const changes: Array<{ resultId: string; previousPosition: number | null; position: number }> = [];
  for (const peer of peers) {
    const position = rankedById.get(peer.id);
    if (position === undefined) continue;
    const oldPosition = oldPositionById.get(peer.id) ?? null;
    if (oldPosition !== position) {
      await tx.subjectResult.update({ where: { id: peer.id }, data: { position } });
      changes.push({ resultId: peer.id, previousPosition: oldPosition, position });
    }
  }

  return {
    changes,
    currentPosition: rankedById.get(subjectResult.id) ?? null,
  };
}

async function resolveHistoricalProgramId(
  tx: Tx,
  subjectResult: { studentId: string; academicSessionId: string; termId: string },
  termResult: { classId: string; programId: string | null },
): Promise<string | null> {
  if (termResult.programId !== null) return termResult.programId;
  const enrollments = await tx.enrollment.findMany({
    where: {
      studentId: subjectResult.studentId,
      academicSessionId: subjectResult.academicSessionId,
      classId: termResult.classId,
      isDeleted: false,
      OR: [{ termId: subjectResult.termId }, { termId: null }],
    },
    select: { termId: true, programId: true },
  });
  const exactTermEnrollment = enrollments.find((item) => item.termId === subjectResult.termId);
  if (exactTermEnrollment) return exactTermEnrollment.programId;
  return enrollments.find((item) => item.termId === null)?.programId ?? null;
}

async function recalculateTermResult(
  tx: Tx,
  subjectResult: LoadedAmendmentSubjectResult,
  configuration: Configuration,
) {
  const termResult = await tx.termResult.findFirst({
    where: {
      schoolId: subjectResult.schoolId,
      studentId: subjectResult.studentId,
      academicSessionId: subjectResult.academicSessionId,
      termId: subjectResult.termId,
      isDeleted: false,
    },
    select: {
      id: true,
      classId: true,
      programId: true,
      sectionId: true,
      gradingConfigurationId: true,
      status: true,
      averageScore: true,
      totalSubjects: true,
      position: true,
    },
  });
  if (!termResult) return null;
  if (!termResult.gradingConfigurationId || termResult.gradingConfigurationId !== configuration.id) {
    throw new ResultAmendmentRepositoryError(
      "The student's published term result uses a different or unknown grading configuration. The subject amendment cannot safely update the term summary.",
      409,
    );
  }

  const programId = await resolveHistoricalProgramId(tx, subjectResult, termResult);
  // Rebuild from the student's persisted subject-result cohort, not the
  // school's present-day subject catalogue. Class/program assignments may
  // have changed since this historical term was published.
  const subjectResults = await tx.subjectResult.findMany({
    where: {
      schoolId: subjectResult.schoolId,
      studentId: subjectResult.studentId,
      academicSessionId: subjectResult.academicSessionId,
      termId: subjectResult.termId,
      classSubject: {
        is: {
          schoolId: subjectResult.schoolId,
          classId: termResult.classId,
          ...(programId === null
            ? { programId: null }
            : { OR: [{ programId: null }, { programId }] }),
        },
      },
      ...(termResult.status === "PUBLISHED" ? { status: "PUBLISHED" as const } : {}),
      isDeleted: false,
    },
    select: { classSubjectId: true, finalPercentage: true },
  });
  if (subjectResults.length === 0) {
    throw new ResultAmendmentRepositoryError(
      "Cannot refresh the term summary because no subject-result snapshots remain for this student and historical programme cohort.",
      409,
    );
  }
  if (subjectResults.length !== termResult.totalSubjects) {
    throw new ResultAmendmentRepositoryError(
      "The saved term subject count does not match the available subject-result snapshots. Reconcile the historical subject results before applying this amendment.",
      409,
    );
  }

  const scoreRows = subjectResults.map((result) => {
    const band = findGradeBand(toNumber(result.finalPercentage), configuration.gradeBands.map((item) => ({
      minimumScore: toNumber(item.minimumScore),
      maximumScore: toNumber(item.maximumScore),
      grade: item.grade,
      remark: item.remark,
      isPassing: item.isPassing,
      sequence: item.sequence,
    })));
    if (band.isPassing === null) {
      throw new ResultAmendmentRepositoryError(
        `Grade ${band.grade} has no pass/fail definition. Configure the original grading scale before amending this result.`,
        409,
      );
    }
    return { finalPercentage: toNumber(result.finalPercentage), isPassing: band.isPassing };
  });
  const summary = calculateTermSummary(scoreRows, configuration.gradeBands.map((item) => ({
    minimumScore: toNumber(item.minimumScore),
    maximumScore: toNumber(item.maximumScore),
    grade: item.grade,
    remark: item.remark,
    isPassing: item.isPassing,
    sequence: item.sequence,
  })));

  const updated = await tx.termResult.update({
    where: { id: termResult.id },
    data: {
      programId,
      totalScore: decimal(summary.totalScore),
      averageScore: decimal(summary.averageScore),
      totalSubjects: summary.totalSubjects,
      passedSubjects: summary.passedSubjects,
      failedSubjects: summary.failedSubjects,
      grade: summary.grade,
      remark: summary.remark,
    },
    select: { id: true, averageScore: true, totalScore: true, grade: true, remark: true, position: true, status: true, programId: true },
  });

  const termPeers = await tx.termResult.findMany({
    where: {
      schoolId: subjectResult.schoolId,
      academicSessionId: subjectResult.academicSessionId,
      termId: subjectResult.termId,
      classId: termResult.classId,
      programId,
      ...(configuration.rankingScope === "SECTION"
        ? { sectionId: termResult.sectionId }
        : {}),
      status: termResult.status,
      isDeleted: false,
    },
    select: { id: true, averageScore: true, position: true },
  });
  const termRanks = rankCompetition(termPeers.map((peer) => ({ id: peer.id, score: toNumber(peer.averageScore) })));
  const oldTermPositionById = new Map(termPeers.map((peer) => [peer.id, peer.position]));
  const rankingChanges: Array<{ termResultId: string; previousPosition: number | null; position: number }> = [];
  for (const ranked of termRanks) {
    const oldPosition = oldTermPositionById.get(ranked.id) ?? null;
    if (oldPosition !== ranked.position) {
      await tx.termResult.update({ where: { id: ranked.id }, data: { position: ranked.position } });
      rankingChanges.push({ termResultId: ranked.id, previousPosition: oldPosition, position: ranked.position });
    }
  }

  return {
    previous: {
      id: termResult.id,
      averageScore: toNumber(termResult.averageScore),
      position: termResult.position,
      programId: termResult.programId,
    },
    updated: {
      ...updated,
      position: termRanks.find((item) => item.id === termResult.id)?.position ?? null,
    },
    rankingChanges,
  };
}

export async function approveResultAmendmentRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  amendmentId: string,
  note?: string,
) {
  return prisma.$transaction(async (tx) => {
    const lock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT "id"
      FROM "ResultAmendment"
      WHERE "id" = ${amendmentId}
        AND "schoolId" = ${scope.schoolId}
        AND "status" = 'PENDING'
        AND "isDeleted" = false
      FOR UPDATE
    `);
    if (!lock[0]) throw new ResultAmendmentRepositoryError("Pending amendment not found.", 404);

    const amendment = await loadAmendmentForReview(tx, scope, amendmentId);
    if (amendment.requestedById === actorUserId) {
      throw new ResultAmendmentRepositoryError("The person who requested an amendment cannot approve it.", 403);
    }
    // loadAmendmentForReview validates this relation at runtime, but Prisma's
    // inferred return type correctly keeps the optional relation nullable.
    // Narrow it again at the approval boundary before using the snapshot.
    const subjectResult = amendment.subjectResult;
    if (!subjectResult || subjectResult.isDeleted) {
      throw new ResultAmendmentRepositoryError(
        "The amended subject result is no longer available.",
        409,
      );
    }

    const oldPayload = readAmendmentPayload(amendment.oldValue);
    const newPayload = readAmendmentPayload(amendment.newValue);
    if (oldPayload.kind !== "SUBJECT_COMPONENT_SCORE" || newPayload.kind !== "SUBJECT_COMPONENT_SCORE") {
      throw new ResultAmendmentRepositoryError("The amendment snapshot type is not supported.", 409);
    }
    if (
      oldPayload.component.id !== newPayload.component.id ||
      oldPayload.component.gradingComponentId !== newPayload.component.gradingComponentId
    ) {
      throw new ResultAmendmentRepositoryError("The amendment target changed after the request was submitted.", 409);
    }

    const scoreLock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT "id"
      FROM "SubjectComponentScore"
      WHERE "id" = ${oldPayload.component.id}
        AND "schoolId" = ${scope.schoolId}
        AND "isDeleted" = false
      FOR UPDATE
    `);
    if (!scoreLock[0]) throw new ResultAmendmentRepositoryError("The component score no longer exists.", 409);

    const currentScore = await getResultComponentScore(tx, subjectResult, oldPayload.component.gradingComponentId);
    if (currentScore.id !== oldPayload.component.id || toNumber(currentScore.score) !== oldPayload.component.score) {
      throw new ResultAmendmentRepositoryError(
        "The component score has changed since this amendment was requested. Submit a new amendment using the latest value.",
        409,
      );
    }
    const newScore = newPayload.component.score;
    if (newScore < 0 || newScore > toNumber(currentScore.maximumMarks)) {
      throw new ResultAmendmentRepositoryError("The amended score is outside the permitted mark range.", 409);
    }

    const percentage = round2((newScore / toNumber(currentScore.maximumMarks)) * 100);
    const contribution = round2((percentage * toNumber(currentScore.weight)) / 100);
    await tx.subjectComponentScore.update({
      where: { id: currentScore.id },
      data: {
        score: decimal(newScore),
        percentage: decimal(percentage),
        contribution: decimal(contribution),
      },
    });

    const subjectCalculation = await recalculateSubjectResult(tx, subjectResult);
    const subjectRankChanges = await recalculateSubjectRanking(
      tx,
      {
        id: subjectResult.id,
        schoolId: subjectResult.schoolId,
        academicSessionId: subjectResult.academicSessionId,
        termId: subjectResult.termId,
        classSubjectId: subjectResult.classSubjectId,
        classId: subjectResult.classSubject.classId,
      },
      subjectCalculation.configuration.subjectRankingScope ?? "CLASS",
    );
    const termCalculation = await recalculateTermResult(
      tx,
      subjectResult,
      subjectCalculation.configuration,
    );

    const newValue = {
      kind: "SUBJECT_COMPONENT_SCORE",
      component: {
        ...serializeComponentScore({
          ...currentScore,
          score: decimal(newScore),
          percentage: decimal(percentage),
          contribution: decimal(contribution),
        }),
      },
      subjectResult: {
        assessmentPercentage: subjectCalculation.snapshot.assessmentPercentage,
        assessmentContribution: subjectCalculation.snapshot.assessmentContribution,
        examPercentage: subjectCalculation.snapshot.examPercentage,
        examContribution: subjectCalculation.snapshot.examContribution,
        finalPercentage: subjectCalculation.snapshot.finalPercentage,
        grade: subjectCalculation.snapshot.grade,
        remark: subjectCalculation.snapshot.remark,
        position: subjectRankChanges.currentPosition,
      },
      subjectRankingChanges: subjectRankChanges.changes,
      termResult: termCalculation,
      review: { note: note ?? null, reviewedById: actorUserId, reviewedAt: new Date().toISOString() },
    };

    return tx.resultAmendment.update({
      where: { id: amendment.id },
      data: {
        status: "APPROVED",
        approvedById: actorUserId,
        approvedAt: new Date(),
        reviewedById: actorUserId,
        reviewedAt: new Date(),
        reviewNote: note ?? null,
        newValue: jsonObject(newValue),
      },
      select: {
        id: true,
        studentId: true,
        subjectResultId: true,
        status: true,
        approvedById: true,
        approvedAt: true,
        reviewedById: true,
        reviewedAt: true,
        reviewNote: true,
        oldValue: true,
        newValue: true,
      },
    });
  }, { isolationLevel: "Serializable", timeout: 60_000 });
}

export async function rejectResultAmendmentRepository(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  amendmentId: string,
  input: RejectResultAmendmentInput,
) {
  return prisma.$transaction(async (tx) => {
    const lock = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT "id"
      FROM "ResultAmendment"
      WHERE "id" = ${amendmentId}
        AND "schoolId" = ${scope.schoolId}
        AND "status" = 'PENDING'
        AND "isDeleted" = false
      FOR UPDATE
    `);
    if (!lock[0]) throw new ResultAmendmentRepositoryError("Pending amendment not found.", 404);

    const amendment = await loadAmendmentForReview(tx, scope, amendmentId);
    if (amendment.requestedById === actorUserId) {
      throw new ResultAmendmentRepositoryError("The person who requested an amendment cannot reject it.", 403);
    }

    return tx.resultAmendment.update({
      where: { id: amendment.id },
      data: {
        status: "REJECTED",
        reviewedById: actorUserId,
        reviewedAt: new Date(),
        reviewNote: input.reason,
      },
      select: {
        id: true,
        studentId: true,
        subjectResultId: true,
        status: true,
        reviewedById: true,
        reviewedAt: true,
        reviewNote: true,
        oldValue: true,
        newValue: true,
      },
    });
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

export async function getResultAmendmentRepository(
  scope: VerifiedAcademicScope,
  amendmentId: string,
) {
  const item = await prisma.resultAmendment.findFirst({
    where: { id: amendmentId, schoolId: scope.schoolId, isDeleted: false },
    include: {
      student: { select: { id: true, admissionNumber: true, firstName: true, middleName: true, lastName: true } },
      requestedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      reviewedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      approvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      subjectResult: {
        select: {
          id: true,
          academicSessionId: true,
          termId: true,
          finalPercentage: true,
          grade: true,
          remark: true,
          position: true,
          academicSession: { select: { campusId: true } },
          classSubject: { select: { subject: { select: { id: true, name: true, code: true } } } },
        },
      },
    },
  });
  if (!item) throw new ResultAmendmentRepositoryError("Result amendment not found.", 404);
  if (
    scope.campusId &&
    item.subjectResult?.academicSession.campusId !== null &&
    item.subjectResult?.academicSession.campusId !== scope.campusId
  ) {
    throw new ResultAmendmentRepositoryError("This amendment is outside your verified campus scope.", 404);
  }
  return item;
}

export async function listResultAmendmentsRepository(
  scope: VerifiedAcademicScope,
  query: ListResultAmendmentsQuery,
): Promise<ResultAmendmentPage<unknown>> {
  const where: Prisma.ResultAmendmentWhereInput = {
    schoolId: scope.schoolId,
    isDeleted: false,
    ...(query.status ? { status: query.status } : {}),
    ...(query.studentId ? { studentId: query.studentId } : {}),
    ...(query.subjectResultId ? { subjectResultId: query.subjectResultId } : {}),
    ...(query.academicSessionId || query.termId
      ? {
          subjectResult: {
            is: {
              ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
              ...(query.termId ? { termId: query.termId } : {}),
            },
          },
        }
      : {}),
  };
  if (scope.campusId) {
    where.AND = [
      {
        subjectResult: {
          is: {
            academicSession: {
              is: { OR: [{ campusId: scope.campusId }, { campusId: null }] },
            },
          },
        },
      },
    ];
  }
  const skip = (query.page - 1) * query.pageSize;
  const [items, totalItems] = await prisma.$transaction([
    prisma.resultAmendment.findMany({
      where,
      skip,
      take: query.pageSize,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
        requestedBy: { select: { id: true, firstName: true, lastName: true } },
        reviewedBy: { select: { id: true, firstName: true, lastName: true } },
        subjectResult: { select: { id: true, academicSessionId: true, termId: true, finalPercentage: true, grade: true, position: true } },
      },
    }),
    prisma.resultAmendment.count({ where }),
  ]);
  return {
    items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / query.pageSize),
    },
  };
}

