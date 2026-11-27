import { prisma } from "../../../database/prisma.js";

import type { Prisma } from "../../../generated/prisma/client.js";

import type {
  ResolvedCreateTeachingAssignmentInput,
  TeachingAssignmentListQuery,
  UpdateTeachingAssignmentInput,
} from "./teaching-assignment.schema.js";

/* =========================================
   SELECTS
========================================= */

const teacherSelect = {
  id: true,
  staffNumber: true,
  firstName: true,
  middleName: true,
  lastName: true,
  email: true,
  phone: true,
  status: true,
} as const;

const classSelect = {
  id: true,
  name: true,
  code: true,

  level: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
} as const;

const classTeacherAssignmentSelect = {
  id: true,
  schoolId: true,
  staffId: true,
  classId: true,
  academicSessionId: true,
  assignedByMembershipId: true,
  isClassTeacher: true,
  isActive: true,
  validFrom: true,
  validUntil: true,
  createdAt: true,
  updatedAt: true,

  staff: {
    select: teacherSelect,
  },

  academicClass: {
    select: classSelect,
  },

  academicSession: {
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
    },
  },
} as const;

const subjectTeacherAssignmentSelect = {
  id: true,
  schoolId: true,
  staffId: true,
  classSubjectId: true,
  academicSessionId: true,
  assignedByMembershipId: true,
  isActive: true,
  validFrom: true,
  validUntil: true,
  createdAt: true,
  updatedAt: true,

  staff: {
    select: teacherSelect,
  },

  academicSession: {
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
    },
  },

  classSubject: {
    select: {
      id: true,
      classId: true,
      subjectId: true,
      programId: true,
      isCompulsory: true,
      isActive: true,

      class: {
        select: classSelect,
      },

      subject: {
        select: {
          id: true,
          name: true,
          code: true,
          description: true,
          isCompulsory: true,
        },
      },

      program: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
    },
  },
} as const;

/* =========================================
   WHERE BUILDERS
========================================= */

function buildClassTeacherWhere(
  schoolId: string,
  query: TeachingAssignmentListQuery,
): Prisma.StaffClassAssignmentWhereInput {
  const {
    teacherId,
    classId,
    academicSessionId,
    search,
    isActive,
  } = query;

  return {
    schoolId,

    isClassTeacher: true,

    ...(teacherId ? { staffId: teacherId } : {}),

    ...(classId ? { classId } : {}),

    ...(academicSessionId ? { academicSessionId } : {}),

    ...(isActive !== undefined ? { isActive } : {}),

    staff: {
      is: {
        schoolId,
        staffType: "TEACHER",
        isDeleted: false,
      },
    },

    academicClass: {
      is: {
        schoolId,
        isDeleted: false,
      },
    },

    academicSession: {
      is: {
        schoolId,
        isDeleted: false,
      },
    },

    ...(search
      ? {
          OR: [
            {
              staff: {
                is: {
                  firstName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              staff: {
                is: {
                  lastName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              staff: {
                is: {
                  staffNumber: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              academicClass: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              academicClass: {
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
}

function buildSubjectTeacherWhere(
  schoolId: string,
  query: TeachingAssignmentListQuery,
): Prisma.StaffSubjectAssignmentWhereInput {
  const {
    teacherId,
    classId,
    classSubjectId,
    subjectId,
    academicSessionId,
    search,
    isActive,
  } = query;

  return {
    schoolId,

    ...(teacherId ? { staffId: teacherId } : {}),

    // Exact class-subject allocation filter.
    ...(classSubjectId ? { classSubjectId } : {}),

    ...(academicSessionId ? { academicSessionId } : {}),

    ...(isActive !== undefined ? { isActive } : {}),

    staff: {
      is: {
        schoolId,
        staffType: "TEACHER",
        isDeleted: false,
      },
    },

    classSubject: {
      is: {
        schoolId,
        isDeleted: false,

        ...(classId ? { classId } : {}),

        ...(subjectId ? { subjectId } : {}),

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
      },
    },

    academicSession: {
      is: {
        schoolId,
        isDeleted: false,
      },
    },

    ...(search
      ? {
          OR: [
            {
              staff: {
                is: {
                  firstName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              staff: {
                is: {
                  lastName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              staff: {
                is: {
                  staffNumber: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },

            {
              classSubject: {
                is: {
                  class: {
                    is: {
                      name: {
                        contains: search,
                        mode: "insensitive",
                      },
                    },
                  },
                },
              },
            },

            {
              classSubject: {
                is: {
                  class: {
                    is: {
                      code: {
                        contains: search,
                        mode: "insensitive",
                      },
                    },
                  },
                },
              },
            },

            {
              classSubject: {
                is: {
                  subject: {
                    is: {
                      name: {
                        contains: search,
                        mode: "insensitive",
                      },
                    },
                  },
                },
              },
            },

            {
              classSubject: {
                is: {
                  subject: {
                    is: {
                      code: {
                        contains: search,
                        mode: "insensitive",
                      },
                    },
                  },
                },
              },
            },
          ],
        }
      : {}),
  };
}

/* =========================================
   PAGINATION
========================================= */

function buildPagination(
  page: number,
  limit: number,
  total: number,
) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

/* =========================================
   CREATE ASSIGNMENT
========================================= */

export async function createTeachingAssignment(
  schoolId: string,
  assignedByMembershipId: string,
  input: ResolvedCreateTeachingAssignmentInput,
) {
  return prisma.$transaction(
    async (tx) => {
      const validFrom = input.validFrom ?? new Date();

      /*
       * Verify the person creating the assignment
       * is an active member of this school.
       */
      const assigningMembership =
        await tx.schoolMembership.findFirst({
          where: {
            id: assignedByMembershipId,
            schoolId,
            status: "ACTIVE",
            isDeleted: false,
          },

          select: {
            id: true,
          },
        });

      if (!assigningMembership) {
        throw new Error(
          "The assigning user is not an active member of this school.",
        );
      }

      /*
       * Verify teacher.
       */
      const teacher = await tx.staff.findFirst({
        where: {
          id: input.teacherId,
          schoolId,
          staffType: "TEACHER",
          status: "ACTIVE",
          isDeleted: false,
        },

        select: {
          id: true,
        },
      });

      if (!teacher) {
        throw new Error(
          "Active teacher not found in this school.",
        );
      }

      /*
       * Verify academic session.
       */
      const academicSession =
        await tx.academicSession.findFirst({
          where: {
            id: input.academicSessionId,
            schoolId,
            isDeleted: false,
            isActive: true,
          },

          select: {
            id: true,
          },
        });

      if (!academicSession) {
        throw new Error(
          "Academic session not found or inactive.",
        );
      }

      /*
       * Verify class.
       */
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

      /*
       * CLASS TEACHER
       */
      if (input.assignmentType === "CLASS_TEACHER") {
        const existingAssignment =
          await tx.staffClassAssignment.findFirst({
            where: {
              schoolId,
              classId: input.classId,
              academicSessionId: input.academicSessionId,
              isClassTeacher: true,
              isActive: true,
            },

            select: {
              id: true,
              staffId: true,
            },
          });

        if (existingAssignment) {
          throw new Error(
            "This class already has an active class teacher for the selected academic session. End the existing assignment before assigning another teacher.",
          );
        }

        return tx.staffClassAssignment.create({
          data: {
            schoolId,
            staffId: input.teacherId,
            classId: input.classId,
            academicSessionId: input.academicSessionId,
            assignedByMembershipId,

            isClassTeacher: true,
            isActive: true,

            validFrom,
            validUntil: input.validUntil ?? null,
          },

          select: classTeacherAssignmentSelect,
        });
      }

      /*
       * SUBJECT TEACHER
       *
       * A subject teacher must be assigned to an exact
       * ClassSubject record. This matters when a subject
       * is allocated to the same class for multiple programs.
       */
      if (!input.classSubjectId) {
        throw new Error(
          "A class-subject allocation is required for a subject teacher assignment.",
        );
      }

      const classSubject =
        await tx.classSubject.findFirst({
          where: {
            id: input.classSubjectId,
            schoolId,
            classId: input.classId,

            isDeleted: false,
            isActive: true,

            class: {
              is: {
                schoolId,
                isDeleted: false,
                isActive: true,
              },
            },

            subject: {
              is: {
                schoolId,
                isDeleted: false,
                isActive: true,
              },
            },
          },

          select: {
            id: true,
            classId: true,
            subjectId: true,
            programId: true,
          },
        });

      if (!classSubject) {
        throw new Error(
          "The selected class-subject allocation is inactive, does not exist, or does not belong to the selected class.",
        );
      }

      /*
       * Prevent the same teacher from receiving
       * the same active class-subject allocation twice
       * in the same academic session.
       *
       * Different department allocations have different
       * classSubjectIds and are treated independently.
       */
      const existingAssignment =
        await tx.staffSubjectAssignment.findFirst({
          where: {
            schoolId,
            staffId: input.teacherId,
            classSubjectId: classSubject.id,
            academicSessionId: input.academicSessionId,
            isActive: true,
          },

          select: {
            id: true,
          },
        });

      if (existingAssignment) {
        throw new Error(
          "This teacher already has an active assignment for this class-subject allocation in the selected academic session.",
        );
      }

      return tx.staffSubjectAssignment.create({
        data: {
          schoolId,
          staffId: input.teacherId,
          classSubjectId: classSubject.id,
          academicSessionId: input.academicSessionId,
          assignedByMembershipId,

          isActive: true,

          validFrom,
          validUntil: input.validUntil ?? null,
        },

        select: subjectTeacherAssignmentSelect,
      });
    },
    {
      maxWait: 10_000,
      timeout: 15_000,
    },
  );
}

/* =========================================
   LIST CLASS TEACHER ASSIGNMENTS
========================================= */

export async function findClassTeacherAssignments(
  schoolId: string,
  query: TeachingAssignmentListQuery,
) {
  const where = buildClassTeacherWhere(
    schoolId,
    query,
  );

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await prisma.$transaction([
    prisma.staffClassAssignment.findMany({
      where,

      select: classTeacherAssignmentSelect,

      orderBy: [
        {
          validFrom: "desc",
        },
        {
          createdAt: "desc",
        },
      ],

      skip,
      take: query.limit,
    }),

    prisma.staffClassAssignment.count({
      where,
    }),
  ]);

  return {
    items,

    pagination: buildPagination(
      query.page,
      query.limit,
      total,
    ),
  };
}

/* =========================================
   LIST SUBJECT TEACHER ASSIGNMENTS
========================================= */

export async function findSubjectTeacherAssignments(
  schoolId: string,
  query: TeachingAssignmentListQuery,
) {
  const where = buildSubjectTeacherWhere(
    schoolId,
    query,
  );

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await prisma.$transaction([
    prisma.staffSubjectAssignment.findMany({
      where,

      select: subjectTeacherAssignmentSelect,

      orderBy: [
        {
          validFrom: "desc",
        },
        {
          createdAt: "desc",
        },
      ],

      skip,
      take: query.limit,
    }),

    prisma.staffSubjectAssignment.count({
      where,
    }),
  ]);

  return {
    items,

    pagination: buildPagination(
      query.page,
      query.limit,
      total,
    ),
  };
}

/* =========================================
   LIST ASSIGNMENTS
========================================= */

export async function findTeachingAssignments(
  schoolId: string,
  query: TeachingAssignmentListQuery,
) {
  const includeClassTeachers =
    query.assignmentType !== "SUBJECT_TEACHER" &&
    !query.subjectId &&
    !query.classSubjectId;

  const includeSubjectTeachers =
    query.assignmentType !== "CLASS_TEACHER";

  const [
    classTeacherAssignments,
    subjectTeacherAssignments,
  ] = await Promise.all([
    includeClassTeachers
      ? findClassTeacherAssignments(schoolId, query)
      : Promise.resolve(null),

    includeSubjectTeachers
      ? findSubjectTeacherAssignments(schoolId, query)
      : Promise.resolve(null),
  ]);

  return {
    classTeacherAssignments,
    subjectTeacherAssignments,
  };
}

/* =========================================
   FIND ONE ASSIGNMENT
========================================= */

export async function findTeachingAssignmentById(
  schoolId: string,
  id: string,
) {
  const [
    classTeacherAssignment,
    subjectTeacherAssignment,
  ] = await Promise.all([
    prisma.staffClassAssignment.findFirst({
      where: {
        id,
        schoolId,
        isClassTeacher: true,
      },

      select: classTeacherAssignmentSelect,
    }),

    prisma.staffSubjectAssignment.findFirst({
      where: {
        id,
        schoolId,
      },

      select: subjectTeacherAssignmentSelect,
    }),
  ]);

  if (
    classTeacherAssignment &&
    subjectTeacherAssignment
  ) {
    throw new Error(
      "Assignment identifier is ambiguous.",
    );
  }

  if (classTeacherAssignment) {
    return {
      assignmentType: "CLASS_TEACHER" as const,
      ...classTeacherAssignment,
      teacher: classTeacherAssignment.staff,
    };
  }

  if (subjectTeacherAssignment) {
    return {
      assignmentType: "SUBJECT_TEACHER" as const,
      ...subjectTeacherAssignment,
      teacher: subjectTeacherAssignment.staff,
    };
  }

  return null;
}

/* =========================================
   UPDATE ASSIGNMENT
========================================= */

export async function updateTeachingAssignment(
  schoolId: string,
  id: string,
  assignmentType: "CLASS_TEACHER" | "SUBJECT_TEACHER",
  input: UpdateTeachingAssignmentInput,
) {
  if (assignmentType === "CLASS_TEACHER") {
    await prisma.staffClassAssignment.updateMany({
      where: {
        id,
        schoolId,
        isClassTeacher: true,
      },

      data: {
        validUntil: input.validUntil,
      },
    });
  } else {
    await prisma.staffSubjectAssignment.updateMany({
      where: {
        id,
        schoolId,
      },

      data: {
        validUntil: input.validUntil,
      },
    });
  }

  return findTeachingAssignmentById(
    schoolId,
    id,
  );
}

/* =========================================
   DEACTIVATE ASSIGNMENT
========================================= */

export async function deactivateTeachingAssignment(
  schoolId: string,
  id: string,
  assignmentType: "CLASS_TEACHER" | "SUBJECT_TEACHER",
) {
  const now = new Date();

  if (assignmentType === "CLASS_TEACHER") {
    await prisma.staffClassAssignment.updateMany({
      where: {
        id,
        schoolId,
        isClassTeacher: true,
        isActive: true,
      },

      data: {
        isActive: false,
        validUntil: now,
      },
    });
  } else {
    await prisma.staffSubjectAssignment.updateMany({
      where: {
        id,
        schoolId,
        isActive: true,
      },

      data: {
        isActive: false,
        validUntil: now,
      },
    });
  }

  return findTeachingAssignmentById(
    schoolId,
    id,
  );
}
