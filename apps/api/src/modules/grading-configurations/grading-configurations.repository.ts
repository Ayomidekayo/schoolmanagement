import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import type {
  ApplicableGradingConfigurationQuery,
  ConfigurationListFilters,
  CreateGradingConfigurationInput,
  UpdateGradingConfigurationInput,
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

function validateGradeBands(gradeBands: Definition["gradeBands"]): void {
  if (gradeBands.length < 2) {
    throw new GradingConfigurationError("At least two grade bands are required.");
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

function validateDefinition(definition: Definition): void {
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
      },
      include: configurationInclude,
    });
  }, { isolationLevel: "ReadCommitted" });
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
  }, { isolationLevel: "ReadCommitted" });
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
