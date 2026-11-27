

import * as repository from "./academic-context.repository.js";

import type {
  AcademicContext,
  AcademicSessionContextRecord,
  AcademicSessionWithTerms,
  AcademicTermContextRecord,
  ResolveAcademicContextInput,
} from "./academic-context.types.js";

export class AcademicContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AcademicContextError";
  }
}

function getCurrentTerm(
  session: AcademicSessionWithTerms,
): AcademicTermContextRecord | null {
  if (session.terms.length > 1) {
    throw new AcademicContextError(
      "Multiple current terms exist in this academic session",
    );
  }

  return session.terms[0] ?? null;
}

async function resolveCurrentSession(
  schoolId: string,
  campusId?: string,
): Promise<AcademicSessionWithTerms> {
  if (campusId !== undefined) {
    // One Prisma operation loads the campus and its campus-specific current
    // session + current term. The school-wide fallback is queried only when
    // that campus has no current session.
    const campus = await repository.findCampusWithCurrentSessions(
      schoolId,
      campusId,
    );

    if (!campus) {
      throw new AcademicContextError("Campus not found");
    }

    if (!campus.isActive) {
      throw new AcademicContextError(
        "The selected campus is inactive",
      );
    }

    if (campus.academicSessions.length > 1) {
      throw new AcademicContextError(
        "Multiple current academic sessions exist for this campus",
      );
    }

    const campusSession = campus.academicSessions[0];
    if (campusSession) {
      // Check term cardinality before returning the selected session.
      getCurrentTerm(campusSession);
      return campusSession;
    }

    const schoolWideSessions =
      await repository.findCurrentSchoolWideSessions(schoolId);

    if (schoolWideSessions.length > 1) {
      throw new AcademicContextError(
        "Multiple current school-wide academic sessions exist",
      );
    }

    const schoolWideSession = schoolWideSessions[0];
    if (schoolWideSession) {
      getCurrentTerm(schoolWideSession);
      return schoolWideSession;
    }

    throw new AcademicContextError(
      "No current academic session has been configured for this campus",
    );
  }

  const sessions = await repository.findCurrentSessions(schoolId);

  if (sessions.length === 0) {
    throw new AcademicContextError(
      "No current academic session has been configured",
    );
  }

  if (sessions.length > 1) {
    throw new AcademicContextError(
      "Multiple current academic sessions exist. Please select a campus.",
    );
  }

  const session = sessions[0]!;
  getCurrentTerm(session);
  return session;
}

export async function resolveAcademicContext(
  input: ResolveAcademicContextInput,
): Promise<AcademicContext> {
  const {
    schoolId,
    campusId,
    academicSessionId,
    termId,
    requireTerm = false,
  } = input;

  if (!schoolId?.trim()) {
    throw new AcademicContextError("School ID is required");
  }

  if (termId && !academicSessionId) {
    throw new AcademicContextError(
      "Academic session ID is required when selecting a term",
    );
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
      "Academic session not found or unavailable for this school or campus",
    );
  }

  const term = getCurrentOrExplicitTerm(
    selectedSession,
    Boolean(termId),
  );

  if (termId && !term) {
    throw new AcademicContextError(
      "Selected term does not belong to this academic session or is unavailable",
    );
  }

  if (requireTerm && !term) {
    throw new AcademicContextError(
      `No current term has been configured for ${selectedSession.name}`,
    );
  }

  const {
    terms: _terms,
    ...academicSession
  } = selectedSession;

  return {
    schoolId,
    campusId: campusId ?? selectedSession.campusId,
    academicSessionId: selectedSession.id,
    academicSessionName: selectedSession.name,
    academicSession: academicSession satisfies AcademicSessionContextRecord,
    termId: term?.id ?? null,
    termName: term?.name ?? null,
    term,
    isExplicitContext: Boolean(academicSessionId || termId),
  };
}

function getCurrentOrExplicitTerm(
  session: AcademicSessionWithTerms,
  isExplicitTerm: boolean,
): AcademicTermContextRecord | null {
  if (session.terms.length > 1) {
    throw new AcademicContextError(
      isExplicitTerm
        ? "Multiple records matched the selected academic term"
        : "Multiple current terms exist in this academic session",
    );
  }

  return session.terms[0] ?? null;
}

export function requireAcademicTerm(
  context: AcademicContext,
): AcademicTermContextRecord {
  if (!context.term) {
    throw new AcademicContextError(
      "An academic term is required for this operation",
    );
  }

  return context.term;
}
