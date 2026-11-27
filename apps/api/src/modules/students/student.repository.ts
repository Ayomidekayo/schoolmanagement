import { prisma } from "../../database/prisma.js";

import type {
  CreateStudentInput,
  StudentListQuery,
  StudentLookupQuery,
  UpdateStudentInput,
} from "./student.schema.js";

/**
 * The repository requires a resolved academic session and term.
 * These values must come from the Academic Context Resolver
 * through the student service.
 */
type StudentAcademicListQuery = StudentListQuery & {
  academicSessionId: string;
  termId: string;
};

// ============================================================
// FIND BY ADMISSION NUMBER
// ============================================================

export async function findByAdmissionNumber(
  schoolId: string,
  admissionNumber: string,
) {
  return prisma.student.findFirst({
    where: {
      schoolId,
      admissionNumber,
    },
  });
}

// ============================================================
// FIND BY ID
// ============================================================

export async function findById(
  schoolId: string,
  studentId: string,
) {
  return prisma.student.findFirst({
    where: {
      id: studentId,
      schoolId,
      isDeleted: false,
    },

    include: {
      enrollments: {
        where: {
          isDeleted: false,
        },

        orderBy: {
          enrolledAt: "desc",
        },

        include: {
          academicSession: true,
          term: true,
          class: true,
          section: true,
        },
      },

      parents: {
        where: {
          isDeleted: false,
        },

        include: {
          parent: true,
        },
      },
    },
  });
}

// ============================================================
// FIND MANY
// ============================================================

export async function findMany(
  schoolId: string,
  query: StudentAcademicListQuery,
) {
 const {
  search,
  status,
  classId,
  programId,
  sectionId,
  academicSessionId,
  termId,
  page,
  limit,
} = query;

  // ----------------------------------------------------------
  // 1. VALIDATE REQUIRED ACADEMIC CONTEXT
  // ----------------------------------------------------------

  if (!academicSessionId || !termId) {
    throw new Error(
      "Academic session and term must be resolved before retrieving students",
    );
  }

  // ----------------------------------------------------------
  // 2. REUSABLE ENROLLMENT FILTER
  // ----------------------------------------------------------

  const enrollmentWhere = {
    isDeleted: false,

    status: "ACTIVE" as const,

    academicSessionId,
    termId,

    // Ensure the academic session belongs to this school.
    academicSession: {
      is: {
        schoolId,
        isDeleted: false,
      },
    },

    // Ensure the class belongs to this school.
    class: {
      is: {
        schoolId,
        isDeleted: false,

        ...(classId
          ? {
              id: classId,
            }
          : {}),
      },
    },

    // Ensure the section is valid and, when a class
    // filter exists, belongs to that class.
    section: {
      is: {
        isDeleted: false,

        ...(classId
          ? {
              classId,
            }
          : {}),
      },
    },

    // Ensure the term belongs to the resolved session.
    term: {
      is: {
        id: termId,
        academicSessionId,
        isDeleted: false,
      },
    },
  };

  // ----------------------------------------------------------
  // 3. STUDENT FILTER
  // ----------------------------------------------------------
const hasAcademicPlacementFilter = Boolean(
  classId || sectionId || programId,
);

const where = {
  schoolId,
  isDeleted: false,

  ...(status
    ? {
        status,
      }
    : {}),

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
            admissionNumber: {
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
        ],
      }
    : {}),

  ...(hasAcademicPlacementFilter
    ? {
        enrollments: {
          some: {
            ...enrollmentWhere,

            ...(classId ? { classId } : {}),
            ...(sectionId ? { sectionId } : {}),
            ...(programId ? { programId } : {}),
          },
        },
      }
    : {}),
};
  // const where = {
  //   schoolId,
  //   isDeleted: false,

  //   ...(status
  //     ? {
  //         status,
  //       }
  //     : {}),

  //   ...(search
  //     ? {
  //         OR: [
  //           {
  //             firstName: {
  //               contains: search,
  //               mode: "insensitive" as const,
  //             },
  //           },
  //           {
  //             middleName: {
  //               contains: search,
  //               mode: "insensitive" as const,
  //             },
  //           },
  //           {
  //             lastName: {
  //               contains: search,
  //               mode: "insensitive" as const,
  //             },
  //           },
  //           {
  //             admissionNumber: {
  //               contains: search,
  //               mode: "insensitive" as const,
  //             },
  //           },
  //           {
  //             email: {
  //               contains: search,
  //               mode: "insensitive" as const,
  //             },
  //           },
  //         ],
  //       }
  //     : {}),

  //   // Only students enrolled in the resolved period.
  //   enrollments: {
  //     some: {
  //       ...enrollmentWhere,

  //       ...(sectionId
  //         ? {
  //             sectionId,
  //           }
  //         : {}),
  //     },
  //   },
  // };

  // ----------------------------------------------------------
  // 4. PAGINATION
  // ----------------------------------------------------------

  const skip = (page - 1) * limit;

  // ----------------------------------------------------------
  // 5. DATABASE QUERIES
  // ----------------------------------------------------------

  const [students, total] =
    await prisma.$transaction([
      prisma.student.findMany({
        where,

        skip,
        take: limit,

        orderBy: [
          {
            firstName: "asc",
          },
          {
            lastName: "asc",
          },
        ],

        include: {
          // Return only enrollments matching the same
          // academic context used to filter the students.
          enrollments: {
            where: {
              ...enrollmentWhere,

              ...(sectionId
                ? {
                    sectionId,
                  }
                : {}),
            },

            select: {
              id: true,
              academicSessionId: true,
              termId: true,
              classId: true,
              sectionId: true,
              status: true,
              enrolledAt: true,

              academicSession: {
                select: {
                  id: true,
                  name: true,
                },
              },

              term: {
                select: {
                  id: true,
                  name: true,
                  sequence: true,
                },
              },

              class: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },

              section: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
            },
          },
        },
      }),

      prisma.student.count({
        where,
      }),
    ]);

  // ----------------------------------------------------------
  // 6. RESPONSE
  // ----------------------------------------------------------

  return {
    students,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

// ============================================================
// CREATE
// ============================================================

export async function create(
  schoolId: string,
  input: CreateStudentInput,
) {
  return prisma.student.create({
    data: {
      schoolId,

      admissionNumber: input.admissionNumber,

      firstName: input.firstName,

      middleName: input.middleName,

      lastName: input.lastName,

      dateOfBirth: input.dateOfBirth,

      gender: input.gender,

      email: input.email,

      phone: input.phone,

      address: input.address,
    },
  });
}

// ============================================================
// UPDATE
// ============================================================

export async function update(
  schoolId: string,
  studentId: string,
  input: UpdateStudentInput,
) {
  const result =
    await prisma.student.updateMany({
      where: {
        id: studentId,
        schoolId,
        isDeleted: false,
      },

      data: input,
    });

  if (result.count === 0) {
    return null;
  }

  return findById(schoolId, studentId);
}

// ============================================================
// DEACTIVATE
// ============================================================

export async function deactivate(
  schoolId: string,
  studentId: string,
) {
  const result =
    await prisma.student.updateMany({
      where: {
        id: studentId,
        schoolId,
        isDeleted: false,
      },

      data: {
        status: "INACTIVE",
      },
    });

  return result.count > 0;
}

// ============================================================
// ACTIVATE
// ============================================================

export async function activate(
  schoolId: string,
  studentId: string,
) {
  const result =
    await prisma.student.updateMany({
      where: {
        id: studentId,
        schoolId,
        isDeleted: false,
      },

      data: {
        status: "ACTIVE",
      },
    });

  return result.count > 0;
}

// ============================================================
// STUDENT LOOKUP
// ============================================================

export async function findStudentsForLookup(
  schoolId: string,
  query: StudentLookupQuery,
) {
  const { search, limit } = query;

  return prisma.student.findMany({
    where: {
      schoolId,
      isDeleted: false,

      // Only students who have not activated
      // their SchoolOS account.
      userId: null,

      // Current invitation lookup requires email.
      email: {
        not: null,
      },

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
                admissionNumber: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    },

    select: {
      id: true,
      admissionNumber: true,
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