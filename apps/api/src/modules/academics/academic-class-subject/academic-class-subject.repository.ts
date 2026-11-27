import { prisma } from "../../../database/prisma.js";

import type { Prisma } from "../../../generated/prisma/client.js";

import type {
  AcademicClassSubjectListQuery,
  CreateAcademicClassSubjectInput,
  UpdateAcademicClassSubjectInput,
} from "./academic-class-subject.schema.js";

/* =========================================
   SELECT
========================================= */

const academicClassSubjectSelect = {
  id: true,
  schoolId: true,
  classId: true,
  subjectId: true,
  isCompulsory: true,
  isActive: true,
  isDeleted: true,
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

  subject: {
    select: {
      id: true,
      name: true,
      code: true,
      description: true,
      isCompulsory: true,
      isActive: true,
    },
  },
} as const;

/* =========================================
   LIST
========================================= */

export async function findMany(
  schoolId: string,
  query: AcademicClassSubjectListQuery,
) {
  const {
    search,
    classId,
    subjectId,
    isActive,
    isCompulsory,
    page,
    limit,
  } = query;

  const where: Prisma.ClassSubjectWhereInput = {
    schoolId,
    isDeleted: false,

    class: {
      is: {
        schoolId,
        isDeleted: false,
      },
    },

    subject: {
      is: {
        schoolId,
        isDeleted: false,
      },
    },

    ...(classId ? { classId } : {}),

    ...(subjectId ? { subjectId } : {}),

    ...(isActive !== undefined
      ? { isActive }
      : {}),

    ...(isCompulsory !== undefined
      ? { isCompulsory }
      : {}),

    ...(search
      ? {
          OR: [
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

            {
              class: {
                is: {
                  code: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              subject: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              subject: {
                is: {
                  code: {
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
    prisma.classSubject.findMany({
      where,

      select: academicClassSubjectSelect,

      orderBy: [
        {
          class: {
            name: "asc",
          },
        },

        {
          subject: {
            name: "asc",
          },
        },
      ],

      skip,
      take: limit,
    }),

    prisma.classSubject.count({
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

export async function findById(
  schoolId: string,
  id: string,
) {
  return prisma.classSubject.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    select: academicClassSubjectSelect,
  });
}

/* =========================================
   FIND EXISTING RELATIONSHIP
========================================= */

/**
 * The database has:
 *
 * @@unique([classId, subjectId])
 *
 * This query intentionally includes soft-deleted
 * records because the unique constraint still
 * prevents creating another relationship.
 */

export async function findByClassAndSubject(
  schoolId: string,
  classId: string,
  subjectId: string,
) {
  return prisma.classSubject.findFirst({
    where: {
      schoolId,
      classId,
      subjectId,
    },

    select: {
      id: true,
      schoolId: true,
      classId: true,
      subjectId: true,
      isCompulsory: true,
      isActive: true,
      isDeleted: true,
    },
  });
}

/* =========================================
   FIND CLASS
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
   FIND SUBJECT
========================================= */

export async function findSubject(
  schoolId: string,
  subjectId: string,
) {
  return prisma.subject.findFirst({
    where: {
      id: subjectId,
      schoolId,
      isDeleted: false,
    },

    select: {
      id: true,
      schoolId: true,
      name: true,
      code: true,
      isActive: true,
      isCompulsory: true,
    },
  });
}

/* =========================================
   CREATE
========================================= */

export async function create(
  schoolId: string,
  input: CreateAcademicClassSubjectInput,
) {
  return prisma.classSubject.create({
    data: {
      schoolId,

      classId: input.classId,

      subjectId: input.subjectId,

      isCompulsory: input.isCompulsory,

      isActive: true,

      isDeleted: false,
    },

    select: academicClassSubjectSelect,
  });
}

/* =========================================
   UPDATE
========================================= */

export async function update(
  schoolId: string,
  id: string,
  input: UpdateAcademicClassSubjectInput,
) {
  const result = await prisma.classSubject.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },

    data: {
      ...(input.isCompulsory !== undefined
        ? {
            isCompulsory: input.isCompulsory,
          }
        : {}),
    },
  });

  if (result.count === 0) {
    return null;
  }

  return findById(schoolId, id);
}

/* =========================================
   REACTIVATE EXISTING RELATIONSHIP
========================================= */

export async function reactivateExisting(
  schoolId: string,
  id: string,
  input: {
    isCompulsory: boolean;
  },
) {
  const result = await prisma.classSubject.updateMany({
    where: {
      id,
      schoolId,
    },

    data: {
      isCompulsory: input.isCompulsory,

      isActive: true,

      isDeleted: false,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return findById(schoolId, id);
}

/* =========================================
   DEACTIVATE
========================================= */

export async function deactivate(
  schoolId: string,
  id: string,
) {
  return prisma.classSubject.updateMany({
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
}

/* =========================================
   REACTIVATE
========================================= */

export async function reactivate(
  schoolId: string,
  id: string,
) {
  return prisma.classSubject.updateMany({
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
}