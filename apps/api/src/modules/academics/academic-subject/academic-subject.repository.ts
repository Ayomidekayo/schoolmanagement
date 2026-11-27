import { prisma } from "../../../database/prisma.js";

import type {
  AcademicSubjectListQuery,
  CreateAcademicSubjectInput,
  UpdateAcademicSubjectInput,
} from "./academic-subject.schema.js";

/* =========================================
   SUBJECT SELECT
========================================= */

const academicSubjectSelect = {
  id: true,
  schoolId: true,
  name: true,
  code: true,
  description: true,
  isCompulsory: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,

  _count: {
    select: {
      classSubjects: {
        where: {
          isDeleted: false,
          isActive: true,

          class: {
            is: {
              isDeleted: false,
              isActive: true,
            },
          },
        },
      },
    },
  },
} as const;

/* =========================================
   FIND MANY
========================================= */

export async function findAcademicSubjects(
  schoolId: string,
  query: AcademicSubjectListQuery,
) {
  const where = {
    schoolId,
    isDeleted: false,

    ...(query.isActive !== undefined && {
      isActive: query.isActive,
    }),

    ...(query.isCompulsory !== undefined && {
      isCompulsory: query.isCompulsory,
    }),

    ...(query.search
      ? {
          OR: [
            {
              name: {
                contains: query.search,
                mode: "insensitive" as const,
              },
            },
            {
              code: {
                contains: query.search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await prisma.$transaction([
    prisma.subject.findMany({
      where,
      skip,
      take: query.limit,

      select: academicSubjectSelect,

      orderBy: [
        { name: "asc" },
        { code: "asc" },
      ],
    }),

    prisma.subject.count({
      where,
    }),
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

/* =========================================
   FIND BY ID
========================================= */

/**
 * Returns the subject profile, its class relationships
 * and the historical teachers assigned to each relationship.
 *
 * Teacher assignments are retrieved from StaffSubjectAssignment,
 * not ClassSubject.teacherId.
 */

export async function findAcademicSubjectById(
  schoolId: string,
  id: string,
) {
  return prisma.subject.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: {
      ...academicSubjectSelect,

      classSubjects: {
        where: {
          schoolId,
          isDeleted: false,

          class: {
            is: {
              schoolId,
              isDeleted: false,
            },
          },
        },

        orderBy: [
          {
            class: {
              name: "asc",
            },
          },
        ],

        select: {
          id: true,
          classId: true,
          isCompulsory: true,
          isActive: true,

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

          /*
           * Historical and current teacher assignments.
           */

          staffAssignments: {
            orderBy: [
              {
                validFrom: "desc",
              },
              {
                createdAt: "desc",
              },
            ],

            select: {
              id: true,
              staffId: true,
              academicSessionId: true,
              assignedByMembershipId: true,
              isActive: true,
              validFrom: true,
              validUntil: true,
              createdAt: true,

              staff: {
                select: {
                  id: true,
                  staffNumber: true,
                  firstName: true,
                  middleName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                  status: true,
                },
              },

              academicSession: {
                select: {
                  id: true,
                  name: true,
                  startDate: true,
                  endDate: true,
                  isCurrent: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

/* =========================================
   FIND BY CODE
========================================= */

/**
 * Soft-deleted subjects are intentionally included.
 *
 * The database unique constraint on schoolId + code
 * means a soft-deleted subject still reserves its code.
 */

export async function findAcademicSubjectByCode(
  schoolId: string,
  code: string,
  excludeId?: string,
) {
  return prisma.subject.findFirst({
    where: {
      schoolId,
      code,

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
      isDeleted: true,
    },
  });
}

/* =========================================
   CREATE
========================================= */

export async function createAcademicSubject(
  schoolId: string,
  data: CreateAcademicSubjectInput,
) {
  return prisma.subject.create({
    data: {
      schoolId,

      name: data.name.trim(),

      code: data.code.trim().toUpperCase(),

      description:
        data.description?.trim() || null,

      isCompulsory: data.isCompulsory ?? true,

      isActive: data.isActive ?? true,

      isDeleted: false,
    },

    select: academicSubjectSelect,
  });
}

/* =========================================
   UPDATE
========================================= */

export async function updateAcademicSubject(
  schoolId: string,
  id: string,
  data: UpdateAcademicSubjectInput,
) {
  const result = await prisma.subject.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      ...(data.name !== undefined && {
        name: data.name.trim(),
      }),

      ...(data.code !== undefined && {
        code: data.code.trim().toUpperCase(),
      }),

    ...(data.description !== undefined && {
  description: data.description?.trim() || null,
}),

      ...(data.isCompulsory !== undefined && {
        isCompulsory: data.isCompulsory,
      }),

      ...(data.isActive !== undefined && {
        isActive: data.isActive,
      }),
    },
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.subject.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: academicSubjectSelect,
  });
}

/* =========================================
   DEACTIVATE
========================================= */

export async function deactivateAcademicSubject(
  schoolId: string,
  id: string,
) {
  const result = await prisma.subject.updateMany({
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

  return result.count > 0;
}

/* =========================================
   REACTIVATE
========================================= */

export async function reactivateAcademicSubject(
  schoolId: string,
  id: string,
) {
  const result = await prisma.subject.updateMany({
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

  return result.count > 0;
}