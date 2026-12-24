// import { prisma } from "../../../database/prisma.js";
// import type {
//   AcademicSessionListQuery,
//   CreateAcademicSessionInput,
//   CreateTermInput,
//   UpdateAcademicSessionInput,
//   UpdateTermInput,
// } from "./academic-session.schema.js";

// /**
//  * ============================================================
//  * SELECTS
//  * ============================================================
//  */

// const academicTermSelect = {
//   id: true,
//   academicSessionId: true,
//   name: true,
//   startDate: true,
//   endDate: true,
//   sequence: true,
//   isCurrent: true,
//   isActive: true,
//   createdAt: true,
//   updatedAt: true,
// } as const;

// const academicSessionSelect = {
//   id: true,
//   schoolId: true,
//   campusId: true,
//   name: true,
//   startDate: true,
//   endDate: true,
//   isCurrent: true,
//   isActive: true,
//   createdAt: true,
//   updatedAt: true,
//   campus: {
//     select: {
//       id: true,
//       name: true,
//       code: true,
//     },
//   },
//   _count: {
//     select: {
//       terms: {
//         where: {
//           isDeleted: false,
//         },
//       },
//     },
//   },
// } as const;

// type TransactionClient = Omit<
//   typeof prisma,
//   "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
// >;

// /**
//  * ============================================================
//  * SHARED VALIDATION HELPERS
//  * ============================================================
//  */

// function toDate(value: string | null | undefined): Date | null {
//   return value ? new Date(value) : null;
// }

// function assertValidDateRange(
//   startDate: Date | null,
//   endDate: Date | null,
//   label: string,
// ): void {
//   if (
//     startDate &&
//     endDate &&
//     startDate.getTime() > endDate.getTime()
//   ) {
//     throw new Error(`${label} start date cannot be later than its end date`);
//   }
// }

// function assertTermWithinSession(
//   session: {
//     startDate: Date | null;
//     endDate: Date | null;
//   },
//   termStartDate: Date | null,
//   termEndDate: Date | null,
// ): void {
//   assertValidDateRange(termStartDate, termEndDate, "Term");

//   if (
//     session.startDate &&
//     termStartDate &&
//     termStartDate.getTime() < session.startDate.getTime()
//   ) {
//     throw new Error("Term start date cannot be earlier than the academic session start date");
//   }

//   if (
//     session.endDate &&
//     termEndDate &&
//     termEndDate.getTime() > session.endDate.getTime()
//   ) {
//     throw new Error("Term end date cannot be later than the academic session end date");
//   }
// }

// async function assertCampusBelongsToSchool(
//   tx: TransactionClient,
//   schoolId: string,
//   campusId: string | null,
// ): Promise<void> {
//   if (!campusId) return;

//   const campus = await tx.campus.findFirst({
//     where: {
//       id: campusId,
//       schoolId,
//       isDeleted: false,
//     },
//     select: { id: true },
//   });

//   if (!campus) {
//     throw new Error("Campus not found in this school");
//   }
// }

// /**
//  * A current session is unique within its scope:
//  * - one school-wide current session where campusId is null;
//  * - one current session per campus where campusId is not null.
//  *
//  * The matching partial unique indexes in PostgreSQL are the final protection
//  * against concurrent requests.
//  */
// function currentSessionScopeWhere(
//   schoolId: string,
//   campusId: string | null,
//   excludeId?: string,
// ) {
//   return {
//     schoolId,
//     campusId,
//     isCurrent: true,
//     isDeleted: false,
//     ...(excludeId ? { id: { not: excludeId } } : {}),
//   };
// }

// /**
//  * ============================================================
//  * CREATE SESSION
//  * ============================================================
//  */

// export async function createAcademicSession(
//   schoolId: string,
//   data: CreateAcademicSessionInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const campusId = data.campusId ?? null;
//     const isCurrent = data.isCurrent ?? false;
//     const isActive = data.isActive ?? true;
//     const startDate = toDate(data.startDate);
//     const endDate = toDate(data.endDate);

//     assertValidDateRange(startDate, endDate, "Academic session");
//     await assertCampusBelongsToSchool(tx, schoolId, campusId);

//     if (isCurrent && !isActive) {
//       throw new Error("An inactive academic session cannot be set as current");
//     }

//     if (isCurrent) {
//       await tx.academicSession.updateMany({
//         where: currentSessionScopeWhere(schoolId, campusId),
//         data: { isCurrent: false },
//       });
//     }

//     return tx.academicSession.create({
//       data: {
//         schoolId,
//         name: data.name.trim(),
//         campusId,
//         startDate,
//         endDate,
//         isCurrent,
//         isActive,
//       },
//       select: academicSessionSelect,
//     });
//   });
// }

// /**
//  * ============================================================
//  * LIST SESSIONS
//  * ============================================================
//  */

// export async function findAcademicSessions(
//   schoolId: string,
//   query: AcademicSessionListQuery,
// ) {
//   const {
//     search,
//     campusId,
//     isCurrent,
//     isActive,
//     page,
//     limit,
//   } = query;

//   const where = {
//     schoolId,
//     isDeleted: false,
//     ...(campusId !== undefined ? { campusId } : {}),
//     ...(isCurrent !== undefined ? { isCurrent } : {}),
//     ...(isActive !== undefined ? { isActive } : {}),
//     ...(search
//       ? {
//           name: {
//             contains: search.trim(),
//             mode: "insensitive" as const,
//           },
//         }
//       : {}),
//   };

//   const skip = (page - 1) * limit;

//   const [items, total] = await prisma.$transaction([
//     prisma.academicSession.findMany({
//       where,
//       select: academicSessionSelect,
//       orderBy: [
//         { isCurrent: "desc" },
//         { startDate: "desc" },
//         { name: "asc" },
//       ],
//       skip,
//       take: limit,
//     }),
//     prisma.academicSession.count({ where }),
//   ]);

//   return {
//     items,
//     pagination: {
//       page,
//       limit,
//       total,
//       totalPages: Math.ceil(total / limit),
//     },
//   };
// }

// /**
//  * ============================================================
//  * GET SESSION
//  * ============================================================
//  */

// export async function findAcademicSessionById(
//   schoolId: string,
//   id: string,
// ) {
//   return prisma.academicSession.findFirst({
//     where: {
//       id,
//       schoolId,
//       isDeleted: false,
//     },
//     select: {
//       ...academicSessionSelect,
//       terms: {
//         where: { isDeleted: false },
//         orderBy: { sequence: "asc" },
//         select: academicTermSelect,
//       },
//     },
//   });
// }

// /**
//  * ============================================================
//  * UPDATE SESSION
//  * ============================================================
//  */

// export async function updateAcademicSession(
//   schoolId: string,
//   id: string,
//   data: UpdateAcademicSessionInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const existing = await tx.academicSession.findFirst({
//       where: {
//         id,
//         schoolId,
//         isDeleted: false,
//       },
//       select: {
//         id: true,
//         campusId: true,
//         startDate: true,
//         endDate: true,
//         isCurrent: true,
//         isActive: true,
//       },
//     });

//     if (!existing) {
//       throw new Error("Academic session not found");
//     }

//     if (data.isCurrent === false && existing.isCurrent) {
//       throw new Error(
//         "The current academic session cannot be unset. Set another session as current instead.",
//       );
//     }

//     const nextCampusId =
//       data.campusId !== undefined ? data.campusId : existing.campusId;
//     const nextIsCurrent = data.isCurrent ?? existing.isCurrent;
//     const nextIsActive = data.isActive ?? existing.isActive;
//     const nextStartDate =
//       data.startDate !== undefined
//         ? toDate(data.startDate)
//         : existing.startDate;
//     const nextEndDate =
//       data.endDate !== undefined
//         ? toDate(data.endDate)
//         : existing.endDate;

//     assertValidDateRange(nextStartDate, nextEndDate, "Academic session");
//     await assertCampusBelongsToSchool(tx, schoolId, nextCampusId);

//     if (nextIsCurrent && !nextIsActive) {
//       throw new Error("An inactive academic session cannot be set as current");
//     }

//     if (existing.isCurrent && !nextIsActive) {
//       throw new Error(
//         "The current academic session cannot be deactivated. Set another session as current first.",
//       );
//     }

//     // Clear only the target scope. A campus current session must not unset a
//     // different campus session or the school's school-wide fallback session.
//     const isMovingCurrentScope =
//       nextIsCurrent && nextCampusId !== existing.campusId;

//     if (nextIsCurrent && (!existing.isCurrent || isMovingCurrentScope)) {
//       await tx.academicSession.updateMany({
//         where: currentSessionScopeWhere(schoolId, nextCampusId, id),
//         data: { isCurrent: false },
//       });
//     }

//     const updateResult = await tx.academicSession.updateMany({
//       where: {
//         id,
//         schoolId,
//         isDeleted: false,
//       },
//       data: {
//         ...(data.name !== undefined ? { name: data.name.trim() } : {}),
//         ...(data.campusId !== undefined ? { campusId: data.campusId } : {}),
//         ...(data.startDate !== undefined ? { startDate: nextStartDate } : {}),
//         ...(data.endDate !== undefined ? { endDate: nextEndDate } : {}),
//         ...(data.isCurrent !== undefined ? { isCurrent: data.isCurrent } : {}),
//         ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
//       },
//     });

//     if (updateResult.count !== 1) {
//       throw new Error("Academic session not found");
//     }

//     return tx.academicSession.findFirst({
//       where: { id, schoolId, isDeleted: false },
//       select: academicSessionSelect,
//     });
//   });
// }

// /**
//  * ============================================================
//  * SOFT DELETE SESSION
//  * ============================================================
//  * Do not soft-delete the child terms automatically. Their historical links
//  * to enrollments, attendance, assessments and results must remain intact.
//  */

// export async function softDeleteAcademicSession(
//   schoolId: string,
//   id: string,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const existing = await tx.academicSession.findFirst({
//       where: { id, schoolId, isDeleted: false },
//       select: { id: true, isCurrent: true },
//     });

//     if (!existing) {
//       throw new Error("Academic session not found");
//     }

//     if (existing.isCurrent) {
//       throw new Error(
//         "The current academic session cannot be deleted. Set another session as current first.",
//       );
//     }

//     const result = await tx.academicSession.updateMany({
//       where: {
//         id,
//         schoolId,
//         isDeleted: false,
//         isCurrent: false,
//       },
//       data: {
//         isDeleted: true,
//         isActive: false,
//         isCurrent: false,
//       },
//     });

//     if (result.count !== 1) {
//       throw new Error("Academic session could not be deleted");
//     }

//     return { id };
//   });
// }

// /**
//  * ============================================================
//  * TERMS
//  * ============================================================
//  */

// export async function findTermsBySessionId(
//   schoolId: string,
//   sessionId: string,
// ) {
//   return prisma.term.findMany({
//     where: {
//       academicSession: {
//         id: sessionId,
//         schoolId,
//         isDeleted: false,
//       },
//       isDeleted: false,
//     },
//     orderBy: { sequence: "asc" },
//     select: academicTermSelect,
//   });
// }

// export async function findTermById(
//   schoolId: string,
//   sessionId: string,
//   termId: string,
// ) {
//   return prisma.term.findFirst({
//     where: {
//       id: termId,
//       academicSession: {
//         id: sessionId,
//         schoolId,
//         isDeleted: false,
//       },
//       isDeleted: false,
//     },
//     select: academicTermSelect,
//   });
// }

// async function findSessionForTermWrite(
//   tx: TransactionClient,
//   schoolId: string,
//   sessionId: string,
// ) {
//   const session = await tx.academicSession.findFirst({
//     where: {
//       id: sessionId,
//       schoolId,
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       startDate: true,
//       endDate: true,
//       isActive: true,
//     },
//   });

//   if (!session) {
//     throw new Error("Academic session not found");
//   }

//   return session;
// }

// async function assertNoTermNameOrSequenceConflict(
//   tx: TransactionClient,
//   sessionId: string,
//   name: string,
//   sequence: number,
//   excludeTermId?: string,
// ): Promise<void> {
//   const matchingNames = await tx.$queryRaw<Array<{ id: string }>>`
//     SELECT "id"
//     FROM "Term"
//     WHERE "academicSessionId" = ${sessionId}
//       AND LOWER(BTRIM("name")) = LOWER(BTRIM(${name}))
//   `;

//   const nameConflict = matchingNames.some(
//     (row) => row.id !== excludeTermId,
//   );

//   const sequenceConflict = await tx.term.findFirst({
//     where: {
//       academicSessionId: sessionId,
//       sequence,
//       ...(excludeTermId ? { id: { not: excludeTermId } } : {}),
//     },
//     select: { id: true },
//   });

//   // Intentionally include soft-deleted rows: the database unique constraints
//   // reserve both the normalized name and sequence after a term is soft-deleted.
//   if (nameConflict || sequenceConflict) {
//     throw new Error(
//       "A term with the same name or sequence already exists in this academic session",
//     );
//   }
// }

// export async function createTerm(
//   schoolId: string,
//   sessionId: string,
//   data: CreateTermInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const session = await findSessionForTermWrite(tx, schoolId, sessionId);
//     if (!session.isActive) {
//       throw new Error("Cannot add a term to an inactive academic session");
//     }

//     const name = data.name.trim();
//     const startDate = toDate(data.startDate);
//     const endDate = toDate(data.endDate);
//     const isCurrent = data.isCurrent ?? false;
//     const isActive = data.isActive ?? true;

//     assertTermWithinSession(session, startDate, endDate);

//     if (isCurrent && !isActive) {
//       throw new Error("An inactive term cannot be set as current");
//     }

//     await assertNoTermNameOrSequenceConflict(
//       tx,
//       sessionId,
//       name,
//       data.sequence,
//     );

//     if (isCurrent) {
//       await tx.term.updateMany({
//         where: {
//           academicSessionId: sessionId,
//           isCurrent: true,
//           isDeleted: false,
//         },
//         data: { isCurrent: false },
//       });
//     }

//     return tx.term.create({
//       data: {
//         academicSessionId: sessionId,
//         name,
//         startDate,
//         endDate,
//         sequence: data.sequence,
//         isCurrent,
//         isActive,
//       },
//       select: academicTermSelect,
//     });
//   });
// }

// export async function updateTerm(
//   schoolId: string,
//   sessionId: string,
//   termId: string,
//   data: UpdateTermInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const session = await findSessionForTermWrite(tx, schoolId, sessionId);
//     const existing = await tx.term.findFirst({
//       where: {
//         id: termId,
//         academicSessionId: sessionId,
//         isDeleted: false,
//       },
//       select: {
//         id: true,
//         name: true,
//         sequence: true,
//         startDate: true,
//         endDate: true,
//         isCurrent: true,
//         isActive: true,
//       },
//     });

//     if (!existing) {
//       throw new Error("Term not found");
//     }

//     if (data.isCurrent === false && existing.isCurrent) {
//       throw new Error(
//         "The current term cannot be unset. Set another term as current instead.",
//       );
//     }

//     const nextName = data.name !== undefined ? data.name.trim() : existing.name;
//     const nextSequence = data.sequence ?? existing.sequence;
//     const nextStartDate =
//       data.startDate !== undefined ? toDate(data.startDate) : existing.startDate;
//     const nextEndDate =
//       data.endDate !== undefined ? toDate(data.endDate) : existing.endDate;
//     const nextIsCurrent = data.isCurrent ?? existing.isCurrent;
//     const nextIsActive = data.isActive ?? existing.isActive;

//     assertTermWithinSession(session, nextStartDate, nextEndDate);

//     if (nextIsCurrent && !nextIsActive) {
//       throw new Error("An inactive term cannot be set as current");
//     }

//     if (data.isCurrent === true && !session.isActive) {
//       throw new Error("Cannot set a term as current in an inactive academic session");
//     }

//     await assertNoTermNameOrSequenceConflict(
//       tx,
//       sessionId,
//       nextName,
//       nextSequence,
//       termId,
//     );

//     if (nextIsCurrent && !existing.isCurrent) {
//       await tx.term.updateMany({
//         where: {
//           academicSessionId: sessionId,
//           isCurrent: true,
//           isDeleted: false,
//           id: { not: termId },
//         },
//         data: { isCurrent: false },
//       });
//     }

//     const updateResult = await tx.term.updateMany({
//       where: {
//         id: termId,
//         academicSessionId: sessionId,
//         isDeleted: false,
//       },
//       data: {
//         ...(data.name !== undefined ? { name: nextName } : {}),
//         ...(data.startDate !== undefined ? { startDate: nextStartDate } : {}),
//         ...(data.endDate !== undefined ? { endDate: nextEndDate } : {}),
//         ...(data.sequence !== undefined ? { sequence: nextSequence } : {}),
//         ...(data.isCurrent !== undefined ? { isCurrent: data.isCurrent } : {}),
//         ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
//       },
//     });

//     if (updateResult.count !== 1) {
//       throw new Error("Term not found");
//     }

//     return tx.term.findFirst({
//       where: {
//         id: termId,
//         academicSessionId: sessionId,
//         isDeleted: false,
//       },
//       select: academicTermSelect,
//     });
//   });
// }

// export async function softDeleteTerm(
//   schoolId: string,
//   sessionId: string,
//   termId: string,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const term = await tx.term.findFirst({
//       where: {
//         id: termId,
//         academicSession: {
//           id: sessionId,
//           schoolId,
//           isDeleted: false,
//         },
//         isDeleted: false,
//       },
//       select: {
//         id: true,
//         isCurrent: true,
//       },
//     });

//     if (!term) {
//       throw new Error("Term not found");
//     }

//     if (term.isCurrent) {
//       throw new Error(
//         "The current term cannot be deleted. Set another term as current first.",
//       );
//     }

//     const result = await tx.term.updateMany({
//       where: {
//         id: termId,
//         academicSessionId: sessionId,
//         isDeleted: false,
//         isCurrent: false,
//       },
//       data: {
//         isDeleted: true,
//         isActive: false,
//         isCurrent: false,
//       },
//     });

//     if (result.count !== 1) {
//       throw new Error("Term could not be deleted");
//     }

//     return { id: termId };
//   });
// }

import { prisma } from "../../../database/prisma.js";
import type {
  AcademicSessionListQuery,
  CreateAcademicSessionInput,
  CreateTermInput,
  UpdateAcademicSessionInput,
  UpdateTermInput,
} from "./academic-session.schema.js";

/**
 * ============================================================
 * SELECTS
 * ============================================================
 */

const academicTermSelect = {
  id: true,
  academicSessionId: true,
  name: true,
  startDate: true,
  endDate: true,
  sequence: true,
  isCurrent: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

const academicSessionSelect = {
  id: true,
  schoolId: true,
  campusId: true,
  name: true,
  startDate: true,
  endDate: true,
  isCurrent: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  campus: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  _count: {
    select: {
      terms: {
        where: {
          isDeleted: false,
        },
      },
    },
  },
} as const;

type TransactionClient = Omit<
  typeof prisma,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

/**
 * Term writes can touch the current-term row and then update/create the target
 * term in the same transaction. Keep that operation atomic while allowing
 * enough time for hosted PostgreSQL latency and row-lock waits.
 */
const ACADEMIC_TERM_WRITE_TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 30_000,
} as const;

/**
 * ============================================================
 * SHARED VALIDATION HELPERS
 * ============================================================
 */

function toDate(value: string | null | undefined): Date | null {
  return value ? new Date(value) : null;
}

function assertValidDateRange(
  startDate: Date | null,
  endDate: Date | null,
  label: string,
): void {
  if (
    startDate &&
    endDate &&
    startDate.getTime() > endDate.getTime()
  ) {
    throw new Error(`${label} start date cannot be later than its end date`);
  }
}

function assertTermWithinSession(
  session: {
    startDate: Date | null;
    endDate: Date | null;
  },
  termStartDate: Date | null,
  termEndDate: Date | null,
): void {
  assertValidDateRange(termStartDate, termEndDate, "Term");

  if (
    session.startDate &&
    termStartDate &&
    termStartDate.getTime() < session.startDate.getTime()
  ) {
    throw new Error("Term start date cannot be earlier than the academic session start date");
  }

  if (
    session.endDate &&
    termEndDate &&
    termEndDate.getTime() > session.endDate.getTime()
  ) {
    throw new Error("Term end date cannot be later than the academic session end date");
  }
}

async function assertCampusBelongsToSchool(
  tx: TransactionClient,
  schoolId: string,
  campusId: string | null,
): Promise<void> {
  if (!campusId) return;

  const campus = await tx.campus.findFirst({
    where: {
      id: campusId,
      schoolId,
      isDeleted: false,
    },
    select: { id: true },
  });

  if (!campus) {
    throw new Error("Campus not found in this school");
  }
}

/**
 * A current session is unique within its scope:
 * - one school-wide current session where campusId is null;
 * - one current session per campus where campusId is not null.
 *
 * The matching partial unique indexes in PostgreSQL are the final protection
 * against concurrent requests.
 */
function currentSessionScopeWhere(
  schoolId: string,
  campusId: string | null,
  excludeId?: string,
) {
  return {
    schoolId,
    campusId,
    isCurrent: true,
    isDeleted: false,
    ...(excludeId ? { id: { not: excludeId } } : {}),
  };
}

/**
 * ============================================================
 * CREATE SESSION
 * ============================================================
 */

export async function createAcademicSession(
  schoolId: string,
  data: CreateAcademicSessionInput,
) {
  return prisma.$transaction(async (tx) => {
    const campusId = data.campusId ?? null;
    const isCurrent = data.isCurrent ?? false;
    const isActive = data.isActive ?? true;
    const startDate = toDate(data.startDate);
    const endDate = toDate(data.endDate);

    assertValidDateRange(startDate, endDate, "Academic session");
    await assertCampusBelongsToSchool(tx, schoolId, campusId);

    if (isCurrent && !isActive) {
      throw new Error("An inactive academic session cannot be set as current");
    }

    if (isCurrent) {
      await tx.academicSession.updateMany({
        where: currentSessionScopeWhere(schoolId, campusId),
        data: { isCurrent: false },
      });
    }

    return tx.academicSession.create({
      data: {
        schoolId,
        name: data.name.trim(),
        campusId,
        startDate,
        endDate,
        isCurrent,
        isActive,
      },
      select: academicSessionSelect,
    });
  });
}

/**
 * ============================================================
 * LIST SESSIONS
 * ============================================================
 */

export async function findAcademicSessions(
  schoolId: string,
  query: AcademicSessionListQuery,
) {
  const {
    search,
    campusId,
    isCurrent,
    isActive,
    page,
    limit,
  } = query;

  const where = {
    schoolId,
    isDeleted: false,
    ...(campusId !== undefined ? { campusId } : {}),
    ...(isCurrent !== undefined ? { isCurrent } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(search
      ? {
          name: {
            contains: search.trim(),
            mode: "insensitive" as const,
          },
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [items, total] = await prisma.$transaction([
    prisma.academicSession.findMany({
      where,
      select: academicSessionSelect,
      orderBy: [
        { isCurrent: "desc" },
        { startDate: "desc" },
        { name: "asc" },
      ],
      skip,
      take: limit,
    }),
    prisma.academicSession.count({ where }),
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
 * ============================================================
 * GET SESSION
 * ============================================================
 */

export async function findAcademicSessionById(
  schoolId: string,
  id: string,
) {
  return prisma.academicSession.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    select: {
      ...academicSessionSelect,
      terms: {
        where: { isDeleted: false },
        orderBy: { sequence: "asc" },
        select: academicTermSelect,
      },
    },
  });
}

/**
 * ============================================================
 * UPDATE SESSION
 * ============================================================
 */

export async function updateAcademicSession(
  schoolId: string,
  id: string,
  data: UpdateAcademicSessionInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.academicSession.findFirst({
      where: {
        id,
        schoolId,
        isDeleted: false,
      },
      select: {
        id: true,
        campusId: true,
        startDate: true,
        endDate: true,
        isCurrent: true,
        isActive: true,
      },
    });

    if (!existing) {
      throw new Error("Academic session not found");
    }

    if (data.isCurrent === false && existing.isCurrent) {
      throw new Error(
        "The current academic session cannot be unset. Set another session as current instead.",
      );
    }

    const nextCampusId =
      data.campusId !== undefined ? data.campusId : existing.campusId;
    const nextIsCurrent = data.isCurrent ?? existing.isCurrent;
    const nextIsActive = data.isActive ?? existing.isActive;
    const nextStartDate =
      data.startDate !== undefined
        ? toDate(data.startDate)
        : existing.startDate;
    const nextEndDate =
      data.endDate !== undefined
        ? toDate(data.endDate)
        : existing.endDate;

    assertValidDateRange(nextStartDate, nextEndDate, "Academic session");
    await assertCampusBelongsToSchool(tx, schoolId, nextCampusId);

    if (nextIsCurrent && !nextIsActive) {
      throw new Error("An inactive academic session cannot be set as current");
    }

    if (existing.isCurrent && !nextIsActive) {
      throw new Error(
        "The current academic session cannot be deactivated. Set another session as current first.",
      );
    }

    // Clear only the target scope. A campus current session must not unset a
    // different campus session or the school's school-wide fallback session.
    const isMovingCurrentScope =
      nextIsCurrent && nextCampusId !== existing.campusId;

    if (nextIsCurrent && (!existing.isCurrent || isMovingCurrentScope)) {
      await tx.academicSession.updateMany({
        where: currentSessionScopeWhere(schoolId, nextCampusId, id),
        data: { isCurrent: false },
      });
    }

    const updateResult = await tx.academicSession.updateMany({
      where: {
        id,
        schoolId,
        isDeleted: false,
      },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.campusId !== undefined ? { campusId: data.campusId } : {}),
        ...(data.startDate !== undefined ? { startDate: nextStartDate } : {}),
        ...(data.endDate !== undefined ? { endDate: nextEndDate } : {}),
        ...(data.isCurrent !== undefined ? { isCurrent: data.isCurrent } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    if (updateResult.count !== 1) {
      throw new Error("Academic session not found");
    }

    return tx.academicSession.findFirst({
      where: { id, schoolId, isDeleted: false },
      select: academicSessionSelect,
    });
  });
}

/**
 * ============================================================
 * SOFT DELETE SESSION
 * ============================================================
 * Do not soft-delete the child terms automatically. Their historical links
 * to enrollments, attendance, assessments and results must remain intact.
 */

export async function softDeleteAcademicSession(
  schoolId: string,
  id: string,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.academicSession.findFirst({
      where: { id, schoolId, isDeleted: false },
      select: { id: true, isCurrent: true },
    });

    if (!existing) {
      throw new Error("Academic session not found");
    }

    if (existing.isCurrent) {
      throw new Error(
        "The current academic session cannot be deleted. Set another session as current first.",
      );
    }

    const result = await tx.academicSession.updateMany({
      where: {
        id,
        schoolId,
        isDeleted: false,
        isCurrent: false,
      },
      data: {
        isDeleted: true,
        isActive: false,
        isCurrent: false,
      },
    });

    if (result.count !== 1) {
      throw new Error("Academic session could not be deleted");
    }

    return { id };
  });
}

/**
 * ============================================================
 * TERMS
 * ============================================================
 */

export async function findTermsBySessionId(
  schoolId: string,
  sessionId: string,
) {
  return prisma.term.findMany({
    where: {
      academicSession: {
        id: sessionId,
        schoolId,
        isDeleted: false,
      },
      isDeleted: false,
    },
    orderBy: { sequence: "asc" },
    select: academicTermSelect,
  });
}

export async function findTermById(
  schoolId: string,
  sessionId: string,
  termId: string,
) {
  return prisma.term.findFirst({
    where: {
      id: termId,
      academicSession: {
        id: sessionId,
        schoolId,
        isDeleted: false,
      },
      isDeleted: false,
    },
    select: academicTermSelect,
  });
}

async function findSessionForTermWrite(
  tx: TransactionClient,
  schoolId: string,
  sessionId: string,
) {
  const session = await tx.academicSession.findFirst({
    where: {
      id: sessionId,
      schoolId,
      isDeleted: false,
    },
    select: {
      id: true,
      startDate: true,
      endDate: true,
      isActive: true,
    },
  });

  if (!session) {
    throw new Error("Academic session not found");
  }

  return session;
}

async function assertNoTermNameOrSequenceConflict(
  tx: TransactionClient,
  sessionId: string,
  name: string,
  sequence: number,
  excludeTermId?: string,
): Promise<void> {
  const matchingNames = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id"
    FROM "Term"
    WHERE "academicSessionId" = ${sessionId}
      AND LOWER(BTRIM("name")) = LOWER(BTRIM(${name}))
  `;

  const nameConflict = matchingNames.some(
    (row) => row.id !== excludeTermId,
  );

  const sequenceConflict = await tx.term.findFirst({
    where: {
      academicSessionId: sessionId,
      sequence,
      ...(excludeTermId ? { id: { not: excludeTermId } } : {}),
    },
    select: { id: true },
  });

  // Intentionally include soft-deleted rows: the database unique constraints
  // reserve both the normalized name and sequence after a term is soft-deleted.
  if (nameConflict || sequenceConflict) {
    throw new Error(
      "A term with the same name or sequence already exists in this academic session",
    );
  }
}

export async function createTerm(
  schoolId: string,
  sessionId: string,
  data: CreateTermInput,
) {
  return prisma.$transaction(async (tx) => {
    const session = await findSessionForTermWrite(tx, schoolId, sessionId);
    if (!session.isActive) {
      throw new Error("Cannot add a term to an inactive academic session");
    }

    const name = data.name.trim();
    const startDate = toDate(data.startDate);
    const endDate = toDate(data.endDate);
    const isCurrent = data.isCurrent ?? false;
    const isActive = data.isActive ?? true;

    assertTermWithinSession(session, startDate, endDate);

    if (isCurrent && !isActive) {
      throw new Error("An inactive term cannot be set as current");
    }

    await assertNoTermNameOrSequenceConflict(
      tx,
      sessionId,
      name,
      data.sequence,
    );

    if (isCurrent) {
      await tx.term.updateMany({
        where: {
          academicSessionId: sessionId,
          isCurrent: true,
          isDeleted: false,
        },
        data: { isCurrent: false },
      });
    }

    return tx.term.create({
      data: {
        academicSessionId: sessionId,
        name,
        startDate,
        endDate,
        sequence: data.sequence,
        isCurrent,
        isActive,
      },
      select: academicTermSelect,
    });
  }, ACADEMIC_TERM_WRITE_TRANSACTION_OPTIONS);
}

export async function updateTerm(
  schoolId: string,
  sessionId: string,
  termId: string,
  data: UpdateTermInput,
) {
  return prisma.$transaction(async (tx) => {
    const session = await findSessionForTermWrite(tx, schoolId, sessionId);
    const existing = await tx.term.findFirst({
      where: {
        id: termId,
        academicSessionId: sessionId,
        isDeleted: false,
      },
      select: {
        id: true,
        name: true,
        sequence: true,
        startDate: true,
        endDate: true,
        isCurrent: true,
        isActive: true,
      },
    });

    if (!existing) {
      throw new Error("Term not found");
    }

    if (data.isCurrent === false && existing.isCurrent) {
      throw new Error(
        "The current term cannot be unset. Set another term as current instead.",
      );
    }

    const nextName = data.name !== undefined ? data.name.trim() : existing.name;
    const nextSequence = data.sequence ?? existing.sequence;
    const nextStartDate =
      data.startDate !== undefined ? toDate(data.startDate) : existing.startDate;
    const nextEndDate =
      data.endDate !== undefined ? toDate(data.endDate) : existing.endDate;
    const nextIsCurrent = data.isCurrent ?? existing.isCurrent;
    const nextIsActive = data.isActive ?? existing.isActive;

    assertTermWithinSession(session, nextStartDate, nextEndDate);

    if (nextIsCurrent && !nextIsActive) {
      throw new Error("An inactive term cannot be set as current");
    }

    if (data.isCurrent === true && !session.isActive) {
      throw new Error("Cannot set a term as current in an inactive academic session");
    }

    await assertNoTermNameOrSequenceConflict(
      tx,
      sessionId,
      nextName,
      nextSequence,
      termId,
    );

    if (nextIsCurrent && !existing.isCurrent) {
      await tx.term.updateMany({
        where: {
          academicSessionId: sessionId,
          isCurrent: true,
          isDeleted: false,
          id: { not: termId },
        },
        data: { isCurrent: false },
      });
    }

    const updateResult = await tx.term.updateMany({
      where: {
        id: termId,
        academicSessionId: sessionId,
        isDeleted: false,
      },
      data: {
        ...(data.name !== undefined ? { name: nextName } : {}),
        ...(data.startDate !== undefined ? { startDate: nextStartDate } : {}),
        ...(data.endDate !== undefined ? { endDate: nextEndDate } : {}),
        ...(data.sequence !== undefined ? { sequence: nextSequence } : {}),
        ...(data.isCurrent !== undefined ? { isCurrent: data.isCurrent } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    if (updateResult.count !== 1) {
      throw new Error("Term not found");
    }

    return tx.term.findFirst({
      where: {
        id: termId,
        academicSessionId: sessionId,
        isDeleted: false,
      },
      select: academicTermSelect,
    });
  }, ACADEMIC_TERM_WRITE_TRANSACTION_OPTIONS);
}

export async function softDeleteTerm(
  schoolId: string,
  sessionId: string,
  termId: string,
) {
  return prisma.$transaction(async (tx) => {
    const term = await tx.term.findFirst({
      where: {
        id: termId,
        academicSession: {
          id: sessionId,
          schoolId,
          isDeleted: false,
        },
        isDeleted: false,
      },
      select: {
        id: true,
        isCurrent: true,
      },
    });

    if (!term) {
      throw new Error("Term not found");
    }

    if (term.isCurrent) {
      throw new Error(
        "The current term cannot be deleted. Set another term as current first.",
      );
    }

    const result = await tx.term.updateMany({
      where: {
        id: termId,
        academicSessionId: sessionId,
        isDeleted: false,
        isCurrent: false,
      },
      data: {
        isDeleted: true,
        isActive: false,
        isCurrent: false,
      },
    });

    if (result.count !== 1) {
      throw new Error("Term could not be deleted");
    }

    return { id: termId };
  });
}

