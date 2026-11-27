import * as repository from "./academic-class-subject.repository.js";

import type {
  AcademicClassSubjectListQuery,
  CreateAcademicClassSubjectInput,
  UpdateAcademicClassSubjectInput,
} from "./academic-class-subject.schema.js";

/* =========================================
   LIST
========================================= */

export async function listAcademicClassSubjects(
  schoolId: string,
  query: AcademicClassSubjectListQuery,
) {
  return repository.findMany(
    schoolId,
    query,
  );
}

/* =========================================
   GET BY ID
========================================= */

export async function getAcademicClassSubjectById(
  schoolId: string,
  id: string,
) {
  const classSubject =
    await repository.findById(
      schoolId,
      id,
    );

  if (!classSubject) {
    throw new Error(
      "Academic class subject not found.",
    );
  }

  return classSubject;
}

/* =========================================
   CREATE
========================================= */

export async function createAcademicClassSubject(
  schoolId: string,
  input: CreateAcademicClassSubjectInput,
) {
  /*
   * Verify class and subject concurrently.
   */
  const [
    academicClass,
    subject,
  ] = await Promise.all([
    repository.findClass(
      schoolId,
      input.classId,
    ),

    repository.findSubject(
      schoolId,
      input.subjectId,
    ),
  ]);

  /* -----------------------------------------
     VERIFY CLASS
  ----------------------------------------- */

  if (!academicClass) {
    throw new Error(
      "Academic class not found or does not belong to this school.",
    );
  }

  if (!academicClass.isActive) {
    throw new Error(
      "Cannot assign a subject to an inactive class.",
    );
  }

  /* -----------------------------------------
     VERIFY SUBJECT
  ----------------------------------------- */

  if (!subject) {
    throw new Error(
      "Academic subject not found or does not belong to this school.",
    );
  }

  if (!subject.isActive) {
    throw new Error(
      "Cannot assign an inactive subject.",
    );
  }

  /* -----------------------------------------
     CHECK EXISTING RELATIONSHIP
  ----------------------------------------- */

  const existing =
    await repository.findByClassAndSubject(
      schoolId,
      input.classId,
      input.subjectId,
    );

  if (existing) {
    if (
      existing.isActive &&
      !existing.isDeleted
    ) {
      throw new Error(
        "This subject is already assigned to this class.",
      );
    }

    /*
     * Reuse the existing relationship.
     * The database unique constraint prevents
     * creating another class-subject pair.
     */

    const reactivated =
      await repository.reactivateExisting(
        schoolId,
        existing.id,
        {
          isCompulsory: input.isCompulsory,
        },
      );

    if (!reactivated) {
      throw new Error(
        "The existing class-subject relationship could not be reactivated.",
      );
    }

    return reactivated;
  }

  /* -----------------------------------------
     CREATE RELATIONSHIP
  ----------------------------------------- */

  return repository.create(
    schoolId,
    input,
  );
}

/* =========================================
   UPDATE
========================================= */

export async function updateAcademicClassSubject(
  schoolId: string,
  id: string,
  input: UpdateAcademicClassSubjectInput,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic class subject not found.",
    );
  }

  const updated =
    await repository.update(
      schoolId,
      id,
      input,
    );

  if (!updated) {
    throw new Error(
      "Academic class subject could not be updated.",
    );
  }

  return updated;
}

/* =========================================
   DEACTIVATE
========================================= */

export async function deactivateAcademicClassSubject(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic class subject not found.",
    );
  }

  if (!existing.isActive) {
    throw new Error(
      "Academic class subject is already inactive.",
    );
  }

  const result =
    await repository.deactivate(
      schoolId,
      id,
    );

  if (result.count === 0) {
    throw new Error(
      "Academic class subject could not be deactivated.",
    );
  }

  return repository.findById(
    schoolId,
    id,
  );
}

/* =========================================
   REACTIVATE
========================================= */

export async function reactivateAcademicClassSubject(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic class subject not found.",
    );
  }

  if (existing.isActive) {
    throw new Error(
      "Academic class subject is already active.",
    );
  }

  /* -----------------------------------------
     VERIFY CLASS
  ----------------------------------------- */

  const academicClass =
    await repository.findClass(
      schoolId,
      existing.classId,
    );

  if (!academicClass) {
    throw new Error(
      "Parent academic class not found.",
    );
  }

  if (!academicClass.isActive) {
    throw new Error(
      "Cannot reactivate a subject assignment under an inactive class.",
    );
  }

  /* -----------------------------------------
     VERIFY SUBJECT
  ----------------------------------------- */

  const subject =
    await repository.findSubject(
      schoolId,
      existing.subjectId,
    );

  if (!subject) {
    throw new Error(
      "Parent academic subject not found.",
    );
  }

  if (!subject.isActive) {
    throw new Error(
      "Cannot reactivate an assignment for an inactive subject.",
    );
  }

  /* -----------------------------------------
     REACTIVATE
  ----------------------------------------- */

  const result =
    await repository.reactivate(
      schoolId,
      id,
    );

  if (result.count === 0) {
    throw new Error(
      "Academic class subject could not be reactivated.",
    );
  }

  return repository.findById(
    schoolId,
    id,
  );
}