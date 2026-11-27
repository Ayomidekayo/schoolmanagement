import { prisma } from "../../../database/prisma.js";
import * as repository from "./academic-session.repository.js";

import type {
  AcademicSessionListQuery,
  CreateAcademicSessionInput,
  CreateTermInput,
  UpdateAcademicSessionInput,
  UpdateTermInput,
} from "./academic-session.schema.js";

/**
 * ============================================================
 * SESSION
 * ============================================================
 */

export async function createAcademicSession(
  schoolId: string,
  input: CreateAcademicSessionInput,
) {
  // AcademicSession has a school-wide unique name constraint, so names remain
  // reserved even when an earlier session has been soft-deleted.
  const existing = await prisma.academicSession.findFirst({
    where: {
      schoolId,
      name: {
        equals: input.name.trim(),
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (existing) {
    throw new Error(`Academic session "${input.name}" already exists`);
  }

  // The repository validates campus ownership, dates and current-session
  // switching inside one transaction.
  return repository.createAcademicSession(schoolId, input);
}

export async function listAcademicSessions(
  schoolId: string,
  query: AcademicSessionListQuery,
) {
  return repository.findAcademicSessions(schoolId, query);
}

export async function getAcademicSessionById(
  schoolId: string,
  id: string,
) {
  const session = await repository.findAcademicSessionById(schoolId, id);

  if (!session) {
    throw new Error("Academic session not found");
  }

  return session;
}

export async function updateAcademicSession(
  schoolId: string,
  id: string,
  input: UpdateAcademicSessionInput,
) {
  const existing = await repository.findAcademicSessionById(schoolId, id);

  if (!existing) {
    throw new Error("Academic session not found");
  }

  if (
    input.name !== undefined &&
    input.name.trim().toLowerCase() !==
      existing.name.trim().toLowerCase()
  ) {
    const duplicate = await prisma.academicSession.findFirst({
      where: {
        schoolId,
        name: {
          equals: input.name.trim(),
          mode: "insensitive",
        },
        NOT: { id },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new Error(`Academic session "${input.name}" already exists`);
    }
  }

  if (input.isCurrent === false && existing.isCurrent) {
    throw new Error(
      "The current academic session cannot be unset. Set another session as current instead.",
    );
  }

  if (input.isActive === false && existing.isCurrent) {
    throw new Error(
      "The current academic session cannot be deactivated. Set another session as current first.",
    );
  }

  return repository.updateAcademicSession(schoolId, id, input);
}

export async function deleteAcademicSession(
  schoolId: string,
  id: string,
) {
  const session = await repository.findAcademicSessionById(schoolId, id);

  if (!session) {
    throw new Error("Academic session not found");
  }

  if (session.isCurrent) {
    throw new Error(
      "The current academic session cannot be deleted. Set another session as current first.",
    );
  }

  const enrollmentCount = await prisma.enrollment.count({
    where: {
      academicSessionId: id,
      isDeleted: false,
    },
  });

  if (enrollmentCount > 0) {
    throw new Error(
      "This academic session has student enrollments and cannot be deleted.",
    );
  }

  return repository.softDeleteAcademicSession(schoolId, id);
}

/**
 * ============================================================
 * TERMS
 * ============================================================
 */

export async function listTerms(
  schoolId: string,
  sessionId: string,
) {
  await getAcademicSessionById(schoolId, sessionId);
  return repository.findTermsBySessionId(schoolId, sessionId);
}

export async function createTerm(
  schoolId: string,
  sessionId: string,
  input: CreateTermInput,
) {
  // Tenant ownership, active-session validation, term dates, duplicate checks,
  // and current-term switching are all verified atomically in the repository.
  return repository.createTerm(schoolId, sessionId, input);
}

export async function updateTerm(
  schoolId: string,
  sessionId: string,
  termId: string,
  input: UpdateTermInput,
) {
  const existing = await repository.findTermById(
    schoolId,
    sessionId,
    termId,
  );

  if (!existing) {
    throw new Error("Term not found");
  }

  if (input.isCurrent === false && existing.isCurrent) {
    throw new Error(
      "The current term cannot be unset. Set another term as current instead.",
    );
  }

  return repository.updateTerm(schoolId, sessionId, termId, input);
}

export async function deleteTerm(
  schoolId: string,
  sessionId: string,
  termId: string,
) {
  const term = await repository.findTermById(
    schoolId,
    sessionId,
    termId,
  );

  if (!term) {
    throw new Error("Term not found");
  }

  if (term.isCurrent) {
    throw new Error(
      "The current term cannot be deleted. Set another term as current first.",
    );
  }

  const enrollmentCount = await prisma.enrollment.count({
    where: {
      academicSessionId: sessionId,
      termId,
      isDeleted: false,
    },
  });

  if (enrollmentCount > 0) {
    throw new Error(
      "This term has student enrollments and cannot be deleted.",
    );
  }

  return repository.softDeleteTerm(schoolId, sessionId, termId);
}
