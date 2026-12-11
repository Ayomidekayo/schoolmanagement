

// import * as repository from "./academic-context.repository.js";

// import type {
//   AcademicContext,
//   AcademicSessionContextRecord,
//   AcademicSessionWithTerms,
//   AcademicTermContextRecord,
//   ResolveAcademicContextInput,
// } from "./academic-context.types.js";

// export class AcademicContextError extends Error {
//   constructor(message: string) {
//     super(message);
//     this.name = "AcademicContextError";
//   }
// }

// function getCurrentTerm(
//   session: AcademicSessionWithTerms,
// ): AcademicTermContextRecord | null {
//   if (session.terms.length > 1) {
//     throw new AcademicContextError(
//       "Multiple current terms exist in this academic session",
//     );
//   }

//   return session.terms[0] ?? null;
// }

// async function resolveCurrentSession(
//   schoolId: string,
//   campusId?: string,
// ): Promise<AcademicSessionWithTerms> {
//   if (campusId !== undefined) {
//     // One Prisma operation loads the campus and its campus-specific current
//     // session + current term. The school-wide fallback is queried only when
//     // that campus has no current session.
//     const campus = await repository.findCampusWithCurrentSessions(
//       schoolId,
//       campusId,
//     );

//     if (!campus) {
//       throw new AcademicContextError("Campus not found");
//     }

//     if (!campus.isActive) {
//       throw new AcademicContextError(
//         "The selected campus is inactive",
//       );
//     }

//     if (campus.academicSessions.length > 1) {
//       throw new AcademicContextError(
//         "Multiple current academic sessions exist for this campus",
//       );
//     }

//     const campusSession = campus.academicSessions[0];
//     if (campusSession) {
//       // Check term cardinality before returning the selected session.
//       getCurrentTerm(campusSession);
//       return campusSession;
//     }

//     const schoolWideSessions =
//       await repository.findCurrentSchoolWideSessions(schoolId);

//     if (schoolWideSessions.length > 1) {
//       throw new AcademicContextError(
//         "Multiple current school-wide academic sessions exist",
//       );
//     }

//     const schoolWideSession = schoolWideSessions[0];
//     if (schoolWideSession) {
//       getCurrentTerm(schoolWideSession);
//       return schoolWideSession;
//     }

//     throw new AcademicContextError(
//       "No current academic session has been configured for this campus",
//     );
//   }

//   const sessions = await repository.findCurrentSessions(schoolId);

//   if (sessions.length === 0) {
//     throw new AcademicContextError(
//       "No current academic session has been configured",
//     );
//   }

//   if (sessions.length > 1) {
//     throw new AcademicContextError(
//       "Multiple current academic sessions exist. Please select a campus.",
//     );
//   }

//   const session = sessions[0]!;
//   getCurrentTerm(session);
//   return session;
// }

// export async function resolveAcademicContext(
//   input: ResolveAcademicContextInput,
// ): Promise<AcademicContext> {
//   const {
//     schoolId,
//     campusId,
//     academicSessionId,
//     termId,
//     requireTerm = false,
//   } = input;

//   if (!schoolId?.trim()) {
//     throw new AcademicContextError("School ID is required");
//   }

//   if (termId && !academicSessionId) {
//     throw new AcademicContextError(
//       "Academic session ID is required when selecting a term",
//     );
//   }

//   const selectedSession = academicSessionId
//     ? await repository.findSessionWithTermsById(
//         schoolId,
//         academicSessionId,
//         campusId,
//         termId,
//       )
//     : await resolveCurrentSession(schoolId, campusId);

//   if (!selectedSession) {
//     throw new AcademicContextError(
//       "Academic session not found or unavailable for this school or campus",
//     );
//   }

//   const term = getCurrentOrExplicitTerm(
//     selectedSession,
//     Boolean(termId),
//   );

//   if (termId && !term) {
//     throw new AcademicContextError(
//       "Selected term does not belong to this academic session or is unavailable",
//     );
//   }

//   if (requireTerm && !term) {
//     throw new AcademicContextError(
//       `No current term has been configured for ${selectedSession.name}`,
//     );
//   }

//   const {
//     terms: _terms,
//     ...academicSession
//   } = selectedSession;

//   return {
//     schoolId,
//     campusId: campusId ?? selectedSession.campusId,
//     academicSessionId: selectedSession.id,
//     academicSessionName: selectedSession.name,
//     academicSession: academicSession satisfies AcademicSessionContextRecord,
//     termId: term?.id ?? null,
//     termName: term?.name ?? null,
//     term,
//     isExplicitContext: Boolean(academicSessionId || termId),
//   };
// }

// function getCurrentOrExplicitTerm(
//   session: AcademicSessionWithTerms,
//   isExplicitTerm: boolean,
// ): AcademicTermContextRecord | null {
//   if (session.terms.length > 1) {
//     throw new AcademicContextError(
//       isExplicitTerm
//         ? "Multiple records matched the selected academic term"
//         : "Multiple current terms exist in this academic session",
//     );
//   }

//   return session.terms[0] ?? null;
// }

// export function requireAcademicTerm(
//   context: AcademicContext,
// ): AcademicTermContextRecord {
//   if (!context.term) {
//     throw new AcademicContextError(
//       "An academic term is required for this operation",
//     );
//   }

//   return context.term;
// }

import * as repository from "./academic-context.repository.js";

import type {
  AcademicContext,
  AcademicSessionContextRecord,
  AcademicSessionWithTerms,
  AcademicTermContextRecord,
  ListAcademicSessionsInput,
  ListAcademicTermsInput,
  PaginatedAcademicSessions,
  ResolveAcademicContextInput,
} from "./academic-context.types.js";

export class AcademicContextError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "AcademicContextError";
  }
}

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function getSingleSelectedTerm(
  session: AcademicSessionWithTerms,
  explicitTerm: boolean,
): AcademicTermContextRecord | null {
  if (session.terms.length > 1) {
    throw new AcademicContextError(
      explicitTerm
        ? "Multiple records matched the selected academic term."
        : "Multiple current terms exist in this academic session.",
      409,
    );
  }

  return session.terms[0] ?? null;
}

async function resolveCurrentSession(
  schoolId: string,
  campusId?: string,
): Promise<AcademicSessionWithTerms> {
  if (campusId !== undefined) {
    const campus = await repository.findCampusWithCurrentSessions(schoolId, campusId);
    if (!campus) {
      throw new AcademicContextError("Campus not found.", 404);
    }
    if (!campus.isActive) {
      throw new AcademicContextError(
        "The selected campus is inactive. Its historical records can still be viewed by explicitly selecting an academic session.",
        409,
      );
    }

    if (campus.academicSessions.length > 1) {
      throw new AcademicContextError(
        "Multiple current academic sessions exist for this campus.",
        409,
      );
    }

    const campusSession = campus.academicSessions[0];
    if (campusSession) {
      getSingleSelectedTerm(campusSession, false);
      return campusSession;
    }

    const schoolWideSessions = await repository.findCurrentSchoolWideSessions(schoolId);
    if (schoolWideSessions.length > 1) {
      throw new AcademicContextError(
        "Multiple current school-wide academic sessions exist.",
        409,
      );
    }

    const schoolWideSession = schoolWideSessions[0];
    if (schoolWideSession) {
      getSingleSelectedTerm(schoolWideSession, false);
      return schoolWideSession;
    }

    throw new AcademicContextError(
      "No current academic session has been configured for this campus.",
      404,
    );
  }

  const sessions = await repository.findCurrentSessions(schoolId);
  if (sessions.length === 0) {
    throw new AcademicContextError("No current academic session has been configured.", 404);
  }
  if (sessions.length > 1) {
    throw new AcademicContextError(
      "Multiple current academic sessions exist. Please select a campus.",
      409,
    );
  }

  const session = sessions[0]!;
  getSingleSelectedTerm(session, false);
  return session;
}

export async function resolveAcademicContext(
  input: ResolveAcademicContextInput,
): Promise<AcademicContext> {
  const schoolId = input.schoolId?.trim();
  const campusId = input.campusId?.trim();
  const academicSessionId = input.academicSessionId?.trim();
  const termId = input.termId?.trim();

  if (!schoolId) {
    throw new AcademicContextError("School ID is required.");
  }
  if (input.campusId !== undefined && !campusId) {
    throw new AcademicContextError("Campus ID cannot be empty.");
  }
  if (input.academicSessionId !== undefined && !academicSessionId) {
    throw new AcademicContextError("Academic session ID cannot be empty.");
  }
  if (input.termId !== undefined && !termId) {
    throw new AcademicContextError("Term ID cannot be empty.");
  }
  if (termId && !academicSessionId) {
    throw new AcademicContextError("Academic session ID is required when selecting a term.");
  }

  // An explicitly selected inactive campus is valid for historical reads.
  // It is rejected later by assertAcademicContextWritable for write operations.
  const campus = campusId
    ? await repository.findCampusById(schoolId, campusId)
    : null;
  if (campusId && !campus) {
    throw new AcademicContextError("Campus not found for this school.", 404);
  }

  const selectedSession = academicSessionId
    ? await repository.findSessionWithTermsById(
        schoolId,
        academicSessionId,
        campusId,
        termId,
      )
    : await resolveCurrentSession(schoolId, campusId);

  if (!selectedSession) {
    throw new AcademicContextError(
      "Academic session not found or unavailable for this school or campus.",
      404,
    );
  }

  const term = getSingleSelectedTerm(selectedSession, Boolean(termId));
  if (termId && !term) {
    throw new AcademicContextError(
      "Selected term does not belong to this academic session or is unavailable.",
      404,
    );
  }
  if (input.requireTerm && !term) {
    throw new AcademicContextError(
      `No current term has been configured for ${selectedSession.name}. Select a term explicitly.`,
      409,
    );
  }

  const { terms: _terms, ...academicSession } = selectedSession;
  const effectiveCampusId = campusId ?? selectedSession.campusId;
  const effectiveCampus = campus ?? (
    selectedSession.campusId
      ? await repository.findCampusById(schoolId, selectedSession.campusId)
      : null
  );

  return {
    schoolId,
    campusId: effectiveCampusId,
    campusIsActive: effectiveCampus?.isActive ?? null,
    academicSessionId: selectedSession.id,
    academicSessionName: selectedSession.name,
    academicSession: academicSession satisfies AcademicSessionContextRecord,
    termId: term?.id ?? null,
    termName: term?.name ?? null,
    term,
    isExplicitContext: Boolean(academicSessionId || termId),
  };
}

/**
 * Lists all non-deleted sessions visible in the verified campus scope.
 * Historical/inactive sessions are intentionally included for report retrieval.
 */
export async function listAccessibleAcademicSessions(
  input: ListAcademicSessionsInput,
): Promise<PaginatedAcademicSessions> {
  const schoolId = input.schoolId?.trim();
  if (!schoolId) throw new AcademicContextError("School ID is required.");

  const campusId = input.campusId?.trim();
  if (input.campusId !== undefined && !campusId) {
    throw new AcademicContextError("Campus ID cannot be empty.");
  }
  if (campusId) {
    const campus = await repository.findCampusById(schoolId, campusId);
    if (!campus) throw new AcademicContextError("Campus not found for this school.", 404);
  }

  const page = Math.max(1, Math.trunc(input.page ?? DEFAULT_PAGE));
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.trunc(input.pageSize ?? DEFAULT_PAGE_SIZE)),
  );
  const search = input.search?.trim().slice(0, 100) || undefined;
  const result = await repository.listAccessibleAcademicSessions({
    schoolId,
    campusId,
    search,
    page,
    pageSize,
  });

  return {
    items: result.items,
    pagination: {
      page,
      pageSize,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / pageSize),
    },
  };
}

/** Lists every non-deleted term for a selected session, including inactive terms. */
export async function listTermsForAcademicSession(
  input: ListAcademicTermsInput,
) {
  const schoolId = input.schoolId?.trim();
  const academicSessionId = input.academicSessionId?.trim();
  const campusId = input.campusId?.trim();

  if (!schoolId) throw new AcademicContextError("School ID is required.");
  if (!academicSessionId) {
    throw new AcademicContextError("Academic session ID is required.");
  }
  if (input.campusId !== undefined && !campusId) {
    throw new AcademicContextError("Campus ID cannot be empty.");
  }
  if (campusId) {
    const campus = await repository.findCampusById(schoolId, campusId);
    if (!campus) throw new AcademicContextError("Campus not found for this school.", 404);
  }

  const academicSession = await repository.findSessionForTermListing(
    schoolId,
    academicSessionId,
    campusId,
  );
  if (!academicSession) {
    throw new AcademicContextError(
      "Academic session not found or unavailable for this school or campus.",
      404,
    );
  }

  const terms = await repository.listTermsForAcademicSession(academicSessionId);
  return { academicSession, terms };
}

/** Ensures a resolved period is eligible for writes. Historical context remains readable. */
export function assertAcademicContextWritable(
  context: AcademicContext,
  options: { requireTerm?: boolean } = {},
): void {
  if (context.campusIsActive === false) {
    throw new AcademicContextError("Records for an inactive campus are read-only.", 409);
  }
  if (!context.academicSession.isActive) {
    throw new AcademicContextError(
      "The selected academic session is inactive and is available for historical viewing only.",
      409,
    );
  }
  if (options.requireTerm && !context.term) {
    throw new AcademicContextError("An academic term is required for this operation.");
  }
  if (context.term && !context.term.isActive) {
    throw new AcademicContextError(
      "The selected academic term is inactive and is available for historical viewing only.",
      409,
    );
  }
}

export function requireAcademicTerm(
  context: AcademicContext,
): AcademicTermContextRecord {
  if (!context.term) {
    throw new AcademicContextError("An academic term is required for this operation.");
  }
  return context.term;
}

