
import { prisma } from "../../database/prisma.js";

import type {
  ClassSubjectListQuery,
  CreateClassSubjectInput,
  UpdateClassSubjectInput,
} from "./class-subject.schema.js";

/** Narrow, consistent response shape for class-subject operations. */
const classSubjectSelect = {
  id: true,
  schoolId: true,
  classId: true,
  subjectId: true,
  programId: true,
  isDeleted: true,
  // Legacy read only. New teacher assignments are stored separately.
  teacherId: true,
  isCompulsory: true,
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
  program: {
    select: {
      id: true,
      name: true,
      code: true,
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
  // Legacy relation retained for backward-compatible reads only.
  teacher: {
    select: {
      id: true,
      staffNumber: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      staffType: true,
      status: true,
    },
  },
  _count: {
    select: {
      assessments: { where: { isDeleted: false } },
      examSubjects: { where: { isDeleted: false } },
      subjectResults: { where: { isDeleted: false } },
      timetableEntries: { where: { isDeleted: false } },
    },
  },
} as const;
async function attachCurrentTeacherAssignments<
  T extends { id: string },
>(
  items: T[],
  schoolId: string,
  academicSessionId?: string,
) {
  if (!academicSessionId || items.length === 0) {
    return items.map((item) => ({
      ...item,
      currentTeacherAssignments: [],
    }));
  }

  const now = new Date();

  const assignments = await prisma.staffSubjectAssignment.findMany({
    where: {
      schoolId,

      classSubjectId: {
        in: items.map((item) => item.id),
      },

      academicSessionId,

      isActive: true,

      // Only assignments currently within their validity period.
      validFrom: {
        lte: now,
      },

      OR: [
        { validUntil: null },
        {
          validUntil: {
            gte: now,
          },
        },
      ],
    },

    select: {
      id: true,
      classSubjectId: true,
      staffId: true,
      validFrom: true,
      validUntil: true,

      staff: {
        select: {
          id: true,
          staffNumber: true,
          firstName: true,
          middleName: true,
          lastName: true,
          email: true,
          status: true,
        },
      },

      academicSession: {
        select: {
          id: true,
          name: true,
        },
      },
    },

    orderBy: [
      { validFrom: "desc" },
      { createdAt: "desc" },
    ],
  });

  const assignmentMap = new Map<
    string,
    Array<Omit<(typeof assignments)[number], "classSubjectId">>
  >();

  for (const assignment of assignments) {
    const {
      classSubjectId,
      ...assignmentDetails
    } = assignment;

    const existing =
      assignmentMap.get(classSubjectId) ?? [];

    existing.push(assignmentDetails);

    assignmentMap.set(classSubjectId, existing);
  }

  return items.map((item) => ({
    ...item,

    currentTeacherAssignments:
      assignmentMap.get(item.id) ?? [],
  }));
}

export async function findMany(
  schoolId: string,
  query: ClassSubjectListQuery,
  academicSessionId?: string,
) {
  const {
    classId,
    subjectId,
    programId,
    departmentScope,
    teacherId,
    isActive,
    isCompulsory,
    search,
    page,
    limit,
  } = query;

  const where = {
    isDeleted: false,
    class: {
      schoolId,
      isDeleted: false,
      ...(classId ? { id: classId } : {}),
    },
    ...(subjectId ? { subjectId } : {}),
    ...(programId ? { programId } : {}),
    ...(departmentScope === "ALL" ? { programId: null } : {}),
    ...(departmentScope === "SPECIFIC" ? { programId: { not: null } } : {}),
    // Kept only for legacy records. Do not use this as the current assignment source.
    ...(teacherId ? { teacherId } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(isCompulsory !== undefined ? { isCompulsory } : {}),
    ...(search
      ? {
          OR: [
            { subject: { name: { contains: search, mode: "insensitive" as const } } },
            { subject: { code: { contains: search, mode: "insensitive" as const } } },
            { class: { name: { contains: search, mode: "insensitive" as const } } },
            { class: { code: { contains: search, mode: "insensitive" as const } } },
            { program: { is: { name: { contains: search, mode: "insensitive" as const } } } },
            { program: { is: { code: { contains: search, mode: "insensitive" as const } } } },
            { teacher: { firstName: { contains: search, mode: "insensitive" as const } } },
            { teacher: { lastName: { contains: search, mode: "insensitive" as const } } },
            { teacher: { staffNumber: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;
  const [items, total] = await prisma.$transaction([
    prisma.classSubject.findMany({
      where,
      select: classSubjectSelect,
      orderBy: [
        { class: { level: { sequence: "asc" } } },
        { class: { sequence: "asc" } },
        { class: { name: "asc" } },
        { subject: { name: "asc" } },
        { program: { name: "asc" } },
      ],
      skip,
      take: limit,
    }),
    prisma.classSubject.count({ where }),
  ]);

 const itemsWithTeachers =
  await attachCurrentTeacherAssignments(
    items,
    schoolId,
    academicSessionId,
  );

return {
  items: itemsWithTeachers,

  pagination: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  },
};
}

export async function findById(schoolId: string, id: string) {
  return prisma.classSubject.findFirst({
    where: {
      id,
      isDeleted: false,
      class: { schoolId, isDeleted: false },
    },
    select: classSubjectSelect,
  });
}

export async function findClass(schoolId: string, classId: string) {
  return prisma.academicClass.findFirst({
    where: { id: classId, schoolId, isDeleted: false },
    select: {
      id: true,
      schoolId: true,
      levelId: true,
      name: true,
      code: true,
      isActive: true,
    },
  });
}

export async function findSubject(schoolId: string, subjectId: string) {
  return prisma.subject.findFirst({
    where: { id: subjectId, schoolId, isDeleted: false },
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

export async function findProgramConfiguration(schoolId: string) {
  return prisma.schoolConfiguration.findUnique({
    where: { schoolId },
    select: { programEnabled: true, programLabel: true },
  });
}

/** Verify the program is active and mapped to this exact school-owned class. */
export async function findProgramForClass(
  schoolId: string,
  classId: string,
  programId: string,
) {
  return prisma.programClass.findFirst({
    where: {
      schoolId,
      classId,
      programId,
      isActive: true,
      program: {
        is: {
          schoolId,
          isDeleted: false,
          isActive: true,
        },
      },
      academicClass: {
        is: {
          schoolId,
          isDeleted: false,
          isActive: true,
        },
      },
    },
    select: {
      id: true,
      program: {
        select: { id: true, name: true, code: true },
      },
    },
  });
}

/**
 * Create under a row lock on the owning class. This serializes allocation
 * creation for the same class and prevents two concurrent requests from
 * creating a general allocation and a department-specific allocation for the
 * same subject at the same time.
 */
export async function create(schoolId: string, input: CreateClassSubjectInput) {
  return prisma.$transaction(async (tx) => {
    const lockedClass = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT "id"
      FROM "AcademicClass"
      WHERE "id" = ${input.classId}
        AND "schoolId" = ${schoolId}
        AND "isDeleted" = false
        AND "isActive" = true
      FOR UPDATE
    `;

    if (lockedClass.length === 0) {
      throw new Error("Class not found, inactive, or does not belong to this school.");
    }

    const existingRows = await tx.classSubject.findMany({
      where: {
        classId: input.classId,
        subjectId: input.subjectId,
        class: { schoolId, isDeleted: false },
      },
      select: {
        id: true,
        programId: true,
        isActive: true,
        isDeleted: true,
      },
    });

    const requestedProgramId = input.programId ?? null;
    const exact = existingRows.find((row) => row.programId === requestedProgramId);

    if (exact) {
      if (exact.isDeleted) {
        throw new Error(
          "This class-subject-department allocation already exists in the archive. Restore it through the archive workflow instead of creating another one.",
        );
      }
      if (!exact.isActive) {
        throw new Error(
          "This subject is already allocated to this class and department but is inactive. Reactivate the existing allocation instead.",
        );
      }
      throw new Error("This subject is already allocated to this class and department.");
    }

    const conflictingScope = requestedProgramId === null
      ? existingRows.some((row) => row.programId !== null)
      : existingRows.some((row) => row.programId === null);

    if (conflictingScope) {
      throw new Error(
        requestedProgramId === null
          ? "This subject already has department-specific allocations. Allocate it to each required department, or remove those allocations before selecting All Departments."
          : "This subject is already allocated to All Departments. A department-specific allocation cannot be added alongside it.",
      );
    }

    return tx.classSubject.create({
      data: {
        school: { connect: { id: schoolId } },
        class: {
          connect: {
            id_schoolId: { id: input.classId, schoolId },
          },
        },
        subject: {
          connect: {
            id_schoolId: { id: input.subjectId, schoolId },
          },
        },
        ...(requestedProgramId
          ? {
              program: {
                connect: {
                  id_schoolId: { id: requestedProgramId, schoolId },
                },
              },
            }
          : {}),
        isCompulsory: input.isCompulsory ?? true,
        isActive: input.isActive ?? true,
      },
      select: classSubjectSelect,
    });
  }, { maxWait: 10_000, timeout: 15_000 });
}

export async function update(
  schoolId: string,
  id: string,
  input: UpdateClassSubjectInput,
) {
  const result = await prisma.classSubject.updateMany({
    where: {
      id,
      isDeleted: false,
      class: { schoolId, isDeleted: false },
    },
    data: {
      ...(input.isCompulsory !== undefined ? { isCompulsory: input.isCompulsory } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });

  if (result.count === 0) return null;
  return findById(schoolId, id);
}

export async function deactivate(schoolId: string, id: string) {
  const result = await prisma.classSubject.updateMany({
    where: { id, isDeleted: false, class: { schoolId, isDeleted: false } },
    data: { isActive: false },
  });
  if (result.count === 0) return null;
  return findById(schoolId, id);
}

export async function reactivate(schoolId: string, id: string) {
  const result = await prisma.classSubject.updateMany({
    where: { id, isDeleted: false, class: { schoolId, isDeleted: false } },
    data: { isActive: true },
  });
  if (result.count === 0) return null;
  return findById(schoolId, id);
}







