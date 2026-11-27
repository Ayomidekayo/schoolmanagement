import * as termRepository from "./academic-term.repository.js";

import type {
  CreateTermInput,
  UpdateTermInput,
} from "./academic-term.schema.js";

/* =========================================
   CREATE TERM
========================================= */

export async function createTerm(
  schoolId: string,
  input: CreateTermInput,
) {
  const session =
    await termRepository.findAcademicSessionById(
      schoolId,
      input.academicSessionId,
    );

  if (!session) {
    throw new Error(
      "Academic session not found.",
    );
  }

  const name = input.name.trim();

  /*
   * Validate dates.
   */

  if (
    input.startDate &&
    input.endDate &&
    input.endDate <= input.startDate
  ) {
    throw new Error(
      "Term end date must be after start date.",
    );
  }

  if (
    input.startDate &&
    session.startDate &&
    input.startDate < session.startDate
  ) {
    throw new Error(
      "Term start date cannot be before the academic session start date.",
    );
  }

  if (
    input.endDate &&
    session.endDate &&
    input.endDate > session.endDate
  ) {
    throw new Error(
      "Term end date cannot be after the academic session end date.",
    );
  }

  /*
   * Check duplicate name.
   */

  const existingName =
    await termRepository.findByName(
      schoolId,
      input.academicSessionId,
      name,
    );

  if (existingName) {
    throw new Error(
      "A term with this name already exists in this academic session.",
    );
  }

  /*
   * Check duplicate sequence.
   */

  const existingSequence =
    await termRepository.findBySequence(
      schoolId,
      input.academicSessionId,
      input.sequence,
    );

  if (existingSequence) {
    throw new Error(
      "A term with this sequence already exists in this academic session.",
    );
  }

  /*
   * Repository handles creating the term and
   * switching the current term atomically.
   */

  return termRepository.createTerm(
    schoolId,
    {
      academicSessionId: input.academicSessionId,
      name,
      startDate: input.startDate ?? null,
      endDate: input.endDate ?? null,
      sequence: input.sequence,
      isCurrent: input.isCurrent ?? false,
    },
  );
}

/* =========================================
   GET TERMS
========================================= */

export async function getTerms(
  schoolId: string,
  academicSessionId: string,
) {
  const session =
    await termRepository.findAcademicSessionById(
      schoolId,
      academicSessionId,
    );

  if (!session) {
    throw new Error(
      "Academic session not found.",
    );
  }

  return termRepository.findTermsBySession(
    schoolId,
    academicSessionId,
  );
}

/* =========================================
   GET TERM BY ID
========================================= */

export async function getTermById(
  schoolId: string,
  termId: string,
) {
  const term =
    await termRepository.findTermById(
      schoolId,
      termId,
    );

  if (!term) {
    throw new Error("Term not found.");
  }

  return term;
}

/* =========================================
   UPDATE TERM
========================================= */

export async function updateTerm(
  schoolId: string,
  termId: string,
  input: UpdateTermInput,
) {
  const existing =
    await termRepository.findTermById(
      schoolId,
      termId,
    );

  if (!existing) {
    throw new Error("Term not found.");
  }

  /*
   * Determine final date values.
   */

  const startDate =
    input.startDate !== undefined
      ? input.startDate
      : existing.startDate;

  const endDate =
    input.endDate !== undefined
      ? input.endDate
      : existing.endDate;

  /*
   * Validate date range.
   */

  if (
    startDate &&
    endDate &&
    endDate <= startDate
  ) {
    throw new Error(
      "Term end date must be after start date.",
    );
  }

  const session = existing.academicSession;

  if (
    startDate &&
    session.startDate &&
    startDate < session.startDate
  ) {
    throw new Error(
      "Term start date cannot be before the academic session start date.",
    );
  }

  if (
    endDate &&
    session.endDate &&
    endDate > session.endDate
  ) {
    throw new Error(
      "Term end date cannot be after the academic session end date.",
    );
  }

  /*
   * Normalize name.
   */

  const name =
    input.name !== undefined
      ? input.name.trim()
      : existing.name;

  /*
   * Check duplicate name.
   */

  if (input.name !== undefined) {
    const duplicateName =
      await termRepository.findByName(
        schoolId,
        existing.academicSessionId,
        name,
        termId,
      );

    if (duplicateName) {
      throw new Error(
        "A term with this name already exists in this academic session.",
      );
    }
  }

  /*
   * Check duplicate sequence.
   */

  if (
    input.sequence !== undefined &&
    input.sequence !== existing.sequence
  ) {
    const duplicateSequence =
      await termRepository.findBySequence(
        schoolId,
        existing.academicSessionId,
        input.sequence,
        termId,
      );

    if (duplicateSequence) {
      throw new Error(
        "A term with this sequence already exists in this academic session.",
      );
    }
  }

  /*
   * An inactive term cannot become current.
   */

  if (
    input.isCurrent === true &&
    !existing.isActive
  ) {
    throw new Error(
      "Reactivate the term before setting it as current.",
    );
  }

  /*
   * Repository handles current-term switching
   * and updating atomically.
   */

  const updated = await termRepository.updateTerm(
    schoolId,
    termId,
    {
      ...(input.name !== undefined && {
        name,
      }),

      ...(input.startDate !== undefined && {
        startDate: input.startDate,
      }),

      ...(input.endDate !== undefined && {
        endDate: input.endDate,
      }),

      ...(input.sequence !== undefined && {
        sequence: input.sequence,
      }),

      ...(input.isCurrent !== undefined && {
        isCurrent: input.isCurrent,
      }),
    },
  );

  if (!updated) {
    throw new Error(
      "Term could not be updated.",
    );
  }

  return updated;
}

/* =========================================
   DEACTIVATE TERM
========================================= */

export async function deactivateTerm(
  schoolId: string,
  termId: string,
) {
  const existing =
    await termRepository.findTermById(
      schoolId,
      termId,
    );

  if (!existing) {
    throw new Error("Term not found.");
  }

  if (!existing.isActive) {
    throw new Error(
      "Term is already inactive.",
    );
  }

  const success =
    await termRepository.deactivateTerm(
      schoolId,
      termId,
    );

  if (!success) {
    throw new Error(
      "Term could not be deactivated.",
    );
  }

  return {
    message: "Term deactivated successfully.",
  };
}