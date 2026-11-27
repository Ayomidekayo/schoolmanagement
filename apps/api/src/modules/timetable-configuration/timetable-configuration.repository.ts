import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";

import type {
  CreateTimetableBreakInput,
  CreateTimetableConfigurationInput,
  CreateTimetablePeriodInput,
  TimetableConfigurationListQuery,
  UpdateTimetableBreakInput,
  UpdateTimetableConfigurationInput,
  UpdateTimetablePeriodInput,
} from "./timetable-configuration.types.js";

const configurationSelect = {
  id: true,
  schoolId: true,
  name: true,
  mode: true,
  startTime: true,
  periodDurationMinutes: true,
  numberOfPeriods: true,
  workingDays: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,

  periods: {
    where: {
      isDeleted: false,
    },
    orderBy: {
      sequence: "asc",
    },
    select: {
      id: true,
      configurationId: true,
      name: true,
      startTime: true,
      endTime: true,
      sequence: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  },

  breaks: {
    where: {
      isDeleted: false,
    },
    orderBy: [
      { afterPeriod: "asc" },
      { createdAt: "asc" },
    ],
    select: {
      id: true,
      configurationId: true,
      name: true,
      afterPeriod: true,
      durationMinutes: true,
      type: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.TimetableConfigurationSelect;

type TransactionClient = Prisma.TransactionClient;

// Neon is a remote PostgreSQL service, so interactive transactions need
// an explicit budget rather than Prisma's 5-second default. Keep the
// transaction work short; these options are a guardrail, not a substitute
// for fixing slow queries or connection-pool exhaustion.
const TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 15_000,
  isolationLevel: "Serializable" as const,
};

// Configuration writes are serialized per school with a transaction-scoped
// PostgreSQL advisory lock. READ COMMITTED is intentional here: after a
// transaction waits for the lock, subsequent statements see the preceding
// writer's committed configuration state.
const CONFIGURATION_TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 15_000,
  isolationLevel: "ReadCommitted" as const,
};


async function lockSchoolConfigurationWrites(
  tx: TransactionClient,
  schoolId: string,
): Promise<void> {
  await tx.$queryRaw<{ locked: number }[]>`
    SELECT 1::int AS locked
    FROM (
      SELECT pg_advisory_xact_lock(
        73145,
        hashtext(${schoolId})
      )
    ) AS lock_result
  `;
}


function getSkip(page: number, limit: number) {
  return (page - 1) * limit;
}

function toMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(value: number) {
  if (value < 0 || value >= 24 * 60) {
    throw new Error("Generated timetable periods exceed the end of the day");
  }
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

async function findConfigurationForSchool(
  tx: TransactionClient,
  schoolId: string,
  configurationId: string,
) {
  return tx.timetableConfiguration.findFirst({
    where: { id: configurationId, schoolId, isDeleted: false },
    select: {
      id: true,
      name: true,
      mode: true,
      startTime: true,
      periodDurationMinutes: true,
      numberOfPeriods: true,
    },
  });
}

async function assertConfigurationEditable(
  tx: TransactionClient,
  configurationId: string,
) {
  const publishedSchedule = await tx.timetableSchedule.findFirst({
    where: {
      configurationId,
      status: { in: ["PUBLISHED", "ARCHIVED"] },
      isDeleted: false,
    },
    select: { id: true, name: true, version: true },
  });

  if (publishedSchedule) {
    throw new Error(
      `This configuration is used by published timetable "${publishedSchedule.name}" v${publishedSchedule.version}. Create a new configuration to change published timetable settings.`,
    );
  }
}


async function assertNoTimetableEntriesForConfigurationPeriods(
  tx: TransactionClient,
  configurationId: string,
) {
  const periods = await tx.timetablePeriod.findMany({
    where: { configurationId },
    select: { id: true },
  });
  if (periods.length === 0) return;

  const references = await tx.timetableEntry.count({
    where: { periodId: { in: periods.map((period) => period.id) } },
  });
  if (references > 0) {
    throw new Error(
      "This configuration's periods are already used by timetable entries. Create a new configuration before changing breaks that affect generated period times.",
    );
  }
}

async function assertPeriodDoesNotOverlap(
  tx: TransactionClient,
  configurationId: string,
  startTime: string,
  endTime: string,
  excludePeriodId?: string,
) {
  const periods = await tx.timetablePeriod.findMany({
    where: {
      configurationId,
      isDeleted: false,
      isActive: true,
      ...(excludePeriodId ? { id: { not: excludePeriodId } } : {}),
    },
    select: { id: true, name: true, startTime: true, endTime: true },
  });

  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  const conflict = periods.find((period) =>
    start < toMinutes(period.endTime) && end > toMinutes(period.startTime),
  );

  if (conflict) {
    throw new Error(
      `This period overlaps with ${conflict.name} (${conflict.startTime}–${conflict.endTime})`,
    );
  }
}

/** ============================================================
 * CONFIGURATION LIST / DETAIL
 * ============================================================ */
export async function findManyConfigurations(
  schoolId: string,
  query: TimetableConfigurationListQuery,
) {
  const where = {
    schoolId,
    isDeleted: false,
    ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    ...(query.search
      ? { name: { contains: query.search, mode: "insensitive" as const } }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.timetableConfiguration.findMany({
      where,
      select: configurationSelect,
      orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
      skip: getSkip(query.page, query.limit),
      take: query.limit,
    }),
    prisma.timetableConfiguration.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function findConfigurationById(schoolId: string, configurationId: string) {
  return prisma.timetableConfiguration.findFirst({
    where: { id: configurationId, schoolId, isDeleted: false },
    select: configurationSelect,
  });
}

export async function findConfigurationByName(
  schoolId: string,
  name: string,
  excludeId?: string,
) {
  return prisma.timetableConfiguration.findFirst({
    where: {
      schoolId,
      isDeleted: false,
      name: { equals: name, mode: "insensitive" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true, name: true },
  });
}

/** ============================================================
 * CONFIGURATION CREATE / UPDATE / ACTIVATE
 * ============================================================ */
export async function createConfiguration(
  schoolId: string,
  input: CreateTimetableConfigurationInput,
) {
  return prisma.$transaction(async (tx) => {
    // Serialize create/update/activate operations for this school. This
    // protects the one-active-configuration rule and duplicate-name checks
    // across concurrent requests handled by this repository.
    await lockSchoolConfigurationWrites(tx, schoolId);

    const duplicate = await tx.timetableConfiguration.findFirst({
      where: {
        schoolId,
        isDeleted: false,
        name: { equals: input.name, mode: "insensitive" },
      },
      select: { id: true },
    });
    if (duplicate) throw new Error("A timetable configuration with this name already exists");

    const hasActive = await tx.timetableConfiguration.findFirst({
      where: { schoolId, isDeleted: false, isActive: true },
      select: { id: true },
    });

    const shouldActivate = input.isActive ?? !hasActive;
    if (shouldActivate) {
      await tx.timetableConfiguration.updateMany({
        where: { schoolId, isDeleted: false, isActive: true },
        data: { isActive: false },
      });
    }

    // Return the complete record from the INSERT itself. The previous
    // implementation performed an additional findFirstOrThrow() inside the
    // transaction, adding another database round-trip before commit.
    return tx.timetableConfiguration.create({
      data: {
        schoolId,
        name: input.name,
        mode: input.mode,
        startTime: input.startTime,
        periodDurationMinutes: input.periodDurationMinutes ?? null,
        numberOfPeriods: input.numberOfPeriods ?? null,
        workingDays: input.workingDays,
        isActive: shouldActivate,
      },
      select: configurationSelect,
    });
  }, CONFIGURATION_TRANSACTION_OPTIONS);
}

export async function updateConfiguration(
  schoolId: string,
  configurationId: string,
  input: UpdateTimetableConfigurationInput,
) {
  return prisma.$transaction(async (tx) => {
    await lockSchoolConfigurationWrites(tx, schoolId);

    const current = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!current) return null;

    const changesConfiguration = Object.keys(input).some((key) => key !== "isActive");
    if (changesConfiguration) await assertConfigurationEditable(tx, configurationId);

    const periodStructureChanged =
      (input.mode !== undefined && input.mode !== current.mode) ||
      (input.startTime !== undefined && input.startTime !== current.startTime) ||
      (input.periodDurationMinutes !== undefined && input.periodDurationMinutes !== current.periodDurationMinutes) ||
      (input.numberOfPeriods !== undefined && input.numberOfPeriods !== current.numberOfPeriods);

    if (periodStructureChanged) {
      const existingPeriods = await tx.timetablePeriod.findMany({
        where: { configurationId },
        select: { id: true },
      });
      if (existingPeriods.length > 0) {
        const referenceCount = await tx.timetableEntry.count({
          where: { periodId: { in: existingPeriods.map((period) => period.id) } },
        });
        if (referenceCount > 0) {
          throw new Error(
            "This configuration has timetable entries using its periods. Create a new configuration to change the daily period structure.",
          );
        }
        await tx.timetablePeriod.deleteMany({ where: { configurationId } });
      }
    }

    if (input.name) {
      const duplicate = await tx.timetableConfiguration.findFirst({
        where: {
          schoolId,
          isDeleted: false,
          name: { equals: input.name, mode: "insensitive" },
          id: { not: configurationId },
        },
        select: { id: true },
      });
      if (duplicate) throw new Error("A timetable configuration with this name already exists");
    }

    const nextMode = input.mode ?? current.mode;
    const nextDuration = input.periodDurationMinutes !== undefined
      ? input.periodDurationMinutes
      : current.periodDurationMinutes;
    const nextCount = input.numberOfPeriods !== undefined
      ? input.numberOfPeriods
      : current.numberOfPeriods;

    if (nextMode === "AUTOMATIC" && (!nextDuration || !nextCount)) {
      throw new Error("Automatic mode requires both period duration and number of periods");
    }

    if (nextMode === "AUTOMATIC" && nextCount) {
      const outOfRangeBreak = await tx.timetableBreak.findFirst({
        where: { configurationId, isDeleted: false, afterPeriod: { gt: nextCount } },
        select: { id: true, name: true, afterPeriod: true },
      });
      if (outOfRangeBreak) {
        throw new Error(`Move or remove the break "${outOfRangeBreak.name}" after Period ${outOfRangeBreak.afterPeriod} before reducing the number of periods`);
      }
    }

    if (input.isActive === true) {
      await tx.timetableConfiguration.updateMany({
        where: { schoolId, isDeleted: false, isActive: true, id: { not: configurationId } },
        data: { isActive: false },
      });
    }

    const result = await tx.timetableConfiguration.updateMany({
      where: { id: configurationId, schoolId, isDeleted: false },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.mode !== undefined ? { mode: input.mode } : {}),
        ...(input.startTime !== undefined ? { startTime: input.startTime } : {}),
        ...(input.periodDurationMinutes !== undefined ? { periodDurationMinutes: input.periodDurationMinutes } : {}),
        ...(input.numberOfPeriods !== undefined ? { numberOfPeriods: input.numberOfPeriods } : {}),
        ...(input.workingDays !== undefined ? { workingDays: input.workingDays } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });

    if (result.count !== 1) return null;
    return tx.timetableConfiguration.findFirstOrThrow({
      where: { id: configurationId, schoolId, isDeleted: false },
      select: configurationSelect,
    });
  }, CONFIGURATION_TRANSACTION_OPTIONS);
}

export async function setConfigurationActive(
  schoolId: string,
  configurationId: string,
  isActive: boolean,
) {
  return prisma.$transaction(async (tx) => {
    await lockSchoolConfigurationWrites(tx, schoolId);

    const current = await tx.timetableConfiguration.findFirst({
      where: { id: configurationId, schoolId, isDeleted: false },
      select: { id: true },
    });
    if (!current) return null;

    if (isActive) {
      await tx.timetableConfiguration.updateMany({
        where: { schoolId, isDeleted: false, isActive: true, id: { not: configurationId } },
        data: { isActive: false },
      });
    }

    await tx.timetableConfiguration.updateMany({
      where: { id: configurationId, schoolId, isDeleted: false },
      data: { isActive },
    });

    return tx.timetableConfiguration.findFirstOrThrow({
      where: { id: configurationId, schoolId, isDeleted: false },
      select: configurationSelect,
    });
  }, CONFIGURATION_TRANSACTION_OPTIONS);
}

/** ============================================================
 * PERIOD CRUD
 * ============================================================ */
export async function createPeriod(
  schoolId: string,
  configurationId: string,
  input: CreateTimetablePeriodInput,
) {
  return prisma.$transaction(async (tx) => {
    const configuration = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!configuration) return null;
    if (configuration.mode === "AUTOMATIC") {
      throw new Error("This configuration generates periods automatically. Use Generate periods or switch to MANUAL mode.");
    }
    await assertConfigurationEditable(tx, configurationId);
    const duplicate = await tx.timetablePeriod.findFirst({
      where: {
        configurationId,
        OR: [
          { sequence: input.sequence },
          { name: { equals: input.name, mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true, sequence: true },
    });
    if (duplicate) throw new Error("A period with this name or sequence already exists in this configuration");
    await assertPeriodDoesNotOverlap(tx, configurationId, input.startTime, input.endTime);

    return tx.timetablePeriod.create({
      data: {
        configurationId,
        name: input.name,
        startTime: input.startTime,
        endTime: input.endTime,
        sequence: input.sequence,
        isActive: input.isActive ?? true,
      },
    });
  }, TRANSACTION_OPTIONS);
}

export async function updatePeriod(
  schoolId: string,
  configurationId: string,
  periodId: string,
  input: UpdateTimetablePeriodInput,
) {
  return prisma.$transaction(async (tx) => {
    const configuration = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!configuration) return null;
    if (configuration.mode === "AUTOMATIC") {
      throw new Error("Periods in an AUTOMATIC configuration are generated from its settings. Switch to MANUAL mode to edit individual periods.");
    }
    await assertConfigurationEditable(tx, configurationId);

    const current = await tx.timetablePeriod.findFirst({
      where: { id: periodId, configurationId, isDeleted: false },
    });
    if (!current) return null;

    const startTime = input.startTime ?? current.startTime;
    const endTime = input.endTime ?? current.endTime;
    if (startTime >= endTime) throw new Error("Period end time must be later than its start time");
    if (input.isActive === false) {
      const referenceCount = await tx.timetableEntry.count({ where: { periodId } });
      if (referenceCount > 0) throw new Error("This period is used by timetable entries and cannot be deactivated");
      const attachedBreak = await tx.timetableBreak.findFirst({
        where: { configurationId, afterPeriod: current.sequence, isDeleted: false },
        select: { id: true, name: true },
      });
      if (attachedBreak) throw new Error(`Move or remove the break "${attachedBreak.name}" before deactivating this period`);
    }
    if (input.isActive !== false) {
      await assertPeriodDoesNotOverlap(tx, configurationId, startTime, endTime, periodId);
    }

    if (input.name !== undefined || input.sequence !== undefined) {
      const duplicate = await tx.timetablePeriod.findFirst({
        where: {
          configurationId,
          id: { not: periodId },
          OR: [
            ...(input.sequence !== undefined ? [{ sequence: input.sequence }] : []),
            ...(input.name !== undefined ? [{ name: { equals: input.name, mode: "insensitive" as const } }] : []),
          ],
        },
        select: { id: true },
      });
      if (duplicate) throw new Error("A period with this name or sequence already exists in this configuration");
    }

    if (input.sequence !== undefined && input.sequence !== current.sequence) {
      await tx.timetableBreak.updateMany({
        where: { configurationId, afterPeriod: current.sequence, isDeleted: false },
        data: { afterPeriod: input.sequence },
      });
    }

    await tx.timetablePeriod.updateMany({
      where: { id: periodId, configurationId, isDeleted: false },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.startTime !== undefined ? { startTime: input.startTime } : {}),
        ...(input.endTime !== undefined ? { endTime: input.endTime } : {}),
        ...(input.sequence !== undefined ? { sequence: input.sequence } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });

    return tx.timetablePeriod.findFirst({ where: { id: periodId, configurationId, isDeleted: false } });
  }, TRANSACTION_OPTIONS);
}

export async function setPeriodActive(
  schoolId: string,
  configurationId: string,
  periodId: string,
  isActive: boolean,
) {
  return prisma.$transaction(async (tx) => {
    const configuration = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!configuration) return null;
    if (configuration.mode === "AUTOMATIC") {
      throw new Error("Periods in an AUTOMATIC configuration are generated from its settings and cannot be individually activated or deactivated.");
    }
    await assertConfigurationEditable(tx, configurationId);

    const period = await tx.timetablePeriod.findFirst({
      where: { id: periodId, configurationId, isDeleted: false },
      select: { id: true, sequence: true, startTime: true, endTime: true },
    });
    if (!period) return null;

    if (isActive) {
      await assertPeriodDoesNotOverlap(tx, configurationId, period.startTime, period.endTime, periodId);
    } else {
      const referenceCount = await tx.timetableEntry.count({ where: { periodId } });
      if (referenceCount > 0) throw new Error("This period is used by timetable entries and cannot be deactivated");
      const attachedBreak = await tx.timetableBreak.findFirst({
        where: { configurationId, afterPeriod: period.sequence, isDeleted: false },
        select: { id: true, name: true },
      });
      if (attachedBreak) throw new Error(`Move or remove the break "${attachedBreak.name}" before deactivating this period`);
    }

    await tx.timetablePeriod.updateMany({
      where: { id: periodId, configurationId, isDeleted: false },
      data: { isActive },
    });

    return tx.timetablePeriod.findFirst({ where: { id: periodId, configurationId, isDeleted: false } });
  }, TRANSACTION_OPTIONS);
}

/** ============================================================
 * BREAK CRUD
 * ============================================================ */
export async function createBreak(
  schoolId: string,
  configurationId: string,
  input: CreateTimetableBreakInput,
) {
  return prisma.$transaction(async (tx) => {
    const configuration = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!configuration) return null;
    await assertConfigurationEditable(tx, configurationId);
    if (configuration.mode === "AUTOMATIC") await assertNoTimetableEntriesForConfigurationPeriods(tx, configurationId);

    const duplicate = await tx.timetableBreak.findFirst({
      where: { configurationId, isDeleted: false, name: { equals: input.name, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) throw new Error("A break with this name already exists in this configuration");

    const periodSequences = await tx.timetablePeriod.findMany({
      where: { configurationId, isDeleted: false, isActive: true },
      select: { sequence: true },
    });
    const allowedBreakPositions = new Set([0, ...periodSequences.map((period) => period.sequence)]);
    if (!allowedBreakPositions.has(input.afterPeriod)) {
      throw new Error("Break position must be zero or match an existing active period sequence");
    }

    return tx.timetableBreak.create({
      data: {
        configurationId,
        name: input.name,
        afterPeriod: input.afterPeriod,
        durationMinutes: input.durationMinutes,
        type: input.type,
      },
    });
  }, TRANSACTION_OPTIONS);
}

export async function updateBreak(
  schoolId: string,
  configurationId: string,
  breakId: string,
  input: UpdateTimetableBreakInput,
) {
  return prisma.$transaction(async (tx) => {
    const configuration = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!configuration) return null;
    await assertConfigurationEditable(tx, configurationId);
    if (configuration.mode === "AUTOMATIC") await assertNoTimetableEntriesForConfigurationPeriods(tx, configurationId);

    const current = await tx.timetableBreak.findFirst({
      where: { id: breakId, configurationId, isDeleted: false },
    });
    if (!current) return null;

    if (input.name) {
      const duplicate = await tx.timetableBreak.findFirst({
        where: {
          configurationId,
          isDeleted: false,
          id: { not: breakId },
          name: { equals: input.name, mode: "insensitive" },
        },
        select: { id: true },
      });
      if (duplicate) throw new Error("A break with this name already exists in this configuration");
    }

    const nextAfterPeriod = input.afterPeriod ?? current.afterPeriod;
    if (input.afterPeriod !== undefined) {
      const periodSequences = await tx.timetablePeriod.findMany({
        where: { configurationId, isDeleted: false, isActive: true },
        select: { sequence: true },
      });
      const allowedBreakPositions = new Set([0, ...periodSequences.map((period) => period.sequence)]);
      if (!allowedBreakPositions.has(nextAfterPeriod)) {
        throw new Error("Break position must be zero or match an existing active period sequence");
      }
    }

    await tx.timetableBreak.updateMany({
      where: { id: breakId, configurationId, isDeleted: false },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.afterPeriod !== undefined ? { afterPeriod: input.afterPeriod } : {}),
        ...(input.durationMinutes !== undefined ? { durationMinutes: input.durationMinutes } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
      },
    });

    return tx.timetableBreak.findFirst({ where: { id: breakId, configurationId, isDeleted: false } });
  }, TRANSACTION_OPTIONS);
}

export async function deleteBreak(
  schoolId: string,
  configurationId: string,
  breakId: string,
) {
  return prisma.$transaction(async (tx) => {
    const configuration = await findConfigurationForSchool(tx, schoolId, configurationId);
    if (!configuration) return null;
    await assertConfigurationEditable(tx, configurationId);
    if (configuration.mode === "AUTOMATIC") await assertNoTimetableEntriesForConfigurationPeriods(tx, configurationId);

    const current = await tx.timetableBreak.findFirst({
      where: { id: breakId, configurationId, isDeleted: false },
      select: { id: true },
    });
    if (!current) return null;

    await tx.timetableBreak.updateMany({
      where: { id: breakId, configurationId, isDeleted: false },
      data: { isDeleted: true },
    });

    return { id: breakId, isDeleted: true };
  }, TRANSACTION_OPTIONS);
}

/** ============================================================
 * AUTOMATIC PERIOD GENERATION
 * ============================================================ */
export async function generatePeriods(schoolId: string, configurationId: string) {
  return prisma.$transaction(async (tx) => {
    const configuration = await tx.timetableConfiguration.findFirst({
      where: { id: configurationId, schoolId, isDeleted: false },
      select: {
        id: true,
        mode: true,
        startTime: true,
        periodDurationMinutes: true,
        numberOfPeriods: true,
      },
    });
    if (!configuration) return null;
    if (configuration.mode !== "AUTOMATIC") throw new Error("Only automatic configurations can generate periods");
    if (!configuration.periodDurationMinutes || !configuration.numberOfPeriods) {
      throw new Error("Configure period duration and number of periods before generating periods");
    }

    await assertConfigurationEditable(tx, configurationId);

    const existingPeriods = await tx.timetablePeriod.findMany({
      where: { configurationId },
      select: { id: true },
    });
    if (existingPeriods.length > 0) {
      const referenced = await tx.timetableEntry.count({
        where: { periodId: { in: existingPeriods.map((period) => period.id) } },
      });
      if (referenced > 0) {
        throw new Error("Existing periods are referenced by timetable entries. Create a new configuration instead of regenerating them.");
      }
      await tx.timetablePeriod.deleteMany({ where: { configurationId } });
    }

    const breaks = await tx.timetableBreak.findMany({
      where: { configurationId, isDeleted: false },
      select: { name: true, afterPeriod: true, durationMinutes: true },
    });
    const invalidBreak = breaks.find((item) => item.afterPeriod > configuration.numberOfPeriods!);
    if (invalidBreak) {
      throw new Error(`The break "${invalidBreak.name}" is positioned after a period that does not exist in this configuration`);
    }
    const breakMinutes = new Map<number, number>();
    for (const item of breaks) {
      breakMinutes.set(item.afterPeriod, (breakMinutes.get(item.afterPeriod) ?? 0) + item.durationMinutes);
    }

    let cursor = toMinutes(configuration.startTime) + (breakMinutes.get(0) ?? 0);
    const rows: Array<{
      configurationId: string;
      name: string;
      startTime: string;
      endTime: string;
      sequence: number;
      isActive: boolean;
    }> = [];

    for (let sequence = 1; sequence <= configuration.numberOfPeriods; sequence += 1) {
      const startTime = toTime(cursor);
      const endMinute = cursor + configuration.periodDurationMinutes;
      const endTime = toTime(endMinute);
      rows.push({
        configurationId,
        name: `Period ${sequence}`,
        startTime,
        endTime,
        sequence,
        isActive: true,
      });
      cursor = endMinute + (breakMinutes.get(sequence) ?? 0);
    }

    if (rows.length > 0) {
      await tx.timetablePeriod.createMany({ data: rows });
    }

    return tx.timetableConfiguration.findFirstOrThrow({
      where: { id: configurationId, schoolId, isDeleted: false },
      select: configurationSelect,
    });
  }, TRANSACTION_OPTIONS);
}
