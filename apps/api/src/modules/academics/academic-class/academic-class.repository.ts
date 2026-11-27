import { prisma } from "../../../database/prisma.js";

import type {
  AcademicClassListQuery,
  CreateAcademicClassInput,
  UpdateAcademicClassInput,
} from "./academic-class.types.js";

/* =========================================
   BASE CLASS SELECT
========================================= */

const academicClassBaseSelect = {
  id: true,
  schoolId: true,
  levelId: true,
  name: true,
  code: true,
  sequence: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,

  level: {
    select: {
      id: true,
      name: true,
      code: true,
      sequence: true,
    },
  },
} as const;

/* =========================================
   ACADEMIC CLASS LIST SELECT
========================================= */

function getAcademicClassListSelect(
  academicSessionId: string,
  termId: string,
) {
  return {
    ...academicClassBaseSelect,

    _count: {
      select: {
        sections: {
          where: {
            isDeleted: false,
          },
        },

        classSubjects: {
          where: {
            isDeleted: false,
          },
        },

        enrollments: {
          where: {
            isDeleted: false,
            status: "ACTIVE",
            academicSessionId,
            termId,
          },
        },
      },
    },
  } as const;
}

/**
 * ============================================================
 * LIST
 * ============================================================
 *
 * Academic session and term must already have been resolved
 * by academic-class.service.ts.
 *
 * The repository must never resolve academic context.
 */

type AcademicClassRepositoryListQuery =
  AcademicClassListQuery & {
    academicSessionId: string;
    termId: string;
  };

export async function findMany(
  schoolId: string,
  query: AcademicClassRepositoryListQuery,
) {
  const {
    search,
    levelId,
    isActive,
    page,
    limit,
    academicSessionId,
    termId,
  } = query;

  const academicClassSelect =
    getAcademicClassListSelect(
      academicSessionId,
      termId,
    );

  const where = {
    schoolId,
    isDeleted: false,

    ...(levelId
      ? {
          levelId,
        }
      : {}),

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

            {
              level: {
                name: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [items, total] =
    await prisma.$transaction([
      prisma.academicClass.findMany({
        where,

        select: academicClassSelect,

        orderBy: [
          {
            level: {
              sequence: "asc",
            },
          },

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

      prisma.academicClass.count({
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

/**
 * ============================================================
 * FIND CLASS DETAILS
 * ============================================================
 *
 * Returns structural information and statistics
 * for the selected academic session and term.
 */

export async function findDetailsById(
  schoolId: string,
  id: string,
  academicSessionId: string,
  termId: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: {
      ...academicClassBaseSelect,

      _count: {
        select: {
          sections: {
            where: {
              isDeleted: false,
            },
          },

          classSubjects: {
            where: {
              isDeleted: false,
              isActive: true,
            },
          },

          enrollments: {
            where: {
              isDeleted: false,
              status: "ACTIVE",
              academicSessionId,
              termId,
            },
          },
        },
      },
    },
  });
}
/**
 * ============================================================
 * FIND BY ID
 * ============================================================
 *
 * Structural lookup.
 * Does not calculate academic-period statistics.
 */

export async function findById(
  schoolId: string,
  id: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: academicClassBaseSelect,
  });
}

/**
 * ============================================================
 * FIND BY CODE
 * ============================================================
 */

export async function findByCode(
  schoolId: string,
  code: string,
  excludeId?: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      schoolId,
      code,
      isDeleted: false,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),
    },
  });
}

/**
 * ============================================================
 * FIND BY NAME
 * ============================================================
 */

export async function findByName(
  schoolId: string,
  name: string,
  excludeId?: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      schoolId,
      name,
      isDeleted: false,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),
    },
  });
}

/**
 * ============================================================
 * FIND BY SEQUENCE
 * ============================================================
 *
 * Sequence is unique within a level.
 */

export async function findBySequence(
  schoolId: string,
  levelId: string,
  sequence: number,
  excludeId?: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      schoolId,
      levelId,
      sequence,
      isDeleted: false,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),
    },
  });
}

/**
 * ============================================================
 * FIND LEVEL
 * ============================================================
 */

export async function findLevel(
  schoolId: string,
  levelId: string,
) {
  return prisma.level.findFirst({
    where: {
      id: levelId,
      schoolId,
      isDeleted: false,
    },
  });
}

/**
 * ============================================================
 * NEXT SEQUENCE
 * ============================================================
 */

export async function getNextSequence(
  schoolId: string,
  levelId: string,
) {
  const result =
    await prisma.academicClass.aggregate({
      where: {
        schoolId,
        levelId,
        isDeleted: false,
      },

      _max: {
        sequence: true,
      },
    });

  return (result._max.sequence ?? 0) + 1;
}

/**
 * ============================================================
 * CREATE
 * ============================================================
 */

export async function create(
  schoolId: string,
  input: CreateAcademicClassInput,
) {
  return prisma.academicClass.create({
    data: {
      schoolId,
      levelId: input.levelId,
      name: input.name,
      code: input.code,
      sequence: input.sequence ?? null,
      isActive: input.isActive ?? true,
    },

    select: academicClassBaseSelect,
  });
}

/**
 * ============================================================
 * UPDATE
 * ============================================================
 */

export async function update(
  schoolId: string,
  id: string,
  input: UpdateAcademicClassInput,
) {
  const result = await prisma.academicClass.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      ...(input.levelId !== undefined && {
        levelId: input.levelId,
      }),

      ...(input.name !== undefined && {
        name: input.name,
      }),

      ...(input.code !== undefined && {
        code: input.code,
      }),

      ...(input.sequence !== undefined && {
        sequence: input.sequence,
      }),

      ...(input.isActive !== undefined && {
        isActive: input.isActive,
      }),
    },
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.academicClass.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: academicClassBaseSelect,
  });
}

/**
 * ============================================================
 * DEACTIVATE
 * ============================================================
 */

export async function deactivate(
  schoolId: string,
  id: string,
) {
  return prisma.academicClass.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      isActive: false,
    },
  });
}

/**
 * ============================================================
 * REACTIVATE
 * ============================================================
 */

export async function reactivate(
  schoolId: string,
  id: string,
) {
  return prisma.academicClass.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      isActive: true,
    },
  });
}