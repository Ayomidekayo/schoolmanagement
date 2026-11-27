import { prisma } from "../../../database/prisma.js";

import type {
  CreateLevelInput,
  LevelListQuery,
  UpdateLevelInput,
} from "./academic-level.schema.js";

/* =========================================
   SELECT
========================================= */

const levelSelect = {
  id: true,
  schoolId: true,
  name: true,
  code: true,
  sequence: true,
  isActive: true,
  isDeleted: true,
  createdAt: true,
  updatedAt: true,

  _count: {
    select: {
      classes: {
        where: {
          isDeleted: false,
        },
      },
    },
  },
} as const;

/* =========================================
   FIND BY NAME OR CODE
========================================= */

/**
 * Includes soft-deleted records.
 *
 * This is intentional because the database has
 * unique constraints on schoolId + code.
 *
 * A soft-deleted record still reserves its code.
 */

export async function findLevelByNameOrCode(
  schoolId: string,
  name: string,
  code: string,
  excludeId?: string,
) {
  return prisma.level.findFirst({
    where: {
      schoolId,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),

      OR: [
        {
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
        {
          code: {
            equals: code,
            mode: "insensitive",
          },
        },
      ],
    },

    select: levelSelect,
  });
}

/* =========================================
   FIND BY SEQUENCE
========================================= */

/**
 * Includes deleted records because the
 * database unique constraint still applies.
 */

export async function findLevelBySequence(
  schoolId: string,
  sequence: number,
  excludeId?: string,
) {
  return prisma.level.findFirst({
    where: {
      schoolId,
      sequence,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),
    },

    select: {
      id: true,
      name: true,
      code: true,
      sequence: true,
      isDeleted: true,
    },
  });
}

/* =========================================
   NEXT SEQUENCE
========================================= */

export async function getNextLevelSequence(
  schoolId: string,
) {
  const result = await prisma.level.aggregate({
    where: {
      schoolId,
    },

    _max: {
      sequence: true,
    },
  });

  return (result._max.sequence ?? 0) + 1;
}

/* =========================================
   CREATE
========================================= */

export async function createLevel(
  schoolId: string,
data: Omit<CreateLevelInput, "code"> & {
  code: string;
},
) {
  const sequence =
    data.sequence ??
    (await getNextLevelSequence(schoolId));

  return prisma.level.create({
    data: {
      schoolId,
      name: data.name,
      code: data.code,
      sequence,
      isActive: data.isActive ?? true,
      isDeleted: false,
    },

    select: levelSelect,
  });
}

/* =========================================
   FIND MANY
========================================= */

export async function findLevels(
  schoolId: string,
  query: LevelListQuery,
) {
  const {
    search,
    isActive,
    page,
    limit,
  } = query;

  const where = {
    schoolId,
    isDeleted: false,

    ...(isActive !== undefined
      ? {
          isActive,
        }
      : {}),

    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              code: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [items, total] = await prisma.$transaction([
    prisma.level.findMany({
      where,

      select: levelSelect,

      orderBy: [
        {
          sequence: "asc",
        },
        {
          name: "asc",
        },
      ],

      skip,
      take: limit,
    }),

    prisma.level.count({
      where,
    }),
  ]);

  return {
    items,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/* =========================================
   FIND BY ID
========================================= */

export async function findLevelById(
  schoolId: string,
  id: string,
) {
  return prisma.level.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: {
      ...levelSelect,

      classes: {
        where: {
          isDeleted: false,
        },

        orderBy: [
          {
            sequence: "asc",
          },
          {
            name: "asc",
          },
        ],

        select: {
          id: true,
          name: true,
          code: true,
          sequence: true,
          isActive: true,
        },
      },
    },
  });
}

/* =========================================
   UPDATE
========================================= */

export async function updateLevel(
  schoolId: string,
  id: string,
  data: UpdateLevelInput,
) {
  const result = await prisma.level.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      ...(data.name !== undefined && {
        name: data.name,
      }),

      ...(data.code !== undefined && {
        code: data.code,
      }),

      ...(data.sequence !== undefined && {
        sequence: data.sequence,
      }),

      ...(data.isActive !== undefined && {
        isActive: data.isActive,
      }),
    },
  });

  if (result.count === 0) {
    return null;
  }

  return findLevelById(schoolId, id);
}

/* =========================================
   DEACTIVATE
========================================= */

export async function deactivateLevel(
  schoolId: string,
  id: string,
) {
  const result = await prisma.level.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
      isActive: true,
    },

    data: {
      isActive: false,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return findLevelById(schoolId, id);
}

/* =========================================
   REACTIVATE
========================================= */

export async function reactivateLevel(
  schoolId: string,
  id: string,
) {
  const result = await prisma.level.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
      isActive: false,
    },

    data: {
      isActive: true,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return findLevelById(schoolId, id);
}

/* =========================================
   SOFT DELETE
========================================= */

export async function softDeleteLevel(
  schoolId: string,
  id: string,
) {
  const result = await prisma.level.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      isDeleted: true,
      isActive: false,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return {
    id,
    schoolId,
    isDeleted: true,
    isActive: false,
  };
}