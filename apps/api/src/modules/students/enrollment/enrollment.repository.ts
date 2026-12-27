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

/**
 * Returns a source period even when it has already been made inactive.
 * Historical periods must remain readable for re-enrollment.
 */
export async function findTermForBulkReEnrollment(
  schoolId: string,
  academicSessionId: string,
  termId: string,
) {
  return prisma.term.findFirst({
    where: {
      id: termId,
      academicSessionId,
      isDeleted: false,
      academicSession: { schoolId, isDeleted: false },
    },
    select: {
      id: true,
      name: true,
      sequence: true,
      academicSessionId: true,
    },
  });
}

/**
 * Fetches the selected students' previous active placements from one
 * class and period. Placement details are copied per student so different
 * sections/programmes inside the same class remain intact.
 */
export async function findSourceEnrollmentsForBulkReEnrollment(input: {
  schoolId: string;
  academicSessionId: string;
  sourceTermId: string;
  classId: string;
  studentIds: string[];
}) {
  return prisma.enrollment.findMany({
    where: {
      studentId: { in: input.studentIds },
      academicSessionId: input.academicSessionId,
      termId: input.sourceTermId,
      classId: input.classId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      isDeleted: false,
      student: {
        schoolId: input.schoolId,
        isDeleted: false,
        status: "ACTIVE",
      },
      class: {
        schoolId: input.schoolId,
        isDeleted: false,
        isActive: true,
      },
    },
    include: {
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          lastName: true,
          status: true,
        },
      },
      class: true,
      section: true,
      program: true,
    },
  });
}

/** Loads every eligible student placement from one source class/period. */
export async function findAllSourceEnrollmentsForBulkReEnrollment(input: {
  schoolId: string;
  academicSessionId: string;
  sourceTermId: string;
  classId: string;
}) {
  return prisma.enrollment.findMany({
    where: {
      academicSessionId: input.academicSessionId,
      termId: input.sourceTermId,
      classId: input.classId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      isDeleted: false,
      student: {
        schoolId: input.schoolId,
        isDeleted: false,
        status: "ACTIVE",
      },
      class: {
        schoolId: input.schoolId,
        isDeleted: false,
        isActive: true,
      },
    },
    include: {
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          lastName: true,
          status: true,
        },
      },
      class: true,
      section: true,
      program: true,
    },
    orderBy: [{ student: { lastName: "asc" } }, { student: { firstName: "asc" } }],
  });
}

/**
 * Creates new enrollment rows for the destination period without modifying
 * historical rows. Any student already having a destination-period row is
 * skipped, regardless of that row's status.
 */
export async function createBulkEnrollmentsForPeriod(input: {
  academicSessionId: string;
  termId: string;
  placements: Array<{
    studentId: string;
    classId: string;
    sectionId: string | null;
    programId: string | null;
  }>;
}) {
  return prisma.$transaction(async (tx) => {
    const studentIds = input.placements.map((item) => item.studentId);

    const existing = await tx.enrollment.findMany({
      where: {
        studentId: { in: studentIds },
        academicSessionId: input.academicSessionId,
        termId: input.termId,
      },
      select: { studentId: true },
    });

    const alreadyEnrolled = new Set(existing.map((row) => row.studentId));
    const newPlacements = input.placements.filter(
      (item) => !alreadyEnrolled.has(item.studentId),
    );

    let createdCount = 0;
    for (let offset = 0; offset < newPlacements.length; offset += 500) {
      const batch = newPlacements.slice(offset, offset + 500);
      const created = await tx.enrollment.createMany({
        data: batch.map((item) => ({
          studentId: item.studentId,
          academicSessionId: input.academicSessionId,
          termId: input.termId,
          classId: item.classId,
          sectionId: item.sectionId,
          programId: item.programId,
          status: "ACTIVE",
        })),
        skipDuplicates: true,
      });
      createdCount += created.count;
    }

    const enrollments = await tx.enrollment.findMany({
      where: {
        studentId: { in: studentIds },
        academicSessionId: input.academicSessionId,
        termId: input.termId,
        isDeleted: false,
      },
      include: {
        student: true,
        academicSession: true,
        term: true,
        program: true,
        class: true,
        section: true,
      },
      orderBy: { enrolledAt: "desc" },
    });

    const skippedStudentIds = [...alreadyEnrolled];

    return {
      createdCount,
      skippedCount: studentIds.length - createdCount,
      skippedStudentIds,
      enrollments,
    };
  }, { isolationLevel: "Serializable" });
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
    includeCompleted?: boolean;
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
    includeCompleted,
    page,
    limit,
  } = filters;

  const where: Prisma.EnrollmentWhereInput = {
    student: {
      schoolId,
      isDeleted: false,
      ...(includeCompleted ? { status: "ACTIVE" } : {}),
    },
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
      : includeCompleted
        ? { status: { in: ["ACTIVE", "COMPLETED"] } }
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
      sectionId: input.sectionId ?? null,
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
          sectionId: input.sectionId ?? null,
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
        sectionId: input.sectionId ?? null,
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
export async function findSectionConfiguration(
  schoolId: string,
) {
  return prisma.schoolConfiguration.findFirst({
    where: {
      schoolId,
      isDeleted: false,
    },
    select: {
      sectionEnabled: true,
    },
  });
}
