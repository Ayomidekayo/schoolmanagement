// import { prisma } from "../../../database/prisma.js";
// import { Prisma } from "../../../generated/prisma/client.js";

// import type {
//   ChangeEnrollmentInput,
//   CreateEnrollmentInput,
//   UpdateEnrollmentInput,
// } from "./enrollment.schema.js";

// export async function findStudent(
//   schoolId: string,
//   studentId: string,
// ) {
//   return prisma.student.findFirst({
//     where: {
//       id: studentId,
//       schoolId,
//       isDeleted: false,
//     },
//   });
// }

// export async function findAcademicSession(
//   schoolId: string,
//   academicSessionId: string,
// ) {
//   return prisma.academicSession.findFirst({
//     where: {
//       id: academicSessionId,
//       schoolId,
//       isActive: true,
//       isDeleted: false,
//     },
//   });
// }

// export async function findTerm(
//   schoolId: string,
//   academicSessionId: string,
//   termId: string,
// ) {
//   return prisma.term.findFirst({
//     where: {
//       id: termId,
//       academicSessionId,
//       isActive: true,
//       isDeleted: false,

//       academicSession: {
//         schoolId,
//         isDeleted: false,
//       },
//     },
//   });
// }
// export async function findProgram(
//   schoolId: string,
//   programId: string,
// ) {
//   return prisma.program.findFirst({
//     where: {
//       id: programId,
//       schoolId,
//       isActive: true,
//     },
//   });
// }

// export async function findClass(
//   schoolId: string,
//   classId: string,
// ) {
//   return prisma.academicClass.findFirst({
//     where: {
//       id: classId,
//       schoolId,
//       isActive: true,
//       isDeleted: false,
//     },
//   });
// }
// export async function findSection(
//   schoolId: string,
//   classId: string,
//   sectionId: string,
// ) {
//   return prisma.section.findFirst({
//     where: {
//       id: sectionId,
//       classId,
//       isActive: true,
//       isDeleted: false,

//       class: {
//         schoolId,
//         isActive: true,
//         isDeleted: false,
//       },
//     },
//   });
// }

// export async function findExistingEnrollment(
//   studentId: string,
//   academicSessionId: string,
//   termId?: string | null,
// ) {
//   return prisma.enrollment.findFirst({
//     where: {
//       studentId,
//       academicSessionId,
//       termId: termId ?? null,
//     },
//   });
// }

// export async function findById(
//   schoolId: string,
//   enrollmentId: string,
// ) {
//   return prisma.enrollment.findFirst({
//     where: {
//       id: enrollmentId,
//       student: {
//         schoolId,
//       },
//     },

//     include: {
//       student: true,
//       academicSession: true,
//       term: true,
//       program: true,
//       class: true,
//       section: true,
//     },
//   });
// }

// export async function findMany(
//   schoolId: string,
//   filters: {
//     studentId?: string;
//     academicSessionId?: string;
//     termId?: string;
//     programId?: string;
//     classId?: string;
//     sectionId?: string;
//     status?: string;
//     page: number;
//     limit: number;
//   },
// ) {
//   const {
//     studentId,
//     academicSessionId,
//     termId,
//     programId,
//     classId,
//     sectionId,
//     status,
//     page,
//     limit,
//   } = filters;

//   const where = {
//     student: {
//       schoolId,
//     },

//     ...(studentId && {
//       studentId,
//     }),

//     ...(academicSessionId && {
//       academicSessionId,
//     }),

//     ...(termId && {
//       termId,
//     }),

//     ...(programId && {
//       programId,
//     }),

//     ...(classId && {
//       classId,
//     }),

//     ...(sectionId && {
//       sectionId,
//     }),

//     ...(status && {
//       status: status as
//         | "ACTIVE"
//         | "COMPLETED"
//         | "TRANSFERRED"
//         | "WITHDRAWN",
//     }),
//   };

//   const skip = (page - 1) * limit;

//   const [enrollments, total] =
//     await prisma.$transaction([
//       prisma.enrollment.findMany({
//         where,
//         skip,
//         take: limit,

//         orderBy: {
//           enrolledAt: "desc",
//         },

//         include: {
//           student: true,
//           academicSession: true,
//           term: true,
//           program: true,
//           class: true,
//           section: true,
//         },
//       }),

//       prisma.enrollment.count({
//         where,
//       }),
//     ]);

//   return {
//     enrollments,
//     total,
//     page,
//     limit,
//     totalPages: Math.ceil(total / limit),
//   };
// }

// type CreateEnrollmentRecordInput =
//   Omit<CreateEnrollmentInput, never> & {
//     academicSessionId: string;
//     termId: string;
//   };

// export async function create(
//   input: CreateEnrollmentRecordInput,
// ) {
//   return prisma.enrollment.create({
//     data: {
//       studentId: input.studentId,
//       academicSessionId: input.academicSessionId,
//       termId: input.termId,

//       programId: input.programId ?? null,

//       classId: input.classId,
//       sectionId: input.sectionId,

//       status: "ACTIVE",
//     },

//     include: {
//       student: true,
//       academicSession: true,
//       term: true,
//       program: true,
//       class: true,
//       section: true,
//     },
//   });
// }

// export async function update(
//   schoolId: string,
//   enrollmentId: string,
//   input: UpdateEnrollmentInput,
// ) {
//   const data: Prisma.EnrollmentUpdateManyMutationInput = {
//     ...(input.termId !== undefined && {
//       termId: input.termId,
//     }),

//     ...(input.programId !== undefined && {
//       programId: input.programId,
//     }),

//     ...(input.classId !== undefined && {
//       classId: input.classId,
//     }),

//     ...(input.sectionId !== undefined && {
//       sectionId: input.sectionId,
//     }),

//     ...(input.status !== undefined && {
//       status: input.status,
//     }),

//     ...(input.status &&
//       input.status !== "ACTIVE" && {
//         completedAt: new Date(),
//       }),

//     ...(input.status === "ACTIVE" && {
//       completedAt: null,
//     }),
//   };

//   const result = await prisma.enrollment.updateMany({
//     where: {
//       id: enrollmentId,
//       student: {
//         schoolId,
//       },
//     },
//     data,
//   });

//   if (result.count === 0) {
//     return null;
//   }

//   return findById(schoolId, enrollmentId);
// }
// export async function deactivate(
//   schoolId: string,
//   enrollmentId: string,
// ) {
//   const result =
//     await prisma.enrollment.updateMany({
//       where: {
//         id: enrollmentId,

//         student: {
//           schoolId,
//         },
//       },

//       data: {
//         status: "WITHDRAWN",
//         completedAt: new Date(),
//       },
//     });

//   return result.count > 0;
// }


// export async function changePlacement(
//   schoolId: string,
//   enrollmentId: string,
//   input: ChangeEnrollmentInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     // ----------------------------------------------
//     // 1. Get current enrollment within school
//     // ----------------------------------------------
//     const existing = await tx.enrollment.findFirst({
//       where: {
//         id: enrollmentId,
//         status: "ACTIVE",
//         student: {
//           schoolId,
//         },
//       },
//     });

//     if (!existing) {
//       return null;
//     }

//     // ----------------------------------------------
//     // 2. Check for another enrollment in target period
//     // ----------------------------------------------
//     const duplicate = await tx.enrollment.findFirst({
//       where: {
//         studentId: existing.studentId,
//         academicSessionId: input.academicSessionId,
//         termId: input.termId ?? null,
//         id: {
//           not: enrollmentId,
//         },
//       },
//     });

//     if (duplicate) {
//       throw new Error(
//         "Student is already enrolled for the selected academic period",
//       );
//     }

//     // ----------------------------------------------
//     // 3. Complete current enrollment
//     // ----------------------------------------------
//     await tx.enrollment.update({
//       where: {
//         id: enrollmentId,
//       },
//       data: {
//         status: "COMPLETED",
//         completedAt: new Date(),
//       },
//     });

//     // ----------------------------------------------
//     // 4. Create new active enrollment
//     // ----------------------------------------------
//     return tx.enrollment.create({
//       data: {
//         studentId: existing.studentId,
//         academicSessionId: input.academicSessionId,
//         termId: input.termId ?? null,
//         programId: input.programId ?? null,
//         classId: input.classId,
//         sectionId: input.sectionId,
//         status: "ACTIVE",
//       },
//       include: {
//         student: true,
//         academicSession: true,
//         term: true,
//         program: true,
//         class: true,
//         section: true,
//       },
//     });
//   });
// }



import { prisma } from "../../../database/prisma.js";
import { Prisma } from "../../../generated/prisma/client.js";

import type {
  ChangeEnrollmentInput,
  CreateEnrollmentInput,
  UpdateEnrollmentInput,
} from "./enrollment.schema.js";

export async function findStudent(schoolId: string, studentId: string) {
  return prisma.student.findFirst({
    where: { id: studentId, schoolId, isDeleted: false },
  });
}

export async function findAcademicSession(
  schoolId: string,
  academicSessionId: string,
) {
  return prisma.academicSession.findFirst({
    where: {
      id: academicSessionId,
      schoolId,
      isActive: true,
      isDeleted: false,
    },
  });
}

export async function findTerm(
  schoolId: string,
  academicSessionId: string,
  termId: string,
) {
  return prisma.term.findFirst({
    where: {
      id: termId,
      academicSessionId,
      isActive: true,
      isDeleted: false,
      academicSession: {
        schoolId,
        isDeleted: false,
      },
    },
  });
}

export async function findProgram(schoolId: string, programId: string) {
  return prisma.program.findFirst({
    where: {
      id: programId,
      schoolId,
      isActive: true,
      isDeleted: false,
    },
  });
}

export async function findProgramConfiguration(schoolId: string) {
  return prisma.schoolConfiguration.findFirst({
    where: {
      schoolId,
      isDeleted: false,
    },
    select: {
      programEnabled: true,
    },
  });
}

/**
 * A program is valid for placement only when the school owns it and
 * it is actively mapped to the selected class.
 */
export async function findProgramClassMapping(
  schoolId: string,
  programId: string,
  classId: string,
) {
  return prisma.programClass.findFirst({
    where: {
      schoolId,
      programId,
      classId,
      isActive: true,
      program: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
      academicClass: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
    },
    select: { id: true },
  });
}

export async function findClass(schoolId: string, classId: string) {
  return prisma.academicClass.findFirst({
    where: {
      id: classId,
      schoolId,
      isActive: true,
      isDeleted: false,
    },
  });
}

export async function findSection(
  schoolId: string,
  classId: string,
  sectionId: string,
) {
  return prisma.section.findFirst({
    where: {
      id: sectionId,
      classId,
      isActive: true,
      isDeleted: false,
      class: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
    },
  });
}

export async function findExistingEnrollment(
  studentId: string,
  academicSessionId: string,
  termId?: string | null,
) {
  return prisma.enrollment.findFirst({
    where: {
      studentId,
      academicSessionId,
      termId: termId ?? null,
    },
  });
}

export async function findById(schoolId: string, enrollmentId: string) {
  return prisma.enrollment.findFirst({
    where: {
      id: enrollmentId,
      student: { schoolId },
    },
    include: {
      student: true,
      academicSession: true,
      term: true,
      program: true,
      class: true,
      section: true,
    },
  });
}

export async function findMany(
  schoolId: string,
  filters: {
    studentId?: string;
    academicSessionId?: string;
    termId?: string;
    programId?: string;
    classId?: string;
    sectionId?: string;
    status?: string;
    page: number;
    limit: number;
  },
) {
  const {
    studentId,
    academicSessionId,
    termId,
    programId,
    classId,
    sectionId,
    status,
    page,
    limit,
  } = filters;

  const where: Prisma.EnrollmentWhereInput = {
    student: { schoolId },
    ...(studentId ? { studentId } : {}),
    ...(academicSessionId ? { academicSessionId } : {}),
    ...(termId ? { termId } : {}),
    ...(programId ? { programId } : {}),
    ...(classId ? { classId } : {}),
    ...(sectionId ? { sectionId } : {}),
    ...(status
      ? {
          status: status as
            | "ACTIVE"
            | "COMPLETED"
            | "TRANSFERRED"
            | "WITHDRAWN",
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [enrollments, total] = await prisma.$transaction([
    prisma.enrollment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { enrolledAt: "desc" },
      include: {
        student: true,
        academicSession: true,
        term: true,
        program: true,
        class: true,
        section: true,
      },
    }),
    prisma.enrollment.count({ where }),
  ]);

  return {
    enrollments,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

type CreateEnrollmentRecordInput = CreateEnrollmentInput & {
  academicSessionId: string;
  termId: string;
};

export async function create(input: CreateEnrollmentRecordInput) {
  return prisma.enrollment.create({
    data: {
      studentId: input.studentId,
      academicSessionId: input.academicSessionId,
      termId: input.termId,
      programId: input.programId ?? null,
      classId: input.classId,
      sectionId: input.sectionId,
      status: "ACTIVE",
    },
    include: {
      student: true,
      academicSession: true,
      term: true,
      program: true,
      class: true,
      section: true,
    },
  });
}

export async function update(
  schoolId: string,
  enrollmentId: string,
  input: UpdateEnrollmentInput,
) {
  const data: Prisma.EnrollmentUpdateManyMutationInput = {
    ...(input.programId !== undefined ? { programId: input.programId } : {}),
    ...(input.classId !== undefined ? { classId: input.classId } : {}),
    ...(input.sectionId !== undefined ? { sectionId: input.sectionId } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.status && input.status !== "ACTIVE"
      ? { completedAt: new Date() }
      : {}),
    ...(input.status === "ACTIVE" ? { completedAt: null } : {}),
  };

  const result = await prisma.enrollment.updateMany({
    where: {
      id: enrollmentId,
      student: { schoolId },
    },
    data,
  });

  if (result.count === 0) return null;

  return findById(schoolId, enrollmentId);
}

export async function deactivate(schoolId: string, enrollmentId: string) {
  const result = await prisma.enrollment.updateMany({
    where: {
      id: enrollmentId,
      student: { schoolId },
    },
    data: {
      status: "WITHDRAWN",
      completedAt: new Date(),
    },
  });

  return result.count > 0;
}

/**
 * Within the same academic period, edit the existing row. Across
 * periods, complete the old row and create a new row atomically.
 */
export async function changePlacement(
  schoolId: string,
  enrollmentId: string,
  input: ChangeEnrollmentInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.enrollment.findFirst({
      where: {
        id: enrollmentId,
        status: "ACTIVE",
        student: { schoolId },
      },
    });

    if (!existing) return null;

    const isSameAcademicPeriod =
      existing.academicSessionId === input.academicSessionId &&
      existing.termId === input.termId;

    if (isSameAcademicPeriod) {
      return tx.enrollment.update({
        where: { id: enrollmentId },
        data: {
          programId: input.programId ?? null,
          classId: input.classId,
          sectionId: input.sectionId,
        },
        include: {
          student: true,
          academicSession: true,
          term: true,
          program: true,
          class: true,
          section: true,
        },
      });
    }

    const duplicate = await tx.enrollment.findFirst({
      where: {
        studentId: existing.studentId,
        academicSessionId: input.academicSessionId,
        termId: input.termId,
        id: { not: enrollmentId },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new Error(
        "Student already has an enrollment for the selected academic period",
      );
    }

    await tx.enrollment.update({
      where: { id: enrollmentId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    return tx.enrollment.create({
      data: {
        studentId: existing.studentId,
        academicSessionId: input.academicSessionId,
        termId: input.termId,
        programId: input.programId ?? null,
        classId: input.classId,
        sectionId: input.sectionId,
        status: "ACTIVE",
      },
      include: {
        student: true,
        academicSession: true,
        term: true,
        program: true,
        class: true,
        section: true,
      },
    });
  });
}
