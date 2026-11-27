import { prisma } from "../../../database/prisma.js";

import type { Prisma } from "../../../generated/prisma/client.js";

import type {
  CreateSectionInput,
  UpdateSectionInput,
  SectionListQuery,
} from "./academic-section.schema.js";

/* =========================================
   BASE SELECT
========================================= */

const sectionBaseSelect = {
  id: true,
  classId: true,
  name: true,
  code: true,
  sequence: true,
  capacity: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,

  class: {
    select: {
      id: true,
      name: true,
      code: true,

      level: {
        select: {
          id: true,
          name: true,
          code: true,
          sequence: true,
        },
      },
    },
  },
} as const;

/* =========================================
   PERIOD-DEPENDENT SELECT
========================================= */

function getSectionListSelect(
  academicSessionId: string,
  termId: string,
) {
  return {
    ...sectionBaseSelect,

    _count: {
      select: {
        enrollments: {
          where: {
            isDeleted: false,
            status: "ACTIVE",
            academicSessionId,
            termId,
          },
        },

        attendanceSessions: {
          where: {
            isDeleted: false,
            academicSessionId,
            termId,
          },
        },

        termResults: {
          where: {
            isDeleted: false,
            academicSessionId,
            termId,
          },
        },
      },
    },
  } as const;
}

/* =========================================
   CLASS LOOKUP
========================================= */

export async function findClass(
  schoolId: string,
  classId: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      id: classId,
      schoolId,
      isDeleted: false,
      isActive: true,
    },

    select: {
      id: true,
      schoolId: true,
      name: true,
      code: true,
      isActive: true,
      levelId: true,
    },
  });
}

/* =========================================
   FIND BY CODE
========================================= */

/**
 * Includes soft-deleted sections because the
 * database unique constraint on classId + code
 * still reserves their codes.
 */

export async function findByCode(
  schoolId: string,
  classId: string,
  code: string,
  excludeId?: string,
) {
  return prisma.section.findFirst({
    where: {
      classId,
      code,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),

      class: {
        is: {
          schoolId,
        },
      },
    },

    select: {
      id: true,
      classId: true,
      code: true,
      isDeleted: true,
    },
  });
}

/* =========================================
   FIND BY NAME
========================================= */

export async function findByName(
  schoolId: string,
  classId: string,
  name: string,
  excludeId?: string,
) {
  return prisma.section.findFirst({
    where: {
      classId,

      name: {
        equals: name,
        mode: "insensitive",
      },

      isDeleted: false,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),

      class: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    select: {
      id: true,
      classId: true,
      name: true,
    },
  });
}

/* =========================================
   FIND BY SEQUENCE
========================================= */

export async function findBySequence(
  schoolId: string,
  classId: string,
  sequence: number,
  excludeId?: string,
) {
  return prisma.section.findFirst({
    where: {
      classId,
      sequence,
      isDeleted: false,

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),

      class: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    select: {
      id: true,
      classId: true,
      sequence: true,
    },
  });
}

/* =========================================
   GET NEXT SEQUENCE
========================================= */

export async function getNextSequence(
  schoolId: string,
  classId: string,
) {
  const result = await prisma.section.aggregate({
    where: {
      classId,
      isDeleted: false,

      class: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    _max: {
      sequence: true,
    },
  });

  return (result._max.sequence ?? 0) + 1;
}

/* =========================================
   FIND MANY
========================================= */

type SectionRepositoryListQuery =
  SectionListQuery & {
    academicSessionId: string;
    termId: string;
  };

export async function findMany(
  schoolId: string,
  query: SectionRepositoryListQuery,
) {
  const {
    search,
    classId,
    levelId,
    isActive,
    page,
    limit,
    academicSessionId,
    termId,
  } = query;

  const sectionSelect = getSectionListSelect(
    academicSessionId,
    termId,
  );

  const where: Prisma.SectionWhereInput = {
    isDeleted: false,

    ...(classId ? { classId } : {}),

    ...(isActive !== undefined
      ? { isActive }
      : {}),

    class: {
      is: {
        schoolId,
        isDeleted: false,

        ...(levelId ? { levelId } : {}),
      },
    },

    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },

            {
              code: {
                contains: search,
                mode: "insensitive",
              },
            },

            {
              class: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [items, total] = await prisma.$transaction([
    prisma.section.findMany({
      where,

      select: sectionSelect,

      orderBy: [
        {
          class: {
            level: {
              sequence: "asc",
            },
          },
        },

        {
          class: {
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

    prisma.section.count({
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

/**
 * Structural lookup only.
 * Period-specific statistics are returned by findMany.
 */

export async function findById(
  schoolId: string,
  id: string,
) {
  return prisma.section.findFirst({
    where: {
      id,
      isDeleted: false,

      class: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    select: sectionBaseSelect,
  });
}

/* =========================================
   CREATE
========================================= */

export async function create(
  schoolId: string,
  input: CreateSectionInput,
) {
  return prisma.$transaction(async (tx) => {
    const academicClass =
      await tx.academicClass.findFirst({
        where: {
          id: input.classId,
          schoolId,
          isDeleted: false,
          isActive: true,
        },

        select: {
          id: true,
        },
      });

    if (!academicClass) {
      throw new Error(
        "Active class not found in this school.",
      );
    }

    return tx.section.create({
      data: {
        classId: input.classId,
        name: input.name,
        code: input.code,
        sequence: input.sequence ?? null,
        capacity: input.capacity ?? null,
        isActive: input.isActive ?? true,
      },

      select: sectionBaseSelect,
    });
  });
}

/* =========================================
   UPDATE
========================================= */

export async function update(
  schoolId: string,
  id: string,
  input: UpdateSectionInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing =
      await tx.section.findFirst({
        where: {
          id,
          isDeleted: false,

          class: {
            is: {
              schoolId,
              isDeleted: false,
            },
          },
        },

        select: {
          id: true,
        },
      });

    if (!existing) {
      return null;
    }

    if (input.classId !== undefined) {
      const targetClass =
        await tx.academicClass.findFirst({
          where: {
            id: input.classId,
            schoolId,
            isDeleted: false,
            isActive: true,
          },

          select: {
            id: true,
          },
        });

      if (!targetClass) {
        throw new Error(
          "Target class not found or inactive.",
        );
      }
    }

    await tx.section.updateMany({
      where: {
        id,
        isDeleted: false,

        class: {
          is: {
            schoolId,
            isDeleted: false,
          },
        },
      },

      data: {
        ...(input.classId !== undefined && {
          classId: input.classId,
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

        ...(input.capacity !== undefined && {
          capacity: input.capacity,
        }),

        ...(input.isActive !== undefined && {
          isActive: input.isActive,
        }),
      },
    });

    return tx.section.findFirst({
      where: {
        id,
        isDeleted: false,

        class: {
          is: {
            schoolId,
            isDeleted: false,
          },
        },
      },

      select: sectionBaseSelect,
    });
  });
}

/* =========================================
   DEACTIVATE
========================================= */

export async function deactivate(
  schoolId: string,
  id: string,
) {
  return prisma.section.updateMany({
    where: {
      id,
      isDeleted: false,
      isActive: true,

      class: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    data: {
      isActive: false,
    },
  });
}

/* =========================================
   REACTIVATE
========================================= */

export async function reactivate(
  schoolId: string,
  id: string,
) {
  return prisma.section.updateMany({
    where: {
      id,
      isDeleted: false,
      isActive: false,

      class: {
        is: {
          schoolId,
          isDeleted: false,
          isActive: true,
        },
      },
    },

    data: {
      isActive: true,
    },
  });
}