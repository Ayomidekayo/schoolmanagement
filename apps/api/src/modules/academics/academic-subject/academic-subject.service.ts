import * as repository from "./academic-subject.repository.js";

import type {
  AcademicSubjectListQuery,
  CreateAcademicSubjectInput,
  UpdateAcademicSubjectInput,
} from "./academic-subject.schema.js";

/* =========================================
   CREATE SUBJECT
========================================= */

export async function createAcademicSubject(
  schoolId: string,
  input: CreateAcademicSubjectInput,
) {
  const name = input.name.trim();

  const code = input.code.trim().toUpperCase();

  const existing =
    await repository.findAcademicSubjectByCode(
      schoolId,
      code,
    );

  if (existing) {
    throw new Error(
      existing.isDeleted
        ? `A deleted subject already reserves the code "${code}".`
        : `Subject code "${code}" already exists.`,
    );
  }

  return repository.createAcademicSubject(
    schoolId,
    {
      ...input,
      name,
      code,
    },
  );
}

/* =========================================
   LIST SUBJECTS
========================================= */

export async function listAcademicSubjects(
  schoolId: string,
  query: AcademicSubjectListQuery,
) {
  return repository.findAcademicSubjects(
    schoolId,
    query,
  );
}

/* =========================================
   GET SUBJECT BY ID
========================================= */

export async function getAcademicSubjectById(
  schoolId: string,
  id: string,
) {
  const subject =
    await repository.findAcademicSubjectById(
      schoolId,
      id,
    );

  if (!subject) {
    throw new Error(
      "Academic subject not found.",
    );
  }

  return subject;
}

/* =========================================
   UPDATE SUBJECT
========================================= */

export async function updateAcademicSubject(
  schoolId: string,
  id: string,
  input: UpdateAcademicSubjectInput,
) {
  const existing =
    await repository.findAcademicSubjectById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic subject not found.",
    );
  }

  let normalizedInput: UpdateAcademicSubjectInput = {
    ...input,
  };

  if (input.name !== undefined) {
    normalizedInput = {
      ...normalizedInput,
      name: input.name.trim(),
    };
  }

  if (input.code !== undefined) {
    const code = input.code.trim().toUpperCase();

    const duplicate =
      await repository.findAcademicSubjectByCode(
        schoolId,
        code,
        id,
      );

    if (duplicate) {
      throw new Error(
        duplicate.isDeleted
          ? `A deleted subject already reserves the code "${code}".`
          : `Subject code "${code}" already exists.`,
      );
    }

    normalizedInput = {
      ...normalizedInput,
      code,
    };
  }

  const updated =
    await repository.updateAcademicSubject(
      schoolId,
      id,
      normalizedInput,
    );

  if (!updated) {
    throw new Error(
      "Academic subject could not be updated.",
    );
  }

  return updated;
}

/* =========================================
   DEACTIVATE SUBJECT
========================================= */

export async function deactivateAcademicSubject(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findAcademicSubjectById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic subject not found.",
    );
  }

  if (!existing.isActive) {
    throw new Error(
      "Subject is already inactive.",
    );
  }

  const success =
    await repository.deactivateAcademicSubject(
      schoolId,
      id,
    );

  if (!success) {
    throw new Error(
      "Subject could not be deactivated.",
    );
  }

  return repository.findAcademicSubjectById(
    schoolId,
    id,
  );
}

/* =========================================
   REACTIVATE SUBJECT
========================================= */

export async function reactivateAcademicSubject(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findAcademicSubjectById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic subject not found.",
    );
  }

  if (existing.isActive) {
    throw new Error(
      "Subject is already active.",
    );
  }

  const success =
    await repository.reactivateAcademicSubject(
      schoolId,
      id,
    );

  if (!success) {
    throw new Error(
      "Subject could not be reactivated.",
    );
  }

  return repository.findAcademicSubjectById(
    schoolId,
    id,
  );
}