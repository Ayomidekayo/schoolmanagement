import { prisma } from "../../database/prisma.js";

import type {
  CreateParentInput,
  UpdateParentInput,
  LinkParentToStudentInput,
  ParentLookupQuery,
} from "./parent.schema.js";

/**
 * Shared relation payload used by parent details and parent listings.
 * Only non-deleted relationships, students and enrollments are returned.
 */
const parentStudentInclude = {
  students: {
    where: {
      isDeleted: false,
      student: {
        is: {
          isDeleted: false,
        },
      },
    },
    include: {
      student: {
        include: {
          enrollments: {
            where: {
              status: "ACTIVE",
              isDeleted: false,
            },
            include: {
              academicSession: true,
              term: true,
              class: true,
              section: true,
            },
            orderBy: {
              enrolledAt: "desc" as const,
            },
          },
        },
      },
    },
  },
} as const;

/** Find a parent in the requested school. Inactive parents remain viewable. */
export async function findById(schoolId: string, parentId: string) {
  return prisma.parent.findFirst({
    where: {
      id: parentId,
      schoolId,
      isDeleted: false,
    },
    include: parentStudentInclude,
  });
}

/**
 * List school parents. Deleted parents are always excluded; inactive parents
 * are included only when explicitly requested.
 */
export async function findMany(
  schoolId: string,
  includeInactive = false,
) {
  return prisma.parent.findMany({
    where: {
      schoolId,
      isDeleted: false,
      ...(includeInactive ? {} : { isActive: true }),
    },
    orderBy: {
      createdAt: "desc",
    },
    include: parentStudentInclude,
  });
}

/** Create a parent profile for the authenticated school. */
export async function create(
  schoolId: string,
  input: CreateParentInput,
) {
  return prisma.parent.create({
    data: {
      schoolId,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email?.trim().toLowerCase() || null,
      phone: input.phone.trim(),
      address: input.address?.trim() || null,
      occupation: input.occupation?.trim() || null,
    },
  });
}

/** Update a non-deleted parent without allowing a schoolId change. */
export async function update(
  schoolId: string,
  parentId: string,
  input: UpdateParentInput,
) {
  const result = await prisma.parent.updateMany({
    where: {
      id: parentId,
      schoolId,
      isDeleted: false,
    },
    data: {
      ...(input.firstName !== undefined
        ? { firstName: input.firstName.trim() }
        : {}),
      ...(input.lastName !== undefined
        ? { lastName: input.lastName.trim() }
        : {}),
      ...(input.email !== undefined
        ? { email: input.email.trim().toLowerCase() || null }
        : {}),
      ...(input.phone !== undefined
        ? { phone: input.phone.trim() }
        : {}),
      ...(input.address !== undefined
        ? { address: input.address?.trim() || null }
        : {}),
      ...(input.occupation !== undefined
        ? { occupation: input.occupation?.trim() || null }
        : {}),
    },
  });

  if (result.count === 0) return null;
  return findById(schoolId, parentId);
}

/** Activate/deactivate a parent, scoped to the school and soft-delete state. */
export async function setActiveStatus(
  schoolId: string,
  parentId: string,
  isActive: boolean,
) {
  const result = await prisma.parent.updateMany({
    where: {
      id: parentId,
      schoolId,
      isDeleted: false,
    },
    data: { isActive },
  });

  return result.count > 0;
}

/** Read only the parent status needed by link and activation workflows. */
export async function findParentStatus(schoolId: string, parentId: string) {
  return prisma.parent.findFirst({
    where: {
      id: parentId,
      schoolId,
      isDeleted: false,
    },
    select: {
      id: true,
      isActive: true,
    },
  });
}

/** Find a non-deleted student profile belonging to this school. */
export async function findStudent(schoolId: string, studentId: string) {
  return prisma.student.findFirst({
    where: {
      id: studentId,
      schoolId,
      isDeleted: false,
    },
  });
}

/**
 * Find a parent/student link by tenant. Deleted links are deliberately
 * included so the service can distinguish a deleted link from a new one.
 */
export async function findRelationship(
  schoolId: string,
  parentId: string,
  studentId: string,
) {
  return prisma.studentParent.findFirst({
    where: {
      schoolId,
      parentId,
      studentId,
    },
  });
}

/** Clear another active primary-parent link for this student in this school. */
export async function clearPrimaryParent(
  schoolId: string,
  studentId: string,
  exceptParentId?: string,
) {
  return prisma.studentParent.updateMany({
    where: {
      schoolId,
      studentId,
      isPrimary: true,
      isDeleted: false,
      ...(exceptParentId
        ? { parentId: { not: exceptParentId } }
        : {}),
    },
    data: {
      isPrimary: false,
    },
  });
}

/**
 * Create or restore a parent/student relationship.
 *
 * The primary-parent reset and link write happen in one transaction. A
 * previously soft-deleted link is restored rather than attempting a second
 * insert against the (studentId, parentId) unique constraint.
 */
export async function createRelationship(
  schoolId: string,
  parentId: string,
  input: LinkParentToStudentInput,
) {
  return prisma.$transaction(async (tx) => {
    const [parent, student] = await Promise.all([
      tx.parent.findFirst({
        where: {
          id: parentId,
          schoolId,
          isActive: true,
          isDeleted: false,
        },
        select: { id: true },
      }),
      tx.student.findFirst({
        where: {
          id: input.studentId,
          schoolId,
          isDeleted: false,
          status: "ACTIVE",
        },
        select: { id: true },
      }),
    ]);

    if (!parent) {
      throw new Error("Active parent not found in this school");
    }

    if (!student) {
      throw new Error("Student not found in this school");
    }

    if (input.isPrimary) {
      await tx.studentParent.updateMany({
        where: {
          schoolId,
          studentId: input.studentId,
          isPrimary: true,
          isDeleted: false,
          parentId: { not: parentId },
        },
        data: { isPrimary: false },
      });
    }

    const existing = await tx.studentParent.findFirst({
      where: {
        schoolId,
        parentId,
        studentId: input.studentId,
      },
      select: {
        id: true,
        isDeleted: true,
      },
    });

    if (existing && !existing.isDeleted) {
      throw new Error("This parent is already linked to this student");
    }

    const relationData = {
      schoolId,
      relationship: input.relationship,
      isPrimary: input.isPrimary,
      isEmergency: input.isEmergency,
      canPickup: input.canPickup,
      receivesAlerts: input.receivesAlerts,
      isDeleted: false,
    };

    if (existing) {
      return tx.studentParent.update({
        where: {
          studentId_parentId: {
            studentId: input.studentId,
            parentId,
          },
        },
        data: relationData,
        include: {
          parent: true,
          student: true,
        },
      });
    }

    return tx.studentParent.create({
      data: {
        ...relationData,
        parentId,
        studentId: input.studentId,
      },
      include: {
        parent: true,
        student: true,
      },
    });
  });
}

/** Find an active relationship using tenant-scoped parent and student IDs. */
export async function findRelationshipForSchool(
  schoolId: string,
  parentId: string,
  studentId: string,
) {
  return prisma.studentParent.findFirst({
    where: {
      schoolId,
      parentId,
      studentId,
      isDeleted: false,
      parent: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
      student: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },
  });
}

/**
 * Soft-delete a relationship rather than physically deleting its history.
 * A deleted relationship can later be restored by createRelationship.
 */
export async function deleteRelationship(
  schoolId: string,
  relationshipId: string,
) {
  const existing = await prisma.studentParent.findFirst({
    where: {
      id: relationshipId,
      schoolId,
      isDeleted: false,
    },
    select: {
      studentId: true,
      parentId: true,
    },
  });

  if (!existing) return null;

  return prisma.studentParent.update({
    where: {
      studentId_parentId: {
        studentId: existing.studentId,
        parentId: existing.parentId,
      },
    },
    data: {
      isDeleted: true,
      isPrimary: false,
    },
  });
}

/** Search parents eligible for an invitation. */
export async function findParentsForLookup(
  schoolId: string,
  query: ParentLookupQuery,
) {
  const search = query.search?.trim();
  const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);

  return prisma.parent.findMany({
    where: {
      schoolId,
      isActive: true,
      isDeleted: false,
      userId: null,
      email: { not: null },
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
            ],
          }
        : {}),
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      isActive: true,
    },
    orderBy: [
      { firstName: "asc" },
      { lastName: "asc" },
      { id: "asc" },
    ],
    take: limit,
  });
}






/*
 * Add these functions to parent.repository.ts.
 * They intentionally return a bounded result set; do not use findMany() here.
 */

import type {
  CreateAndLinkParentInput,
  StudentParentSearchQuery,
} from "./parent.schema.js";

export async function findParentsForStudent(
  schoolId: string,
  studentId: string,
) {
  return prisma.studentParent.findMany({
    where: {
      schoolId,
      studentId,
      isDeleted: false,
      student: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
      parent: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },
    include: {
      parent: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true,
        },
      },
    },
    orderBy: [
      { isPrimary: "desc" },
      { createdAt: "asc" },
    ],
  });
}

export async function searchParentsForStudent(
  schoolId: string,
  studentId: string,
  query: StudentParentSearchQuery,
) {
  const search = query.search.trim();
  const limit = Math.min(query.limit, 20);

  return prisma.parent.findMany({
    where: {
      schoolId,
      isActive: true,
      isDeleted: false,
      // Do not return a parent who already has an active relationship
      // with this student. A soft-deleted relationship may be restored.
      students: {
        none: {
          studentId,
          isDeleted: false,
        },
      },
      OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      isActive: true,
    },
    orderBy: [
      { firstName: "asc" },
      { lastName: "asc" },
      { id: "asc" },
    ],
    take: limit,
  });
}

/**
 * Create the parent profile and its student relationship atomically.
 * If relationship creation fails, the parent insert is rolled back too.
 */
export async function createAndLinkParentToStudent(
  schoolId: string,
  studentId: string,
  input: CreateAndLinkParentInput,
) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findFirst({
      where: {
        id: studentId,
        schoolId,
        isDeleted: false,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    if (!student) {
      throw new Error("An active student in this school was not found");
    }

    const parent = await tx.parent.create({
      data: {
        schoolId,
        firstName: input.parent.firstName.trim(),
        lastName: input.parent.lastName.trim(),
        phone: input.parent.phone.trim(),
        email: input.parent.email?.trim().toLowerCase() || null,
        address: input.parent.address?.trim() || null,
        occupation: input.parent.occupation?.trim() || null,
      },
      select: {
        id: true,
      },
    });

    if (input.relationship.isPrimary) {
      await tx.studentParent.updateMany({
        where: {
          schoolId,
          studentId,
          isPrimary: true,
          isDeleted: false,
        },
        data: { isPrimary: false },
      });
    }

    return tx.studentParent.create({
      data: {
        schoolId,
        studentId,
        parentId: parent.id,
        ...input.relationship,
      },
      include: {
        parent: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            isActive: true,
          },
        },
      },
    });
  });
}
