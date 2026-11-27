
import { prisma } from "../../../database/prisma.js";

import type {
  AcademicSessionWithTerms,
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
        ? {
            id: termId,
            isDeleted: false,
          }
        : {
            isCurrent: true,
            isActive: true,
            isDeleted: false,
          },
      select: academicTermContextSelect,
    },
  } as const;
}

/**
 * Loads a campus and its current campus-specific session, including the
 * current term. This avoids a separate campus lookup and campus-session lookup.
 */
export async function findCampusWithCurrentSessions(
  schoolId: string,
  campusId: string,
) {
  return prisma.campus.findFirst({
    where: {
      id: campusId,
      schoolId,
      isDeleted: false,
    },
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

/**
 * Returns all currently operational school sessions with their current terms.
 * The service detects ambiguous school-wide resolution instead of silently
 * selecting one of several campus calendars.
 */
export async function findCurrentSessions(
  schoolId: string,
): Promise<AcademicSessionWithTerms[]> {
  return prisma.academicSession.findMany({
    where: {
      schoolId,
      isCurrent: true,
      isActive: true,
      isDeleted: false,
    },
    select: getAcademicSessionContextSelect(),
  });
}

/** Loads the school-wide fallback session and its current term. */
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
 * Loads one explicitly selected session plus either its current term or the
 * explicitly requested term. Inactive historical sessions and terms remain
 * readable; write operations must enforce their own active-state policy.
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
        ? {
            OR: [
              { campusId },
              { campusId: null },
            ],
          }
        : {}),
    },
    select: getAcademicSessionContextSelect(termId),
  });
}
