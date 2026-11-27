import { prisma } from "../../../database/prisma.js";

import type {
  CreateTermRecord,
  UpdateTermRecord,
} from "./academic-term.types.js";

/* =========================================
   FIND ACADEMIC SESSION
========================================= */

/**
 * Allows inactive historical sessions to remain accessible.
 *
 * Deleted sessions are excluded.
 */

export async function findAcademicSessionById(
  schoolId: string,
  academicSessionId: string,
) {
  return prisma.academicSession.findFirst({
    where: {
      id: academicSessionId,
      schoolId,
      isDeleted: false,
    },

    select: {
      id: true,
      schoolId: true,
      name: true,
      campusId: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      isActive: true,
      isDeleted: true,
    },
  });
}

/* =========================================
   FIND TERMS BY SESSION
========================================= */

/**
 * Returns both active and inactive terms.
 *
 * This allows administrators to inspect historical
 * terms and manage inactive terms.
 *
 * Soft-deleted terms are excluded.
 */

export async function findTermsBySession(
  schoolId: string,
  academicSessionId: string,
) {
  return prisma.term.findMany({
    where: {
      academicSessionId,
      isDeleted: false,

      academicSession: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    orderBy: {
      sequence: "asc",
    },

    select: {
      id: true,
      academicSessionId: true,
      name: true,
      startDate: true,
      endDate: true,
      sequence: true,
      isCurrent: true,
      isActive: true,
      isDeleted: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/* =========================================
   FIND TERM BY ID
========================================= */

export async function findTermById(
  schoolId: string,
  termId: string,
) {
  return prisma.term.findFirst({
    where: {
      id: termId,
      isDeleted: false,

      academicSession: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    include: {
      academicSession: {
        select: {
          id: true,
          schoolId: true,
          name: true,
          campusId: true,
          startDate: true,
          endDate: true,
          isCurrent: true,
          isActive: true,
        },
      },
    },
  });
}

/* =========================================
   FIND BY NAME
========================================= */

/**
 * Includes inactive and soft-deleted records.
 *
 * The database unique constraint reserves the name
 * even when a term is inactive or soft-deleted.
 */

export async function findByName(
  schoolId: string,
  academicSessionId: string,
  name: string,
  excludeId?: string,
) {
  return prisma.term.findFirst({
    where: {
      academicSessionId,

      name: {
        equals: name,
        mode: "insensitive",
      },

      academicSession: {
        is: {
          schoolId,
        },
      },

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),
    },
  });
}

/* =========================================
   FIND BY SEQUENCE
========================================= */

/**
 * Sequence remains reserved by inactive and
 * soft-deleted terms because of the database
 * unique constraint on session + sequence.
 */

export async function findBySequence(
  schoolId: string,
  academicSessionId: string,
  sequence: number,
  excludeId?: string,
) {
  return prisma.term.findFirst({
    where: {
      academicSessionId,
      sequence,

      academicSession: {
        is: {
          schoolId,
        },
      },

      ...(excludeId
        ? {
            id: {
              not: excludeId,
            },
          }
        : {}),
    },
  });
}

/* =========================================
   CREATE TERM
========================================= */

/**
 * Creation and current-term switching happen
 * within the same transaction.
 */

export async function createTerm(
  schoolId: string,
  data: CreateTermRecord,
) {
  return prisma.$transaction(async (tx) => {
    const session =
      await tx.academicSession.findFirst({
        where: {
          id: data.academicSessionId,
          schoolId,
          isDeleted: false,
        },

        select: {
          id: true,
          startDate: true,
          endDate: true,
        },
      });

    if (!session) {
      throw new Error(
        "Academic session not found.",
      );
    }

    /*
     * Revalidate dates inside the transaction.
     * This protects against changes to the session
     * between service validation and creation.
     */

    if (
      data.startDate &&
      data.endDate &&
      data.endDate <= data.startDate
    ) {
      throw new Error(
        "Term end date must be after start date.",
      );
    }

    if (
      data.startDate &&
      session.startDate &&
      data.startDate < session.startDate
    ) {
      throw new Error(
        "Term start date cannot be before the academic session start date.",
      );
    }

    if (
      data.endDate &&
      session.endDate &&
      data.endDate > session.endDate
    ) {
      throw new Error(
        "Term end date cannot be after the academic session end date.",
      );
    }

    /*
     * Only one term should be current within
     * an academic session.
     */

    if (data.isCurrent) {
      await tx.term.updateMany({
        where: {
          academicSessionId: data.academicSessionId,
          isCurrent: true,
          isDeleted: false,
        },

        data: {
          isCurrent: false,
        },
      });
    }

    return tx.term.create({
      data: {
        academicSessionId: data.academicSessionId,
        name: data.name.trim(),
        startDate: data.startDate,
        endDate: data.endDate,
        sequence: data.sequence,
        isCurrent: data.isCurrent,
        isActive: true,
        isDeleted: false,
      },
    });
  });
}

/* =========================================
   UPDATE TERM
========================================= */

/**
 * Updating a term and switching the current term
 * happen in one transaction.
 */

export async function updateTerm(
  schoolId: string,
  termId: string,
  data: UpdateTermRecord,
) {
  return prisma.$transaction(async (tx) => {
    const existing =
      await tx.term.findFirst({
        where: {
          id: termId,
          isDeleted: false,

          academicSession: {
            is: {
              schoolId,
              isDeleted: false,
            },
          },
        },

        select: {
          id: true,
          academicSessionId: true,
          isActive: true,
        },
      });

    if (!existing) {
      return null;
    }

    /*
     * An inactive term cannot become current.
     */

    if (
      data.isCurrent === true &&
      !existing.isActive
    ) {
      throw new Error(
        "An inactive term cannot be set as current. Reactivate it first.",
      );
    }

    /*
     * Unset other current terms before switching.
     */

    if (data.isCurrent === true) {
      await tx.term.updateMany({
        where: {
          academicSessionId: existing.academicSessionId,
          isCurrent: true,
          isDeleted: false,
          id: {
            not: termId,
          },
        },

        data: {
          isCurrent: false,
        },
      });
    }

    /*
     * Update only the record belonging to
     * the authenticated school.
     */

    const result = await tx.term.updateMany({
      where: {
        id: termId,
        isDeleted: false,

        academicSession: {
          is: {
            schoolId,
            isDeleted: false,
          },
        },
      },

      data,
    });

    if (result.count === 0) {
      return null;
    }

    return tx.term.findFirst({
      where: {
        id: termId,
        isDeleted: false,

        academicSession: {
          is: {
            schoolId,
            isDeleted: false,
          },
        },
      },

      include: {
        academicSession: {
          select: {
            id: true,
            schoolId: true,
            name: true,
            campusId: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
            isActive: true,
          },
        },
      },
    });
  });
}

/* =========================================
   DEACTIVATE TERM
========================================= */

/**
 * Deactivating a current term automatically
 * removes its current status.
 */

export async function deactivateTerm(
  schoolId: string,
  termId: string,
) {
  const result = await prisma.term.updateMany({
    where: {
      id: termId,
      isDeleted: false,
      isActive: true,

      academicSession: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
    },

    data: {
      isActive: false,
      isCurrent: false,
    },
  });

  return result.count > 0;
}