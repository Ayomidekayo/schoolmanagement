import { prisma } from "../../database/prisma.js";

import type {
  TeacherListQuery,
  TeacherLookupQuery,
} from "./teacher.schema.js";

/* =========================================
   BASE SELECT
========================================= */

const teacherSelect = {
  id: true,
  schoolId: true,
  userId: true,
  staffNumber: true,
  firstName: true,
  middleName: true,
  lastName: true,
  email: true,
  phone: true,
  staffType: true,
  status: true,
  employmentDate: true,
  createdAt: true,
  updatedAt: true,

  user: {
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      status: true,
      emailVerifiedAt: true,
      profilePhotoUrl: true,
    },
  },
} as const;

/* =========================================
   CLASS SELECT
========================================= */

const academicClassSelect = {
  id: true,
  name: true,
  code: true,
  isActive: true,

  level: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
} as const;

/* =========================================
   ACADEMIC SESSION SELECT
========================================= */

const academicSessionSelect = {
  id: true,
  name: true,
  startDate: true,
  endDate: true,
  isCurrent: true,
} as const;

/* =========================================
   TEACHER LIST
========================================= */

export async function findTeachers(
  schoolId: string,
  query: TeacherListQuery,
) {
  const {
    search,
    status,
    page,
    limit,
  } = query;

  const where = {
    schoolId,
    staffType: "TEACHER" as const,
    isDeleted: false,

    ...(status ? { status } : {}),

    ...(search
      ? {
          OR: [
            {
              firstName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              middleName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              lastName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              email: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              phone: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              staffNumber: {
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
    prisma.staff.findMany({
      where,

      select: teacherSelect,

      orderBy: [
        {
          firstName: "asc",
        },
        {
          lastName: "asc",
        },
        {
          staffNumber: "asc",
        },
      ],

      skip,
      take: limit,
    }),

    prisma.staff.count({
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
   TEACHER LOOKUP
========================================= */

export async function findTeachersForLookup(
  schoolId: string,
  query: TeacherLookupQuery,
) {
  const {
    search,
    limit,
  } = query;

  return prisma.staff.findMany({
    where: {
      schoolId,
      staffType: "TEACHER",
      isDeleted: false,
      status: "ACTIVE",

      ...(search
        ? {
            OR: [
              {
                firstName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                middleName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                lastName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                phone: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                staffNumber: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    },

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

    orderBy: [
      {
        firstName: "asc",
      },
      {
        lastName: "asc",
      },
    ],

    take: limit,
  });
}

/* =========================================
   TEACHER DETAILS
========================================= */

export async function findTeacherById(
  schoolId: string,
  id: string,
) {
  return prisma.staff.findFirst({
    where: {
      id,
      schoolId,
      staffType: "TEACHER",
      isDeleted: false,
    },

    select: {
      ...teacherSelect,

      /*
       * CLASS ASSIGNMENTS
       *
       * Includes assignment history across
       * all academic sessions.
       */

      classAssignments: {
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
          classId: true,
          academicSessionId: true,
          assignedByMembershipId: true,
          isClassTeacher: true,
          isActive: true,
          validFrom: true,
          validUntil: true,
          createdAt: true,

          academicClass: {
            select: academicClassSelect,
          },

          academicSession: {
            select: academicSessionSelect,
          },
        },
      },

      /*
       * SUBJECT ASSIGNMENTS
       *
       * Includes assignment history across
       * all academic sessions.
       */

      subjectAssignments: {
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
          classSubjectId: true,
          academicSessionId: true,
          assignedByMembershipId: true,
          isActive: true,
          validFrom: true,
          validUntil: true,
          createdAt: true,

          academicSession: {
            select: academicSessionSelect,
          },

          classSubject: {
            select: {
              id: true,
              isCompulsory: true,
              isActive: true,
              isDeleted: true,

              class: {
                select: academicClassSelect,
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
            },
          },
        },
      },
    },
  });
}1