// import { prisma } from "../../database/prisma.js";
// import { Prisma } from "../../generated/prisma/client.js";
// import type {
//   ApplicableGradingConfigurationQuery,
//   ConfigurationListFilters,
//   CreateGradingConfigurationInput,
//   UpdateGradingConfigurationInput,
//   RepairActiveGradingConfigurationPassFailInput,
//   VerifiedAcademicScope,
// } from "./grading-configurations.types.js";






// const configurationInclude = {
//   components: {
//     where: { isDeleted: false },
//     orderBy: [
//       { sequence: "asc" },
//       { createdAt: "asc" },
//     ],
//   },

//   gradeBands: {
//     where: { isDeleted: false },
//     orderBy: [
//       { sequence: "asc" },
//       { minimumScore: "asc" },
//     ],
//   },

//   academicSession: {
//     select: {
//       id: true,
//       schoolId: true,
//       campusId: true,
//       name: true,
//       startDate: true,
//       endDate: true,
//       isCurrent: true,
//       isActive: true,
//       campus: {
//         select: {
//           id: true,
//           name: true,
//           isActive: true,
//         },
//       },
//     },
//   },

//   term: {
//     select: {
//       id: true,
//       academicSessionId: true,
//       name: true,
//       sequence: true,
//       isCurrent: true,
//       isActive: true,
//     },
//   },
// } satisfies Prisma.GradingConfigurationInclude;

// export type GradingConfigurationRecord = Prisma.GradingConfigurationGetPayload<{
//   include: typeof configurationInclude;
// }>;

// type Tx = Prisma.TransactionClient;
// type Definition = Pick<CreateGradingConfigurationInput, "components" | "gradeBands">;

// export class GradingConfigurationError extends Error {
//   constructor(message: string, public readonly statusCode = 400) {
//     super(message);
//     this.name = "GradingConfigurationError";
//   }
// }

// function campusSessionWhere(campusId?: string): Prisma.GradingConfigurationWhereInput {
//   if (!campusId) return {};
//   return {
//     academicSession: {
//       is: {
//         OR: [{ campusId }, { campusId: null }],
//       },
//     },
//   };
// }

// function validateComponents(components: Definition["components"]): void {
//   if (components.length !== 3) {
//     throw new GradingConfigurationError(
//       "A grading configuration must contain exactly CA 1, CA 2 and Examination.",
//     );
//   }

//   const ordered = [...components].sort((a, b) => a.sequence - b.sequence);
//   if (
//     ordered[0]?.type !== "ASSESSMENT" ||
//     ordered[1]?.type !== "ASSESSMENT" ||
//     ordered[2]?.type !== "EXAM"
//   ) {
//     throw new GradingConfigurationError(
//       "Components 1 and 2 must be assessments (CA 1 and CA 2); component 3 must be the examination.",
//     );
//   }

//   const sequences = components.map((item) => item.sequence);
//   if (new Set(sequences).size !== 3 || ![1, 2, 3].every((value) => sequences.includes(value))) {
//     throw new GradingConfigurationError("Component sequence must contain exactly 1, 2 and 3.");
//   }

//   const normalizedNames = components.map((item) => item.name.trim().toLocaleLowerCase());
//   if (new Set(normalizedNames).size !== 3) {
//     throw new GradingConfigurationError("Component names must be unique.");
//   }

//   const totalWeightHundredths = components.reduce(
//     (sum, item) => sum + Math.round(item.weight * 100),
//     0,
//   );
//   if (totalWeightHundredths !== 10_000) {
//     throw new GradingConfigurationError(
//       `Component weights must total 100.00%. Current total: ${(totalWeightHundredths / 100).toFixed(2)}%.`,
//     );
//   }

//   if (components.some((item) => item.maximumMarks <= 0)) {
//     throw new GradingConfigurationError("Every component must have maximum marks greater than zero.");
//   }
// }

// type GradeBandValidationInput = Array<
//   Omit<Definition["gradeBands"][number], "isPassing"> & {
//     isPassing?: boolean | null;
//   }
// >;

// function validateGradeBands(gradeBands: GradeBandValidationInput): void {
//   if (gradeBands.length < 2) {
//     throw new GradingConfigurationError("At least two grade bands are required.");
//   }

//   const bandsWithoutPassFail = gradeBands.filter(
//     (band) => band.isPassing === null || band.isPassing === undefined,
//   );
//   if (bandsWithoutPassFail.length > 0) {
//     const labels = bandsWithoutPassFail.map((band) => band.grade || `sequence ${band.sequence}`);
//     throw new GradingConfigurationError(
//       `Pass/fail status is missing for ${labels.join(", ")}. Mark every grade band as Passing or Failing.`,
//     );
//   }

//   if (!gradeBands.some((band) => band.isPassing === true)) {
//     throw new GradingConfigurationError(
//       "At least one grade band must be marked as passing.",
//     );
//   }
//   if (!gradeBands.some((band) => band.isPassing === false)) {
//     throw new GradingConfigurationError(
//       "At least one grade band must be marked as failing.",
//     );
//   }

//   const sorted = [...gradeBands].sort((a, b) => a.minimumScore - b.minimumScore);
//   if (Math.round((sorted[0]?.minimumScore ?? -1) * 100) !== 0) {
//     throw new GradingConfigurationError("The grading scale must start at 0.00%.");
//   }
//   if (Math.round((sorted.at(-1)?.maximumScore ?? -1) * 100) !== 10_000) {
//     throw new GradingConfigurationError("The grading scale must end at 100.00%.");
//   }

//   const normalizedGrades = gradeBands.map((band) => band.grade.trim().toLocaleLowerCase());
//   if (new Set(normalizedGrades).size !== gradeBands.length) {
//     throw new GradingConfigurationError("Grade labels must be unique within a configuration.");
//   }

//   const sequences = gradeBands.map((band) => band.sequence);
//   if (new Set(sequences).size !== gradeBands.length) {
//     throw new GradingConfigurationError("Grade-band sequence values must be unique.");
//   }

//   for (let index = 0; index < sorted.length; index += 1) {
//     const band = sorted[index]!;
//     if (band.minimumScore > band.maximumScore) {
//       throw new GradingConfigurationError("A grade band's minimum score cannot exceed its maximum score.");
//     }
//     if (band.sequence !== index + 1) {
//       throw new GradingConfigurationError(
//         "Grade-band sequence must follow score order, starting at 1.",
//       );
//     }
//     if (index > 0) {
//       const previousMaximum = Math.round(sorted[index - 1]!.maximumScore * 100);
//       const currentMinimum = Math.round(band.minimumScore * 100);
//       if (currentMinimum !== previousMaximum + 1) {
//         throw new GradingConfigurationError(
//           "Grade bands must be contiguous without gaps or overlaps. For example: 0.00–49.99, 50.00–59.99.",
//         );
//       }
//     }
//   }
// }

// type DefinitionValidationInput = {
//   components: Definition["components"];
//   // Allows historical database rows to be checked while still rejecting NULL.
//   gradeBands: GradeBandValidationInput;
// };

// function validateDefinition(definition: DefinitionValidationInput): void {
//   validateComponents(definition.components);
//   validateGradeBands(definition.gradeBands);
// }

// function mapComponentInput(components: Definition["components"]) {
//   return components.map((component) => ({
//     name: component.name.trim(),
//     type: component.type,
//     maximumMarks: component.maximumMarks,
//     weight: component.weight,
//     sequence: component.sequence,
//   }));
// }

// function mapGradeBandInput(gradeBands: Definition["gradeBands"]) {
//   return gradeBands.map((band) => ({
//     minimumScore: band.minimumScore,
//     maximumScore: band.maximumScore,
//     grade: band.grade.trim(),
//     remark: band.remark.trim(),
//     isPassing: band.isPassing,
//     sequence: band.sequence,
//   }));
// }

// /** Locks and rechecks the academic period inside the same write transaction. */
// async function lockWritableAcademicPeriod(
//   tx: Tx,
//   scope: VerifiedAcademicScope,
//   academicSessionId: string,
//   termId: string | null,
//   lockSession: "SHARE" | "UPDATE",
// ): Promise<void> {
//   const sessionRows = lockSession === "UPDATE"
//     ? await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//         SELECT "id", "isActive"
//         FROM "AcademicSession"
//         WHERE "id" = ${academicSessionId}
//           AND "schoolId" = ${scope.schoolId}
//           AND "isDeleted" = false
//         FOR UPDATE
//       `)
//     : await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//         SELECT "id", "isActive"
//         FROM "AcademicSession"
//         WHERE "id" = ${academicSessionId}
//           AND "schoolId" = ${scope.schoolId}
//           AND "isDeleted" = false
//         FOR SHARE
//       `);

//   const session = sessionRows[0];
//   if (!session) {
//     throw new GradingConfigurationError("The selected academic session could not be found.", 404);
//   }
//   if (!session.isActive) {
//     throw new GradingConfigurationError(
//       "The selected academic session is inactive and is available for historical viewing only.",
//       409,
//     );
//   }

//   if (termId) {
//     const termRows = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//       SELECT "id", "isActive"
//       FROM "Term"
//       WHERE "id" = ${termId}
//         AND "academicSessionId" = ${academicSessionId}
//         AND "isDeleted" = false
//       FOR SHARE
//     `);
//     const term = termRows[0];
//     if (!term) {
//       throw new GradingConfigurationError(
//         "The selected term does not belong to this academic session or is unavailable.",
//         404,
//       );
//     }
//     if (!term.isActive) {
//       throw new GradingConfigurationError(
//         "The selected term is inactive and is available for historical viewing only.",
//         409,
//       );
//     }
//   }

//   if (scope.campusId) {
//     const campusRows = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
//       SELECT "id", "isActive"
//       FROM "Campus"
//       WHERE "id" = ${scope.campusId}
//         AND "schoolId" = ${scope.schoolId}
//         AND "isDeleted" = false
//       FOR SHARE
//     `);
//     const campus = campusRows[0];
//     if (!campus) {
//       throw new GradingConfigurationError("Campus not found for this school.", 404);
//     }
//     if (!campus.isActive) {
//       throw new GradingConfigurationError("Records for an inactive campus are read-only.", 409);
//     }
//   }
// }

// async function lockConfigurationRow(
//   tx: Tx,
//   schoolId: string,
//   configurationId: string,
// ): Promise<void> {
//   const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "GradingConfiguration"
//     WHERE "id" = ${configurationId}
//       AND "schoolId" = ${schoolId}
//       AND "isDeleted" = false
//     FOR UPDATE
//   `);
//   if (rows.length === 0) {
//     throw new GradingConfigurationError("Grading configuration not found.", 404);
//   }
// }

// function assertDraft(status: string): void {
//   if (status !== "DRAFT") {
//     throw new GradingConfigurationError(
//       "Only draft grading configurations can be edited. Active and archived configurations are immutable.",
//       409,
//     );
//   }
// }

// function assertReadyToActivate(configuration: GradingConfigurationRecord): void {
//   validateDefinition({
//     components: configuration.components.map((component) => ({
//       name: component.name,
//       type: component.type,
//       maximumMarks: Number(component.maximumMarks),
//       weight: Number(component.weight),
//       sequence: component.sequence,
//     })),
//     gradeBands: configuration.gradeBands.map((band) => ({
//       minimumScore: Number(band.minimumScore),
//       maximumScore: Number(band.maximumScore),
//       grade: band.grade,
//       remark: band.remark,
//       isPassing: band.isPassing,
//       sequence: band.sequence,
//     })),
//   });
// }

// export async function listGradingConfigurations(
//   scope: VerifiedAcademicScope,
//   filters: ConfigurationListFilters & { page: number; pageSize: number },
// ) {
//   const where: Prisma.GradingConfigurationWhereInput = {
//     schoolId: scope.schoolId,
//     isDeleted: false,
//     ...(filters.academicSessionId ? { academicSessionId: filters.academicSessionId } : {}),
//     ...(filters.termId ? { termId: filters.termId } : {}),
//     ...(filters.status ? { status: filters.status } : {}),
//     ...campusSessionWhere(scope.campusId),
//   };

//   const [items, totalItems] = await prisma.$transaction([
//     prisma.gradingConfiguration.findMany({
//       where,
//       include: configurationInclude,
//       orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
//       skip: (filters.page - 1) * filters.pageSize,
//       take: filters.pageSize,
//     }),
//     prisma.gradingConfiguration.count({ where }),
//   ]);

//   return {
//     items,
//     pagination: {
//       page: filters.page,
//       pageSize: filters.pageSize,
//       totalItems,
//       totalPages: Math.ceil(totalItems / filters.pageSize),
//     },
//   };
// }

// export async function getGradingConfiguration(
//   scope: VerifiedAcademicScope,
//   configurationId: string,
// ): Promise<GradingConfigurationRecord> {
//   const configuration = await prisma.gradingConfiguration.findFirst({
//     where: {
//       id: configurationId,
//       schoolId: scope.schoolId,
//       isDeleted: false,
//       ...campusSessionWhere(scope.campusId),
//     },
//     include: configurationInclude,
//   });

//   if (!configuration) {
//     throw new GradingConfigurationError(
//       "Grading configuration not found.",
//       404,
//     );
//   }

//   return configuration;
// }


// export async function createGradingConfiguration(
//   scope: VerifiedAcademicScope,
//   input: Omit<CreateGradingConfigurationInput, "campusId">,
// ): Promise<GradingConfigurationRecord> {
//   validateDefinition(input);

//   return prisma.$transaction(async (tx) => {
//     await lockWritableAcademicPeriod(
//       tx,
//       scope,
//       input.academicSessionId,
//       input.termId ?? null,
//       "SHARE",
//     );

//     return tx.gradingConfiguration.create({
//       data: {
//         schoolId: scope.schoolId,
//         academicSessionId: input.academicSessionId,
//         termId: input.termId ?? null,
//         name: input.name.trim(),
//         entryMode: input.entryMode,
//         rankingScope: input.rankingScope ?? "CLASS",
//         status: "DRAFT",
//         components: { create: mapComponentInput(input.components) },
//         gradeBands: { create: mapGradeBandInput(input.gradeBands) },
//       },
//       include: configurationInclude,
//     });
//   }, { isolationLevel: "ReadCommitted" });
// }

// export async function updateGradingConfiguration(
//   scope: VerifiedAcademicScope,
//   configurationId: string,
//   input: UpdateGradingConfigurationInput,
// ): Promise<GradingConfigurationRecord> {
//   return prisma.$transaction(async (tx) => {
//     await lockConfigurationRow(tx, scope.schoolId, configurationId);

//     const existing = await tx.gradingConfiguration.findFirst({
//       where: {
//         id: configurationId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: { id: true, academicSessionId: true, termId: true, status: true },
//     });
//     if (!existing) throw new GradingConfigurationError("Grading configuration not found.", 404);
//     assertDraft(existing.status);
//     await lockWritableAcademicPeriod(
//       tx,
//       scope,
//       existing.academicSessionId,
//       existing.termId,
//       "SHARE",
//     );

//     if (input.components) {
//       await tx.gradingComponent.deleteMany({ where: { configurationId } });
//       await tx.gradingComponent.createMany({
//         data: mapComponentInput(input.components).map((component) => ({
//           configurationId,
//           ...component,
//         })),
//       });
//     }

//     if (input.gradeBands) {
//       await tx.gradeBand.deleteMany({ where: { configurationId } });
//       await tx.gradeBand.createMany({
//         data: mapGradeBandInput(input.gradeBands).map((band) => ({
//           configurationId,
//           ...band,
//         })),
//       });
//     }

//     return tx.gradingConfiguration.update({
//       where: { id: configurationId },
//       data: {
//         ...(input.name !== undefined ? { name: input.name.trim() } : {}),
//         ...(input.entryMode !== undefined ? { entryMode: input.entryMode } : {}),
//         ...(input.rankingScope !== undefined
//           ? { rankingScope: input.rankingScope }
//           : {}),
//       },
//       include: configurationInclude,
//     });
//   }, { isolationLevel: "ReadCommitted" });
// }

// /**
//  * One-time repair of missing pass/fail metadata on an ACTIVE configuration.
//  * This deliberately cannot change existing non-null classifications or any
//  * score boundaries, grade labels, remarks, components or configuration status.
//  * It is blocked after subject or term results for the target term are published.
//  */
// export async function repairActiveGradingConfigurationPassFail(
//   scope: VerifiedAcademicScope,
//   configurationId: string,
//   input: RepairActiveGradingConfigurationPassFailInput,
//   actorUserId: string,
// ): Promise<GradingConfigurationRecord> {
//   return prisma.$transaction(async (tx) => {
//     await lockConfigurationRow(tx, scope.schoolId, configurationId);

//     const current = await tx.gradingConfiguration.findFirst({
//       where: {
//         id: configurationId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: {
//         id: true,
//         name: true,
//         status: true,
//         academicSessionId: true,
//         termId: true,
//       },
//     });
//     if (!current) {
//       throw new GradingConfigurationError("Grading configuration not found.", 404);
//     }
//     if (current.status !== "ACTIVE") {
//       throw new GradingConfigurationError(
//         "This repair endpoint is only for an ACTIVE configuration. Edit DRAFT configurations through the normal update workflow.",
//         409,
//       );
//     }
//     if (current.termId && current.termId !== input.termId) {
//       throw new GradingConfigurationError(
//         "The selected term does not match this term-specific grading configuration.",
//         409,
//       );
//     }

//     await lockWritableAcademicPeriod(
//       tx,
//       scope,
//       current.academicSessionId,
//       input.termId,
//       "UPDATE",
//     );

//     // Confirm that this is the configuration actually used for the selected term:
//     // term-specific policy first, then the session-wide fallback.
//     const termSpecificConfiguration = await tx.gradingConfiguration.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: current.academicSessionId,
//         termId: input.termId,
//         status: "ACTIVE",
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: { id: true },
//     });
//     const applicableConfiguration = termSpecificConfiguration ?? await tx.gradingConfiguration.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: current.academicSessionId,
//         termId: null,
//         status: "ACTIVE",
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: { id: true },
//     });
//     if (applicableConfiguration?.id !== configurationId) {
//       throw new GradingConfigurationError(
//         "This configuration is not the active grading policy applicable to the selected term. Refresh the applicable configuration and try again.",
//         409,
//       );
//     }

//     const targetClass = await tx.academicClass.findFirst({
//       where: {
//         id: input.classId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//         isActive: true,
//       },
//       select: { id: true, name: true },
//     });
//     if (!targetClass) {
//       throw new GradingConfigurationError(
//         "The selected class is not active or does not belong to this school.",
//         404,
//       );
//     }

//     const classSubjects = await tx.classSubject.findMany({
//       where: {
//         schoolId: scope.schoolId,
//         classId: targetClass.id,
//         isDeleted: false,
//         isActive: true,
//       },
//       select: { id: true },
//     });
//     if (classSubjects.length === 0) {
//       throw new GradingConfigurationError(
//         "The selected class has no active subject assignments.",
//         409,
//       );
//     }
//     const classSubjectIds = classSubjects.map((item) => item.id);

//     const existingBands = await tx.gradeBand.findMany({
//       where: { configurationId, isDeleted: false },
//       select: {
//         id: true,
//         grade: true,
//         minimumScore: true,
//         maximumScore: true,
//         isPassing: true,
//         sequence: true,
//       },
//       orderBy: [{ sequence: "asc" }, { minimumScore: "asc" }],
//     });

//     const submittedIds = input.gradeBands.map((band) => band.gradeBandId);
//     const existingIds = existingBands.map((band) => band.id);
//     if (
//       submittedIds.length !== existingIds.length ||
//       existingIds.some((id) => !submittedIds.includes(id))
//     ) {
//       throw new GradingConfigurationError(
//         "Submit every current grade band exactly once. The repair operation cannot add, remove or replace grade bands.",
//         400,
//       );
//     }

//     const statusByBandId = new Map(
//       input.gradeBands.map((band) => [band.gradeBandId, band.isPassing] as const),
//     );
//     const attemptedReclassification = existingBands.filter(
//       (band) => band.isPassing !== null && statusByBandId.get(band.id) !== band.isPassing,
//     );
//     if (attemptedReclassification.length > 0) {
//       throw new GradingConfigurationError(
//         `This repair can only fill missing pass/fail values. Existing classifications cannot be changed: ${attemptedReclassification.map((band) => band.grade).join(", ")}.`,
//         409,
//       );
//     }

//     const effectiveBands = existingBands.map((band) => ({
//       ...band,
//       isPassing: band.isPassing ?? statusByBandId.get(band.id)!,
//     }));
//     if (!effectiveBands.some((band) => band.isPassing)) {
//       throw new GradingConfigurationError("At least one grade band must be marked as Passing.");
//     }
//     if (!effectiveBands.some((band) => !band.isPassing)) {
//       throw new GradingConfigurationError("At least one grade band must be marked as Failing.");
//     }

//     const [publishedSubjectResult, publishedTermResult, activePublicationBatch] = await Promise.all([
//       tx.subjectResult.findFirst({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: current.academicSessionId,
//           termId: input.termId,
//           classSubjectId: { in: classSubjectIds },
//           gradingConfigurationId: configurationId,
//           status: "PUBLISHED",
//           isDeleted: false,
//         },
//         select: { id: true },
//       }),
//       tx.termResult.findFirst({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: current.academicSessionId,
//           termId: input.termId,
//           classId: targetClass.id,
//           gradingConfigurationId: configurationId,
//           status: "PUBLISHED",
//           isDeleted: false,
//         },
//         select: { id: true },
//       }),
//       tx.resultPublicationBatch.findFirst({
//         where: {
//           schoolId: scope.schoolId,
//           academicSessionId: current.academicSessionId,
//           termId: input.termId,
//           classId: targetClass.id,
//           gradingConfigurationId: configurationId,
//           status: { in: ["SUBMITTED", "APPROVED", "PUBLISHED"] },
//           isDeleted: false,
//         },
//         select: { id: true, status: true },
//       }),
//     ]);
//     if (publishedSubjectResult || publishedTermResult) {
//       throw new GradingConfigurationError(
//         "Pass/fail metadata cannot be repaired after subject or term results for this academic term have been published. Use the formal result-amendment workflow instead.",
//         409,
//       );
//     }
//     if (activePublicationBatch) {
//       throw new GradingConfigurationError(
//         `A ${activePublicationBatch.status.toLocaleLowerCase()} result-publication batch already exists for this class and term. Complete or reject that batch before repairing grading metadata.`,
//         409,
//       );
//     }

//     // The term calculator requires all subject results in this period to point
//     // to the currently applicable configuration. Do not silently remap them.
//     const mislinkedSubjectResult = await tx.subjectResult.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: current.academicSessionId,
//         termId: input.termId,
//         classSubjectId: { in: classSubjectIds },
//         isDeleted: false,
//         OR: [
//           { gradingConfigurationId: null },
//           { gradingConfigurationId: { not: configurationId } },
//         ],
//       },
//       select: { id: true },
//     });
//     if (mislinkedSubjectResult) {
//       throw new GradingConfigurationError(
//         "At least one subject result in this term is linked to a different or missing grading configuration. Resolve that mapping before repairing pass/fail metadata.",
//         409,
//       );
//     }

//     const mislinkedTermResult = await tx.termResult.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: current.academicSessionId,
//         termId: input.termId,
//         classId: targetClass.id,
//         isDeleted: false,
//         OR: [
//           { gradingConfigurationId: null },
//           { gradingConfigurationId: { not: configurationId } },
//         ],
//       },
//       select: { id: true },
//     });
//     if (mislinkedTermResult) {
//       throw new GradingConfigurationError(
//         "At least one existing term result is linked to a different or missing grading configuration. Resolve that mapping before repairing pass/fail metadata.",
//         409,
//       );
//     }

//     let updatedCount = 0;
//     for (const band of existingBands) {
//       if (band.isPassing !== null) continue;
//       const result = await tx.gradeBand.updateMany({
//         where: {
//           id: band.id,
//           configurationId,
//           isDeleted: false,
//           isPassing: null,
//         },
//         data: { isPassing: statusByBandId.get(band.id)! },
//       });
//       updatedCount += result.count;
//     }

//     const repaired = await tx.gradingConfiguration.findFirst({
//       where: {
//         id: configurationId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//       },
//       include: configurationInclude,
//     });
//     if (!repaired) {
//       throw new GradingConfigurationError("Grading configuration not found after repair.", 404);
//     }

//     console.info("[GRADING_CONFIG][PASS_FAIL_METADATA_REPAIR]", {
//       actorUserId,
//       schoolId: scope.schoolId,
//       configurationId,
//       configurationName: current.name,
//       academicSessionId: current.academicSessionId,
//       termId: input.termId,
//       classId: targetClass.id,
//       className: targetClass.name,
//       gradeBandsUpdated: updatedCount,
//       gradeBands: repaired.gradeBands.map((band) => ({
//         id: band.id,
//         grade: band.grade,
//         minimumScore: Number(band.minimumScore),
//         maximumScore: Number(band.maximumScore),
//         isPassing: band.isPassing,
//       })),
//     });

//     return repaired;
//   }, { isolationLevel: "Serializable", timeout: 30_000 });
// }

// export async function activateGradingConfiguration(
//   scope: VerifiedAcademicScope,
//   configurationId: string,
// ): Promise<GradingConfigurationRecord> {
//   return prisma.$transaction(async (tx) => {
//     await lockConfigurationRow(tx, scope.schoolId, configurationId);

//     const current = await tx.gradingConfiguration.findFirst({
//       where: {
//         id: configurationId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: { id: true, academicSessionId: true, termId: true, status: true },
//     });
//     if (!current) throw new GradingConfigurationError("Grading configuration not found.", 404);
//     assertDraft(current.status);

//     // The session row is the serialization point for all configurations in
//     // this session, including both session-wide and term-specific scopes.
//     await lockWritableAcademicPeriod(
//       tx,
//       scope,
//       current.academicSessionId,
//       current.termId,
//       "UPDATE",
//     );

//     const configuration = await tx.gradingConfiguration.findFirst({
//       where: { id: configurationId, schoolId: scope.schoolId, isDeleted: false },
//       include: configurationInclude,
//     });
//     if (!configuration) throw new GradingConfigurationError("Grading configuration not found.", 404);
//     assertReadyToActivate(configuration);

//     const activeForSameScope = await tx.gradingConfiguration.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: configuration.academicSessionId,
//         termId: configuration.termId,
//         status: "ACTIVE",
//         isDeleted: false,
//         id: { not: configurationId },
//       },
//       select: { id: true, name: true },
//     });
//     if (activeForSameScope) {
//       throw new GradingConfigurationError(
//         `Another configuration ("${activeForSameScope.name}") is already active for this academic scope. Archive it before activating this one.`,
//         409,
//       );
//     }

//     return tx.gradingConfiguration.update({
//       where: { id: configurationId },
//       data: { status: "ACTIVE" },
//       include: configurationInclude,
//     });
//   }, { isolationLevel: "ReadCommitted" });
// }

// /**
//  * Return an ACTIVE configuration to DRAFT only when it has never been used.
//  *
//  * We deliberately include soft-deleted rows in the usage checks. They are
//  * retained for audit/history and must not be treated as if the configuration
//  * had never been used.
//  */
// export async function revertActiveGradingConfigurationToDraft(
//   scope: VerifiedAcademicScope,
//   configurationId: string,
// ): Promise<GradingConfigurationRecord> {
//   return prisma.$transaction(async (tx) => {
//     // Serialize lifecycle changes for this configuration and academic session.
//     await lockConfigurationRow(tx, scope.schoolId, configurationId);

//     const current = await tx.gradingConfiguration.findFirst({
//       where: {
//         id: configurationId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: {
//         id: true,
//         name: true,
//         academicSessionId: true,
//         termId: true,
//         status: true,
//       },
//     });

//     if (!current) {
//       throw new GradingConfigurationError("Grading configuration not found.", 404);
//     }

//     if (current.status !== "ACTIVE") {
//       throw new GradingConfigurationError(
//         "Only an active grading configuration can be returned to Draft. Archived configurations cannot be reactivated.",
//         409,
//       );
//     }

//     // Keep the existing academic-period write rules. Historical/inactive
//     // sessions and terms remain read-only.
//     await lockWritableAcademicPeriod(
//       tx,
//       scope,
//       current.academicSessionId,
//       current.termId,
//       "UPDATE",
//     );

//     // A configuration is considered used if a result or publication record
//     // references it. Do not filter isDeleted: true rows; they are still part
//     // of the historical record and can carry published result snapshots.
//     const [subjectResult, termResult, publicationBatch, usedComponent] =
//       await Promise.all([
//         tx.subjectResult.findFirst({
//           where: {
//             schoolId: scope.schoolId,
//             gradingConfigurationId: configurationId,
//           },
//           select: { id: true },
//         }),
//         tx.termResult.findFirst({
//           where: {
//             schoolId: scope.schoolId,
//             gradingConfigurationId: configurationId,
//           },
//           select: { id: true },
//         }),
//         tx.resultPublicationBatch.findFirst({
//           where: {
//             schoolId: scope.schoolId,
//             gradingConfigurationId: configurationId,
//           },
//           select: { id: true, status: true },
//         }),
//         tx.gradingComponent.findFirst({
//           where: {
//             configurationId,
//             OR: [
//               { assessments: { some: {} } },
//               { examSubjects: { some: {} } },
//               { resultScores: { some: {} } },
//             ],
//           },
//           select: { id: true, name: true },
//         }),
//       ]);

//     if (subjectResult || termResult || publicationBatch) {
//       throw new GradingConfigurationError(
//         "This grading configuration is already linked to saved subject results, term results or a result-publication batch. It cannot be returned to Draft. Archive it and create a new draft configuration for changes.",
//         409,
//       );
//     }

//     if (usedComponent) {
//       throw new GradingConfigurationError(
//         `The grading component "${usedComponent.name}" is already linked to an assessment, exam paper or saved component score. This configuration cannot be returned to Draft. Archive it and create a new draft configuration for changes.`,
//         409,
//       );
//     }

//     return tx.gradingConfiguration.update({
//       where: { id: configurationId },
//       data: { status: "DRAFT" },
//       include: configurationInclude,
//     });
//   }, { isolationLevel: "Serializable", timeout: 30_000 });
// }

// export async function archiveGradingConfiguration(
//   scope: VerifiedAcademicScope,
//   configurationId: string,
// ): Promise<GradingConfigurationRecord> {
//   return prisma.$transaction(async (tx) => {
//     await lockConfigurationRow(tx, scope.schoolId, configurationId);

//     const existing = await tx.gradingConfiguration.findFirst({
//       where: {
//         id: configurationId,
//         schoolId: scope.schoolId,
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       select: { id: true, academicSessionId: true, termId: true, status: true },
//     });
//     if (!existing) throw new GradingConfigurationError("Grading configuration not found.", 404);
//     if (existing.status === "ARCHIVED") {
//       return tx.gradingConfiguration.findFirstOrThrow({
//         where: { id: configurationId },
//         include: configurationInclude,
//       });
//     }

//     await lockWritableAcademicPeriod(
//       tx,
//       scope,
//       existing.academicSessionId,
//       existing.termId,
//       "UPDATE",
//     );

//     return tx.gradingConfiguration.update({
//       where: { id: configurationId },
//       data: { status: "ARCHIVED" },
//       include: configurationInclude,
//     });
//   }, { isolationLevel: "ReadCommitted" });
// }

// export async function getApplicableGradingConfiguration(
//   scope: VerifiedAcademicScope,
//   query: ApplicableGradingConfigurationQuery & { academicSessionId: string; termId?: string },
// ): Promise<GradingConfigurationRecord | null> {
//   if (query.termId) {
//     const termConfiguration = await prisma.gradingConfiguration.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         academicSessionId: query.academicSessionId,
//         termId: query.termId,
//         status: "ACTIVE",
//         isDeleted: false,
//         ...campusSessionWhere(scope.campusId),
//       },
//       include: configurationInclude,
//     });
//     if (termConfiguration) return termConfiguration;
//   }

//   return prisma.gradingConfiguration.findFirst({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: query.academicSessionId,
//       termId: null,
//       status: "ACTIVE",
//       isDeleted: false,
//       ...campusSessionWhere(scope.campusId),
//     },
//     include: configurationInclude,
//   });
// }
import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import type {
  ApplicableGradingConfigurationQuery,
  ConfigurationListFilters,
  CreateGradingConfigurationInput,
  UpdateGradingConfigurationInput,
  RepairActiveGradingConfigurationPassFailInput,
  VerifiedAcademicScope,
} from "./grading-configurations.types.js";






const configurationInclude = {
  components: {
    where: { isDeleted: false },
    orderBy: [
      { sequence: "asc" },
      { createdAt: "asc" },
    ],
  },

  gradeBands: {
    where: { isDeleted: false },
    orderBy: [
      { sequence: "asc" },
      { minimumScore: "asc" },
    ],
  },

  academicSession: {
    select: {
      id: true,
      schoolId: true,
      campusId: true,
      name: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      isActive: true,
      campus: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
  },

  term: {
    select: {
      id: true,
      academicSessionId: true,
      name: true,
      sequence: true,
      isCurrent: true,
      isActive: true,
    },
  },
} satisfies Prisma.GradingConfigurationInclude;

export type GradingConfigurationRecord = Prisma.GradingConfigurationGetPayload<{
  include: typeof configurationInclude;
}>;

type Tx = Prisma.TransactionClient;
type Definition = Pick<CreateGradingConfigurationInput, "components" | "gradeBands">;

export class GradingConfigurationError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "GradingConfigurationError";
  }
}

function campusSessionWhere(campusId?: string): Prisma.GradingConfigurationWhereInput {
  if (!campusId) return {};
  return {
    academicSession: {
      is: {
        OR: [{ campusId }, { campusId: null }],
      },
    },
  };
}

function validateComponents(components: Definition["components"]): void {
  if (components.length !== 3) {
    throw new GradingConfigurationError(
      "A grading configuration must contain exactly CA 1, CA 2 and Examination.",
    );
  }

  const ordered = [...components].sort((a, b) => a.sequence - b.sequence);
  if (
    ordered[0]?.type !== "ASSESSMENT" ||
    ordered[1]?.type !== "ASSESSMENT" ||
    ordered[2]?.type !== "EXAM"
  ) {
    throw new GradingConfigurationError(
      "Components 1 and 2 must be assessments (CA 1 and CA 2); component 3 must be the examination.",
    );
  }

  const sequences = components.map((item) => item.sequence);
  if (new Set(sequences).size !== 3 || ![1, 2, 3].every((value) => sequences.includes(value))) {
    throw new GradingConfigurationError("Component sequence must contain exactly 1, 2 and 3.");
  }

  const normalizedNames = components.map((item) => item.name.trim().toLocaleLowerCase());
  if (new Set(normalizedNames).size !== 3) {
    throw new GradingConfigurationError("Component names must be unique.");
  }

  const totalWeightHundredths = components.reduce(
    (sum, item) => sum + Math.round(item.weight * 100),
    0,
  );
  if (totalWeightHundredths !== 10_000) {
    throw new GradingConfigurationError(
      `Component weights must total 100.00%. Current total: ${(totalWeightHundredths / 100).toFixed(2)}%.`,
    );
  }

  if (components.some((item) => item.maximumMarks <= 0)) {
    throw new GradingConfigurationError("Every component must have maximum marks greater than zero.");
  }
}

type GradeBandValidationInput = Array<
  Omit<Definition["gradeBands"][number], "isPassing"> & {
    isPassing?: boolean | null;
  }
>;

function validateGradeBands(gradeBands: GradeBandValidationInput): void {
  if (gradeBands.length < 2) {
    throw new GradingConfigurationError("At least two grade bands are required.");
  }

  const bandsWithoutPassFail = gradeBands.filter(
    (band) => band.isPassing === null || band.isPassing === undefined,
  );
  if (bandsWithoutPassFail.length > 0) {
    const labels = bandsWithoutPassFail.map((band) => band.grade || `sequence ${band.sequence}`);
    throw new GradingConfigurationError(
      `Pass/fail status is missing for ${labels.join(", ")}. Mark every grade band as Passing or Failing.`,
    );
  }

  if (!gradeBands.some((band) => band.isPassing === true)) {
    throw new GradingConfigurationError(
      "At least one grade band must be marked as passing.",
    );
  }
  if (!gradeBands.some((band) => band.isPassing === false)) {
    throw new GradingConfigurationError(
      "At least one grade band must be marked as failing.",
    );
  }

  const sorted = [...gradeBands].sort((a, b) => a.minimumScore - b.minimumScore);
  if (Math.round((sorted[0]?.minimumScore ?? -1) * 100) !== 0) {
    throw new GradingConfigurationError("The grading scale must start at 0.00%.");
  }
  if (Math.round((sorted.at(-1)?.maximumScore ?? -1) * 100) !== 10_000) {
    throw new GradingConfigurationError("The grading scale must end at 100.00%.");
  }

  const normalizedGrades = gradeBands.map((band) => band.grade.trim().toLocaleLowerCase());
  if (new Set(normalizedGrades).size !== gradeBands.length) {
    throw new GradingConfigurationError("Grade labels must be unique within a configuration.");
  }

  const sequences = gradeBands.map((band) => band.sequence);
  if (new Set(sequences).size !== gradeBands.length) {
    throw new GradingConfigurationError("Grade-band sequence values must be unique.");
  }

  for (let index = 0; index < sorted.length; index += 1) {
    const band = sorted[index]!;
    if (band.minimumScore > band.maximumScore) {
      throw new GradingConfigurationError("A grade band's minimum score cannot exceed its maximum score.");
    }
    if (band.sequence !== index + 1) {
      throw new GradingConfigurationError(
        "Grade-band sequence must follow score order, starting at 1.",
      );
    }
    if (index > 0) {
      const previousMaximum = Math.round(sorted[index - 1]!.maximumScore * 100);
      const currentMinimum = Math.round(band.minimumScore * 100);
      if (currentMinimum !== previousMaximum + 1) {
        throw new GradingConfigurationError(
          "Grade bands must be contiguous without gaps or overlaps. For example: 0.00–49.99, 50.00–59.99.",
        );
      }
    }
  }
}

type DefinitionValidationInput = {
  components: Definition["components"];
  // Allows historical database rows to be checked while still rejecting NULL.
  gradeBands: GradeBandValidationInput;
};

function validateDefinition(definition: DefinitionValidationInput): void {
  validateComponents(definition.components);
  validateGradeBands(definition.gradeBands);
}

function mapComponentInput(components: Definition["components"]) {
  return components.map((component) => ({
    name: component.name.trim(),
    type: component.type,
    maximumMarks: component.maximumMarks,
    weight: component.weight,
    sequence: component.sequence,
  }));
}

function mapGradeBandInput(gradeBands: Definition["gradeBands"]) {
  return gradeBands.map((band) => ({
    minimumScore: band.minimumScore,
    maximumScore: band.maximumScore,
    grade: band.grade.trim(),
    remark: band.remark.trim(),
    isPassing: band.isPassing,
    sequence: band.sequence,
  }));
}

/** Locks and rechecks the academic period inside the same write transaction. */
async function lockWritableAcademicPeriod(
  tx: Tx,
  scope: VerifiedAcademicScope,
  academicSessionId: string,
  termId: string | null,
  lockSession: "SHARE" | "UPDATE",
): Promise<void> {
  const sessionRows = lockSession === "UPDATE"
    ? await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
        SELECT "id", "isActive"
        FROM "AcademicSession"
        WHERE "id" = ${academicSessionId}
          AND "schoolId" = ${scope.schoolId}
          AND "isDeleted" = false
        FOR UPDATE
      `)
    : await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
        SELECT "id", "isActive"
        FROM "AcademicSession"
        WHERE "id" = ${academicSessionId}
          AND "schoolId" = ${scope.schoolId}
          AND "isDeleted" = false
        FOR SHARE
      `);

  const session = sessionRows[0];
  if (!session) {
    throw new GradingConfigurationError("The selected academic session could not be found.", 404);
  }
  if (!session.isActive) {
    throw new GradingConfigurationError(
      "The selected academic session is inactive and is available for historical viewing only.",
      409,
    );
  }

  if (termId) {
    const termRows = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
      SELECT "id", "isActive"
      FROM "Term"
      WHERE "id" = ${termId}
        AND "academicSessionId" = ${academicSessionId}
        AND "isDeleted" = false
      FOR SHARE
    `);
    const term = termRows[0];
    if (!term) {
      throw new GradingConfigurationError(
        "The selected term does not belong to this academic session or is unavailable.",
        404,
      );
    }
    if (!term.isActive) {
      throw new GradingConfigurationError(
        "The selected term is inactive and is available for historical viewing only.",
        409,
      );
    }
  }

  if (scope.campusId) {
    const campusRows = await tx.$queryRaw<Array<{ id: string; isActive: boolean }>>(Prisma.sql`
      SELECT "id", "isActive"
      FROM "Campus"
      WHERE "id" = ${scope.campusId}
        AND "schoolId" = ${scope.schoolId}
        AND "isDeleted" = false
      FOR SHARE
    `);
    const campus = campusRows[0];
    if (!campus) {
      throw new GradingConfigurationError("Campus not found for this school.", 404);
    }
    if (!campus.isActive) {
      throw new GradingConfigurationError("Records for an inactive campus are read-only.", 409);
    }
  }
}

async function lockConfigurationRow(
  tx: Tx,
  schoolId: string,
  configurationId: string,
): Promise<void> {
  const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "GradingConfiguration"
    WHERE "id" = ${configurationId}
      AND "schoolId" = ${schoolId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (rows.length === 0) {
    throw new GradingConfigurationError("Grading configuration not found.", 404);
  }
}

function assertDraft(status: string): void {
  if (status !== "DRAFT") {
    throw new GradingConfigurationError(
      "Only draft grading configurations can be edited. Active and archived configurations are immutable.",
      409,
    );
  }
}

function assertReadyToActivate(configuration: GradingConfigurationRecord): void {
  validateDefinition({
    components: configuration.components.map((component) => ({
      name: component.name,
      type: component.type,
      maximumMarks: Number(component.maximumMarks),
      weight: Number(component.weight),
      sequence: component.sequence,
    })),
    gradeBands: configuration.gradeBands.map((band) => ({
      minimumScore: Number(band.minimumScore),
      maximumScore: Number(band.maximumScore),
      grade: band.grade,
      remark: band.remark,
      isPassing: band.isPassing,
      sequence: band.sequence,
    })),
  });
}

export async function listGradingConfigurations(
  scope: VerifiedAcademicScope,
  filters: ConfigurationListFilters & { page: number; pageSize: number },
) {
  const where: Prisma.GradingConfigurationWhereInput = {
    schoolId: scope.schoolId,
    isDeleted: false,
    ...(filters.academicSessionId ? { academicSessionId: filters.academicSessionId } : {}),
    ...(filters.termId ? { termId: filters.termId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...campusSessionWhere(scope.campusId),
  };

  const [items, totalItems] = await prisma.$transaction([
    prisma.gradingConfiguration.findMany({
      where,
      include: configurationInclude,
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
    }),
    prisma.gradingConfiguration.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / filters.pageSize),
    },
  };
}

export async function getGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
): Promise<GradingConfigurationRecord> {
  const configuration = await prisma.gradingConfiguration.findFirst({
    where: {
      id: configurationId,
      schoolId: scope.schoolId,
      isDeleted: false,
      ...campusSessionWhere(scope.campusId),
    },
    include: configurationInclude,
  });

  if (!configuration) {
    throw new GradingConfigurationError(
      "Grading configuration not found.",
      404,
    );
  }

  return configuration;
}


export async function createGradingConfiguration(
  scope: VerifiedAcademicScope,
  input: Omit<CreateGradingConfigurationInput, "campusId">,
): Promise<GradingConfigurationRecord> {
  validateDefinition(input);

  return prisma.$transaction(async (tx) => {
    await lockWritableAcademicPeriod(
      tx,
      scope,
      input.academicSessionId,
      input.termId ?? null,
      "SHARE",
    );

    return tx.gradingConfiguration.create({
      data: {
        schoolId: scope.schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId ?? null,
        name: input.name.trim(),
        entryMode: input.entryMode,
        rankingScope: input.rankingScope ?? "CLASS",
        subjectRankingScope: input.subjectRankingScope ?? "CLASS",
        status: "DRAFT",
        components: { create: mapComponentInput(input.components) },
        gradeBands: { create: mapGradeBandInput(input.gradeBands) },
      },
      include: configurationInclude,
    });
  }, { isolationLevel: "ReadCommitted" });
}

export async function updateGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
  input: UpdateGradingConfigurationInput,
): Promise<GradingConfigurationRecord> {
  return prisma.$transaction(async (tx) => {
    await lockConfigurationRow(tx, scope.schoolId, configurationId);

    const existing = await tx.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId: scope.schoolId,
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: { id: true, academicSessionId: true, termId: true, status: true },
    });
    if (!existing) throw new GradingConfigurationError("Grading configuration not found.", 404);
    assertDraft(existing.status);
    await lockWritableAcademicPeriod(
      tx,
      scope,
      existing.academicSessionId,
      existing.termId,
      "SHARE",
    );

    if (input.components) {
      await tx.gradingComponent.deleteMany({ where: { configurationId } });
      await tx.gradingComponent.createMany({
        data: mapComponentInput(input.components).map((component) => ({
          configurationId,
          ...component,
        })),
      });
    }

    if (input.gradeBands) {
      await tx.gradeBand.deleteMany({ where: { configurationId } });
      await tx.gradeBand.createMany({
        data: mapGradeBandInput(input.gradeBands).map((band) => ({
          configurationId,
          ...band,
        })),
      });
    }

    return tx.gradingConfiguration.update({
      where: { id: configurationId },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.entryMode !== undefined ? { entryMode: input.entryMode } : {}),
        ...(input.rankingScope !== undefined
          ? { rankingScope: input.rankingScope }
          : {}),
        ...(input.subjectRankingScope !== undefined
          ? { subjectRankingScope: input.subjectRankingScope }
          : {}),
      },
      include: configurationInclude,
    });
  }, { isolationLevel: "ReadCommitted" });
}

/**
 * One-time repair of missing pass/fail metadata on an ACTIVE configuration.
 * This deliberately cannot change existing non-null classifications or any
 * score boundaries, grade labels, remarks, components or configuration status.
 * It is blocked after subject or term results for the target term are published.
 */
export async function repairActiveGradingConfigurationPassFail(
  scope: VerifiedAcademicScope,
  configurationId: string,
  input: RepairActiveGradingConfigurationPassFailInput,
  actorUserId: string,
): Promise<GradingConfigurationRecord> {
  return prisma.$transaction(async (tx) => {
    await lockConfigurationRow(tx, scope.schoolId, configurationId);

    const current = await tx.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId: scope.schoolId,
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: {
        id: true,
        name: true,
        status: true,
        academicSessionId: true,
        termId: true,
      },
    });
    if (!current) {
      throw new GradingConfigurationError("Grading configuration not found.", 404);
    }
    if (current.status !== "ACTIVE") {
      throw new GradingConfigurationError(
        "This repair endpoint is only for an ACTIVE configuration. Edit DRAFT configurations through the normal update workflow.",
        409,
      );
    }
    if (current.termId && current.termId !== input.termId) {
      throw new GradingConfigurationError(
        "The selected term does not match this term-specific grading configuration.",
        409,
      );
    }

    await lockWritableAcademicPeriod(
      tx,
      scope,
      current.academicSessionId,
      input.termId,
      "UPDATE",
    );

    // Confirm that this is the configuration actually used for the selected term:
    // term-specific policy first, then the session-wide fallback.
    const termSpecificConfiguration = await tx.gradingConfiguration.findFirst({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: current.academicSessionId,
        termId: input.termId,
        status: "ACTIVE",
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: { id: true },
    });
    const applicableConfiguration = termSpecificConfiguration ?? await tx.gradingConfiguration.findFirst({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: current.academicSessionId,
        termId: null,
        status: "ACTIVE",
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: { id: true },
    });
    if (applicableConfiguration?.id !== configurationId) {
      throw new GradingConfigurationError(
        "This configuration is not the active grading policy applicable to the selected term. Refresh the applicable configuration and try again.",
        409,
      );
    }

    const targetClass = await tx.academicClass.findFirst({
      where: {
        id: input.classId,
        schoolId: scope.schoolId,
        isDeleted: false,
        isActive: true,
      },
      select: { id: true, name: true },
    });
    if (!targetClass) {
      throw new GradingConfigurationError(
        "The selected class is not active or does not belong to this school.",
        404,
      );
    }

    const classSubjects = await tx.classSubject.findMany({
      where: {
        schoolId: scope.schoolId,
        classId: targetClass.id,
        isDeleted: false,
        isActive: true,
      },
      select: { id: true },
    });
    if (classSubjects.length === 0) {
      throw new GradingConfigurationError(
        "The selected class has no active subject assignments.",
        409,
      );
    }
    const classSubjectIds = classSubjects.map((item) => item.id);

    const existingBands = await tx.gradeBand.findMany({
      where: { configurationId, isDeleted: false },
      select: {
        id: true,
        grade: true,
        minimumScore: true,
        maximumScore: true,
        isPassing: true,
        sequence: true,
      },
      orderBy: [{ sequence: "asc" }, { minimumScore: "asc" }],
    });

    const submittedIds = input.gradeBands.map((band) => band.gradeBandId);
    const existingIds = existingBands.map((band) => band.id);
    if (
      submittedIds.length !== existingIds.length ||
      existingIds.some((id) => !submittedIds.includes(id))
    ) {
      throw new GradingConfigurationError(
        "Submit every current grade band exactly once. The repair operation cannot add, remove or replace grade bands.",
        400,
      );
    }

    const statusByBandId = new Map(
      input.gradeBands.map((band) => [band.gradeBandId, band.isPassing] as const),
    );
    const attemptedReclassification = existingBands.filter(
      (band) => band.isPassing !== null && statusByBandId.get(band.id) !== band.isPassing,
    );
    if (attemptedReclassification.length > 0) {
      throw new GradingConfigurationError(
        `This repair can only fill missing pass/fail values. Existing classifications cannot be changed: ${attemptedReclassification.map((band) => band.grade).join(", ")}.`,
        409,
      );
    }

    const effectiveBands = existingBands.map((band) => ({
      ...band,
      isPassing: band.isPassing ?? statusByBandId.get(band.id)!,
    }));
    if (!effectiveBands.some((band) => band.isPassing)) {
      throw new GradingConfigurationError("At least one grade band must be marked as Passing.");
    }
    if (!effectiveBands.some((band) => !band.isPassing)) {
      throw new GradingConfigurationError("At least one grade band must be marked as Failing.");
    }

    const [publishedSubjectResult, publishedTermResult, activePublicationBatch] = await Promise.all([
      tx.subjectResult.findFirst({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: current.academicSessionId,
          termId: input.termId,
          classSubjectId: { in: classSubjectIds },
          gradingConfigurationId: configurationId,
          status: "PUBLISHED",
          isDeleted: false,
        },
        select: { id: true },
      }),
      tx.termResult.findFirst({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: current.academicSessionId,
          termId: input.termId,
          classId: targetClass.id,
          gradingConfigurationId: configurationId,
          status: "PUBLISHED",
          isDeleted: false,
        },
        select: { id: true },
      }),
      tx.resultPublicationBatch.findFirst({
        where: {
          schoolId: scope.schoolId,
          academicSessionId: current.academicSessionId,
          termId: input.termId,
          classId: targetClass.id,
          gradingConfigurationId: configurationId,
          status: { in: ["SUBMITTED", "APPROVED", "PUBLISHED"] },
          isDeleted: false,
        },
        select: { id: true, status: true },
      }),
    ]);
    if (publishedSubjectResult || publishedTermResult) {
      throw new GradingConfigurationError(
        "Pass/fail metadata cannot be repaired after subject or term results for this academic term have been published. Use the formal result-amendment workflow instead.",
        409,
      );
    }
    if (activePublicationBatch) {
      throw new GradingConfigurationError(
        `A ${activePublicationBatch.status.toLocaleLowerCase()} result-publication batch already exists for this class and term. Complete or reject that batch before repairing grading metadata.`,
        409,
      );
    }

    // The term calculator requires all subject results in this period to point
    // to the currently applicable configuration. Do not silently remap them.
    const mislinkedSubjectResult = await tx.subjectResult.findFirst({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: current.academicSessionId,
        termId: input.termId,
        classSubjectId: { in: classSubjectIds },
        isDeleted: false,
        OR: [
          { gradingConfigurationId: null },
          { gradingConfigurationId: { not: configurationId } },
        ],
      },
      select: { id: true },
    });
    if (mislinkedSubjectResult) {
      throw new GradingConfigurationError(
        "At least one subject result in this term is linked to a different or missing grading configuration. Resolve that mapping before repairing pass/fail metadata.",
        409,
      );
    }

    const mislinkedTermResult = await tx.termResult.findFirst({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: current.academicSessionId,
        termId: input.termId,
        classId: targetClass.id,
        isDeleted: false,
        OR: [
          { gradingConfigurationId: null },
          { gradingConfigurationId: { not: configurationId } },
        ],
      },
      select: { id: true },
    });
    if (mislinkedTermResult) {
      throw new GradingConfigurationError(
        "At least one existing term result is linked to a different or missing grading configuration. Resolve that mapping before repairing pass/fail metadata.",
        409,
      );
    }

    let updatedCount = 0;
    for (const band of existingBands) {
      if (band.isPassing !== null) continue;
      const result = await tx.gradeBand.updateMany({
        where: {
          id: band.id,
          configurationId,
          isDeleted: false,
          isPassing: null,
        },
        data: { isPassing: statusByBandId.get(band.id)! },
      });
      updatedCount += result.count;
    }

    const repaired = await tx.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId: scope.schoolId,
        isDeleted: false,
      },
      include: configurationInclude,
    });
    if (!repaired) {
      throw new GradingConfigurationError("Grading configuration not found after repair.", 404);
    }

    console.info("[GRADING_CONFIG][PASS_FAIL_METADATA_REPAIR]", {
      actorUserId,
      schoolId: scope.schoolId,
      configurationId,
      configurationName: current.name,
      academicSessionId: current.academicSessionId,
      termId: input.termId,
      classId: targetClass.id,
      className: targetClass.name,
      gradeBandsUpdated: updatedCount,
      gradeBands: repaired.gradeBands.map((band) => ({
        id: band.id,
        grade: band.grade,
        minimumScore: Number(band.minimumScore),
        maximumScore: Number(band.maximumScore),
        isPassing: band.isPassing,
      })),
    });

    return repaired;
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

export async function activateGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
): Promise<GradingConfigurationRecord> {
  return prisma.$transaction(async (tx) => {
    await lockConfigurationRow(tx, scope.schoolId, configurationId);

    const current = await tx.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId: scope.schoolId,
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: { id: true, academicSessionId: true, termId: true, status: true },
    });
    if (!current) throw new GradingConfigurationError("Grading configuration not found.", 404);
    assertDraft(current.status);

    // The session row is the serialization point for all configurations in
    // this session, including both session-wide and term-specific scopes.
    await lockWritableAcademicPeriod(
      tx,
      scope,
      current.academicSessionId,
      current.termId,
      "UPDATE",
    );

    const configuration = await tx.gradingConfiguration.findFirst({
      where: { id: configurationId, schoolId: scope.schoolId, isDeleted: false },
      include: configurationInclude,
    });
    if (!configuration) throw new GradingConfigurationError("Grading configuration not found.", 404);
    assertReadyToActivate(configuration);

    const activeForSameScope = await tx.gradingConfiguration.findFirst({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: configuration.academicSessionId,
        termId: configuration.termId,
        status: "ACTIVE",
        isDeleted: false,
        id: { not: configurationId },
      },
      select: { id: true, name: true },
    });
    if (activeForSameScope) {
      throw new GradingConfigurationError(
        `Another configuration ("${activeForSameScope.name}") is already active for this academic scope. Archive it before activating this one.`,
        409,
      );
    }

    return tx.gradingConfiguration.update({
      where: { id: configurationId },
      data: { status: "ACTIVE" },
      include: configurationInclude,
    });
   }, {
    isolationLevel: "ReadCommitted",
    maxWait: 10_000,
    timeout: 30_000,
  });
}

/**
 * Return an ACTIVE configuration to DRAFT only when it has never been used.
 *
 * We deliberately include soft-deleted rows in the usage checks. They are
 * retained for audit/history and must not be treated as if the configuration
 * had never been used.
 */
export async function revertActiveGradingConfigurationToDraft(
  scope: VerifiedAcademicScope,
  configurationId: string,
): Promise<GradingConfigurationRecord> {
  return prisma.$transaction(async (tx) => {
    // Serialize lifecycle changes for this configuration and academic session.
    await lockConfigurationRow(tx, scope.schoolId, configurationId);

    const current = await tx.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId: scope.schoolId,
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: {
        id: true,
        name: true,
        academicSessionId: true,
        termId: true,
        status: true,
      },
    });

    if (!current) {
      throw new GradingConfigurationError("Grading configuration not found.", 404);
    }

    if (current.status !== "ACTIVE") {
      throw new GradingConfigurationError(
        "Only an active grading configuration can be returned to Draft. Archived configurations cannot be reactivated.",
        409,
      );
    }

    // Keep the existing academic-period write rules. Historical/inactive
    // sessions and terms remain read-only.
    await lockWritableAcademicPeriod(
      tx,
      scope,
      current.academicSessionId,
      current.termId,
      "UPDATE",
    );

    // A configuration is considered used if a result or publication record
    // references it. Do not filter isDeleted: true rows; they are still part
    // of the historical record and can carry published result snapshots.
    const [subjectResult, termResult, publicationBatch, usedComponent] =
      await Promise.all([
        tx.subjectResult.findFirst({
          where: {
            schoolId: scope.schoolId,
            gradingConfigurationId: configurationId,
          },
          select: { id: true },
        }),
        tx.termResult.findFirst({
          where: {
            schoolId: scope.schoolId,
            gradingConfigurationId: configurationId,
          },
          select: { id: true },
        }),
        tx.resultPublicationBatch.findFirst({
          where: {
            schoolId: scope.schoolId,
            gradingConfigurationId: configurationId,
          },
          select: { id: true, status: true },
        }),
        tx.gradingComponent.findFirst({
          where: {
            configurationId,
            OR: [
              { assessments: { some: {} } },
              { examSubjects: { some: {} } },
              { resultScores: { some: {} } },
            ],
          },
          select: { id: true, name: true },
        }),
      ]);

    if (subjectResult || termResult || publicationBatch) {
      throw new GradingConfigurationError(
        "This grading configuration is already linked to saved subject results, term results or a result-publication batch. It cannot be returned to Draft. Archive it and create a new draft configuration for changes.",
        409,
      );
    }

    if (usedComponent) {
      throw new GradingConfigurationError(
        `The grading component "${usedComponent.name}" is already linked to an assessment, exam paper or saved component score. This configuration cannot be returned to Draft. Archive it and create a new draft configuration for changes.`,
        409,
      );
    }

    return tx.gradingConfiguration.update({
      where: { id: configurationId },
      data: { status: "DRAFT" },
      include: configurationInclude,
    });
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}

export async function archiveGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
): Promise<GradingConfigurationRecord> {
  return prisma.$transaction(async (tx) => {
    await lockConfigurationRow(tx, scope.schoolId, configurationId);

    const existing = await tx.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId: scope.schoolId,
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      select: { id: true, academicSessionId: true, termId: true, status: true },
    });
    if (!existing) throw new GradingConfigurationError("Grading configuration not found.", 404);
    if (existing.status === "ARCHIVED") {
      return tx.gradingConfiguration.findFirstOrThrow({
        where: { id: configurationId },
        include: configurationInclude,
      });
    }

    await lockWritableAcademicPeriod(
      tx,
      scope,
      existing.academicSessionId,
      existing.termId,
      "UPDATE",
    );

    return tx.gradingConfiguration.update({
      where: { id: configurationId },
      data: { status: "ARCHIVED" },
      include: configurationInclude,
    });
  }, { isolationLevel: "ReadCommitted" });
}

export async function getApplicableGradingConfiguration(
  scope: VerifiedAcademicScope,
  query: ApplicableGradingConfigurationQuery & { academicSessionId: string; termId?: string },
): Promise<GradingConfigurationRecord | null> {
  if (query.termId) {
    const termConfiguration = await prisma.gradingConfiguration.findFirst({
      where: {
        schoolId: scope.schoolId,
        academicSessionId: query.academicSessionId,
        termId: query.termId,
        status: "ACTIVE",
        isDeleted: false,
        ...campusSessionWhere(scope.campusId),
      },
      include: configurationInclude,
    });
    if (termConfiguration) return termConfiguration;
  }

  return prisma.gradingConfiguration.findFirst({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: query.academicSessionId,
      termId: null,
      status: "ACTIVE",
      isDeleted: false,
      ...campusSessionWhere(scope.campusId),
    },
    include: configurationInclude,
  });
}
