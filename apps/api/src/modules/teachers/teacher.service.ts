import * as repository from "./teacher.repository.js";

import type {
  TeacherListQuery,
  TeacherLookupQuery,
} from "./teacher.schema.js";

/* =========================================
   LIST TEACHERS
========================================= */

export async function listTeachers(
  schoolId: string,
  query: TeacherListQuery,
) {
  return repository.findTeachers(
    schoolId,
    query,
  );
}

/* =========================================
   GET TEACHER BY ID
========================================= */

export async function getTeacherById(
  schoolId: string,
  id: string,
) {
  const teacher =
    await repository.findTeacherById(
      schoolId,
      id,
    );

  if (!teacher) {
    throw new Error("Teacher not found.");
  }

  return teacher;
}

/* =========================================
   TEACHER LOOKUP
========================================= */

export async function lookupTeachers(
  schoolId: string,
  query: TeacherLookupQuery,
) {
  return repository.findTeachersForLookup(
    schoolId,
    query,
  );
}