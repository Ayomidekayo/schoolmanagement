
// import { prisma } from "../../../database/prisma.js";

// import type {
//   AcademicSessionWithTerms,
// } from "./academic-context.types.js";

// const academicTermContextSelect = {
//   id: true,
//   academicSessionId: true,
//   name: true,
//   startDate: true,
//   endDate: true,
//   sequence: true,
//   isCurrent: true,
//   isActive: true,
// } as const;

// function getAcademicSessionContextSelect(termId?: string) {
//   return {
//     id: true,
//     schoolId: true,
//     campusId: true,
//     name: true,
//     startDate: true,
//     endDate: true,
//     isCurrent: true,
//     isActive: true,
//     terms: {
//       where: termId
//         ? {
//             id: termId,
//             isDeleted: false,
//           }
//         : {
//             isCurrent: true,
//             isActive: true,
//             isDeleted: false,
//           },
//       select: academicTermContextSelect,
//     },
//   } as const;
// }

// /**
//  * Loads a campus and its current campus-specific session, including the
//  * current term. This avoids a separate campus lookup and campus-session lookup.
//  */
// export async function findCampusWithCurrentSessions(
//   schoolId: string,
//   campusId: string,
// ) {
//   return prisma.campus.findFirst({
//     where: {
//       id: campusId,
//       schoolId,
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       isActive: true,
//       academicSessions: {
//         where: {
//           schoolId,
//           isCurrent: true,
//           isActive: true,
//           isDeleted: false,
//         },
//         select: getAcademicSessionContextSelect(),
//       },
//     },
//   });
// }

// /**
//  * Returns all currently operational school sessions with their current terms.
//  * The service detects ambiguous school-wide resolution instead of silently
//  * selecting one of several campus calendars.
//  */
// export async function findCurrentSessions(
//   schoolId: string,
// ): Promise<AcademicSessionWithTerms[]> {
//   return prisma.academicSession.findMany({
//     where: {
//       schoolId,
//       isCurrent: true,
//       isActive: true,
//       isDeleted: false,
//     },
//     select: getAcademicSessionContextSelect(),
//   });
// }

// /** Loads the school-wide fallback session and its current term. */
// export async function findCurrentSchoolWideSessions(
//   schoolId: string,
// ): Promise<AcademicSessionWithTerms[]> {
//   return prisma.academicSession.findMany({
//     where: {
//       schoolId,
//       campusId: null,
//       isCurrent: true,
//       isActive: true,
//       isDeleted: false,
//     },
//     select: getAcademicSessionContextSelect(),
//   });
// }

// /**
//  * Loads one explicitly selected session plus either its current term or the
//  * explicitly requested term. Inactive historical sessions and terms remain
//  * readable; write operations must enforce their own active-state policy.
//  */
// export async function findSessionWithTermsById(
//   schoolId: string,
//   academicSessionId: string,
//   campusId?: string,
//   termId?: string,
// ): Promise<AcademicSessionWithTerms | null> {
//   return prisma.academicSession.findFirst({
//     where: {
//       id: academicSessionId,
//       schoolId,
//       isDeleted: false,
//       ...(campusId !== undefined
//         ? {
//             OR: [
//               { campusId },
//               { campusId: null },
//             ],
//           }
//         : {}),
//     },
//     select: getAcademicSessionContextSelect(termId),
//   });
// }

import { prisma } from "../../../database/prisma.js";

import type {
  AcademicSessionWithTerms,
  ListAcademicSessionsInput,
} from "./academic-context.types.js";

const academicTermContextSelect = {
  id: true,
  academicSessionId: true,
  name: true,
  startDate: true,
  endDate: true,
  sequence: true,
  isCurrent: true,
  isActive: true,
} as const;

function getAcademicSessionContextSelect(termId?: string) {
  return {
    id: true,
    schoolId: true,
    campusId: true,
    name: true,
    startDate: true,
    endDate: true,
    isCurrent: true,
    isActive: true,
    terms: {
      where: termId
        ? { id: termId, isDeleted: false }
        : { isCurrent: true, isActive: true, isDeleted: false },
      select: academicTermContextSelect,
    },
  } as const;
}

const academicSessionListSelect = {
  id: true,
  schoolId: true,
  campusId: true,
  name: true,
  startDate: true,
  endDate: true,
  isCurrent: true,
  isActive: true,
  campus: {
    select: { id: true, name: true, isActive: true },
  },
} as const;

/**
 * Loads a campus and its current campus-specific session(s), including current
 * terms. The service uses the school-wide calendar only if no campus session
 * exists for the selected campus.
 */
export async function findCampusWithCurrentSessions(
  schoolId: string,
  campusId: string,
) {
  return prisma.campus.findFirst({
    where: { id: campusId, schoolId, isDeleted: false },
    select: {
      id: true,
      isActive: true,
      academicSessions: {
        where: {
          schoolId,
          isCurrent: true,
          isActive: true,
          isDeleted: false,
        },
        select: getAcademicSessionContextSelect(),
      },
    },
  });
}

/** Looks up a campus without requiring it to be active, for historical reads. */
export async function findCampusById(schoolId: string, campusId: string) {
  return prisma.campus.findFirst({
    where: { id: campusId, schoolId, isDeleted: false },
    select: { id: true, isActive: true, name: true },
  });
}

/** Returns all current operational sessions. The service detects ambiguity. */
export async function findCurrentSessions(
  schoolId: string,
): Promise<AcademicSessionWithTerms[]> {
  return prisma.academicSession.findMany({
    where: { schoolId, isCurrent: true, isActive: true, isDeleted: false },
    select: getAcademicSessionContextSelect(),
  });
}

/** Returns only the school-wide current session(s), used as campus fallback. */
export async function findCurrentSchoolWideSessions(
  schoolId: string,
): Promise<AcademicSessionWithTerms[]> {
  return prisma.academicSession.findMany({
    where: {
      schoolId,
      campusId: null,
      isCurrent: true,
      isActive: true,
      isDeleted: false,
    },
    select: getAcademicSessionContextSelect(),
  });
}

/**
 * Loads an explicitly selected session and either its selected term or its
 * current term. Inactive historical sessions/terms are intentionally readable.
 */
export async function findSessionWithTermsById(
  schoolId: string,
  academicSessionId: string,
  campusId?: string,
  termId?: string,
): Promise<AcademicSessionWithTerms | null> {
  return prisma.academicSession.findFirst({
    where: {
      id: academicSessionId,
      schoolId,
      isDeleted: false,
      ...(campusId !== undefined
        ? { OR: [{ campusId }, { campusId: null }] }
        : {}),
    },
    select: getAcademicSessionContextSelect(termId),
  });
}

/**
 * Lists current and historical sessions for the school. A campus-scoped list
 * includes that campus's sessions plus school-wide sessions. Inactive records
 * are retained for historical navigation; soft-deleted records are excluded.
 */
export async function listAccessibleAcademicSessions(
  input: ListAcademicSessionsInput & { page: number; pageSize: number },
) {
  const where = {
    schoolId: input.schoolId,
    isDeleted: false,
    ...(input.campusId !== undefined
      ? { OR: [{ campusId: input.campusId }, { campusId: null }] }
      : {}),
    ...(input.search
      ? { name: { contains: input.search, mode: "insensitive" as const } }
      : {}),
  };

  const [items, totalItems] = await prisma.$transaction([
    prisma.academicSession.findMany({
      where,
      select: academicSessionListSelect,
      orderBy: [
        { startDate: { sort: "desc", nulls: "last" } },
        { createdAt: "desc" },
        { name: "asc" },
      ],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.academicSession.count({ where }),
  ]);

  return { items, totalItems };
}

/** Confirms the selected session belongs to the school/campus scope. */
export async function findSessionForTermListing(
  schoolId: string,
  academicSessionId: string,
  campusId?: string,
) {
  return prisma.academicSession.findFirst({
    where: {
      id: academicSessionId,
      schoolId,
      isDeleted: false,
      ...(campusId !== undefined
        ? { OR: [{ campusId }, { campusId: null }] }
        : {}),
    },
    select: academicSessionListSelect,
  });
}

/** Returns every non-deleted term, including inactive and historical terms. */
export async function listTermsForAcademicSession(academicSessionId: string) {
  return prisma.term.findMany({
    where: { academicSessionId, isDeleted: false },
    select: academicTermContextSelect,
    orderBy: [{ sequence: "asc" }, { createdAt: "asc" }],
  });
}
