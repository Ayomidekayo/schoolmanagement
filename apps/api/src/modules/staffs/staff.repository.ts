import { prisma } from "../../database/prisma.js";

import type {
  CreateStaffInput,
  StaffListQuery,
  StaffLookupQuery,
  UpdateStaffInput,
} from "./staff.schema.js";

/**
 * Fields returned by the ordinary staff list and create/update operations.
 * Assignment history is intentionally loaded only by findStaffById().
 */
const staffSelect = {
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
} as const;

/**
 * Search active, non-deleted staff profiles that are eligible for invitation.
 * A linked SchoolOS account or missing email makes a profile ineligible.
 */
/**
 * Replace only the existing findStaffForLookup() function in staff.repository.ts.
 * The selected SchoolRole is assigned to the invited person's account later;
 * this lookup selects existing Staff records by their real StaffType.
 */
export async function findStaffForLookup(
  schoolId: string,
  query: StaffLookupQuery,
) {
  const search = query.search?.trim();
  const { staffType, limit } = query;

  return prisma.staff.findMany({
    where: {
      schoolId,
      isDeleted: false,
      status: "ACTIVE",
      userId: null,
      email: { not: null },
      ...(staffType ? { staffType } : {}),
      invitations: {
        none: {
          status: "PENDING",
          isDeleted: false,
          expiresAt: { gt: new Date() },
        },
      },
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" as const } },
              { lastName: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
              { staffNumber: { contains: search, mode: "insensitive" as const } },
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
      staffType: true,
      status: true,
    },
    orderBy: [
      { firstName: "asc" },
      { lastName: "asc" },
      { id: "asc" },
    ],
    take: limit,
  });
}


/** Create a staff profile owned by the supplied school. */
export async function createStaff(
  schoolId: string,
  data: CreateStaffInput,
) {
  return prisma.staff.create({
    data: {
      schoolId,
      staffNumber: data.staffNumber.trim(),
      firstName: data.firstName.trim(),
      middleName: data.middleName?.trim() || null,
      lastName: data.lastName.trim(),
      email: data.email?.trim().toLowerCase() || null,
      phone: data.phone?.trim() || null,
      staffType: data.staffType,
      status: data.status,
      employmentDate: data.employmentDate ?? null,
    },
    select: staffSelect,
  });
}

/** List school staff with optional search/type/status filters and pagination. */
export async function findStaff(
  schoolId: string,
  query: StaffListQuery,
) {
  const { staffType, status, page, limit } = query;
  const search = query.search?.trim();

  const where = {
    schoolId,
    isDeleted: false,
    ...(staffType ? { staffType } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: "insensitive" as const } },
            { lastName: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
            { staffNumber: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [items, total] = await prisma.$transaction([
    prisma.staff.findMany({
      where,
      select: staffSelect,
      orderBy: [
        { firstName: "asc" },
        { lastName: "asc" },
        { id: "asc" },
      ],
      skip,
      take: limit,
    }),
    prisma.staff.count({ where }),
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

/**
 * Retrieve a staff profile and its complete assignment history.
 * The assignment tables are authoritative; the legacy ClassSubject.teacherId
 * relation is deliberately not used as the source of current teacher data.
 */
export async function findStaffById(
  schoolId: string,
  id: string,
) {
  return prisma.staff.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    select: {
      ...staffSelect,
      classAssignments: {
        orderBy: [
          { validFrom: "desc" },
          { createdAt: "desc" },
        ],
        select: {
          id: true,
          isClassTeacher: true,
          isActive: true,
          validFrom: true,
          validUntil: true,
          createdAt: true,
          academicSession: {
            select: {
              id: true,
              name: true,
              startDate: true,
              endDate: true,
            },
          },
          academicClass: {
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
        },
      },
      subjectAssignments: {
        orderBy: [
          { validFrom: "desc" },
          { createdAt: "desc" },
        ],
        select: {
          id: true,
          isActive: true,
          validFrom: true,
          validUntil: true,
          createdAt: true,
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
              isCompulsory: true,
              isActive: true,
              class: {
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
                },
              },
            },
          },
        },
      },
    },
  });
}

/** Update a non-deleted staff profile without allowing tenant reassignment. */
export async function updateStaff(
  schoolId: string,
  id: string,
  data: UpdateStaffInput,
) {
  const result = await prisma.staff.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    data: {
      ...(data.staffNumber !== undefined
        ? { staffNumber: data.staffNumber.trim() }
        : {}),
      ...(data.firstName !== undefined
        ? { firstName: data.firstName.trim() }
        : {}),
      ...(data.middleName !== undefined
        ? { middleName: data.middleName?.trim() || null }
        : {}),
      ...(data.lastName !== undefined
        ? { lastName: data.lastName.trim() }
        : {}),
      ...(data.email !== undefined
        ? { email: data.email?.trim().toLowerCase() || null }
        : {}),
      ...(data.phone !== undefined
        ? { phone: data.phone?.trim() || null }
        : {}),
      ...(data.staffType !== undefined ? { staffType: data.staffType } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.employmentDate !== undefined
        ? { employmentDate: data.employmentDate }
        : {}),
    },
  });

  if (result.count === 0) return null;
  return findStaffById(schoolId, id);
}

/** Soft-delete a staff profile and return its final basic representation. */
export async function softDeleteStaff(
  schoolId: string,
  id: string,
) {
  return prisma.$transaction(async (tx) => {
    const result = await tx.staff.updateMany({
      where: {
        id,
        schoolId,
        isDeleted: false,
      },
      data: {
        isDeleted: true,
      },
    });

    if (result.count === 0) return null;

    // Preserve assignment rows as history, but terminate active assignments
    // so a deleted staff profile cannot retain current class/subject scope.
    const endedAt = new Date();

    await Promise.all([
      tx.staffClassAssignment.updateMany({
        where: {
          schoolId,
          staffId: id,
          isActive: true,
        },
        data: {
          isActive: false,
          validUntil: endedAt,
        },
      }),
      tx.staffSubjectAssignment.updateMany({
        where: {
          schoolId,
          staffId: id,
          isActive: true,
        },
        data: {
          isActive: false,
          validUntil: endedAt,
        },
      }),
    ]);

    return tx.staff.findFirst({
      where: {
        id,
        schoolId,
        isDeleted: true,
      },
      select: staffSelect,
    });
  });
}
