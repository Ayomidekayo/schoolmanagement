import type {
  CreateStudentInput,
  StudentListQuery,
  StudentLookupQuery,
  UpdateStudentInput,
} from "./student.schema.js";

import * as studentRepository from "./student.repository.js";

import {
  resolveAcademicContext,
  requireAcademicTerm,
} from "../academics/academic-context/academic-context.service.js";

// ============================================================
// CREATE STUDENT
// ============================================================

export async function createStudent(
  schoolId: string,
  input: CreateStudentInput,
) {
  const existingStudent =
    await studentRepository.findByAdmissionNumber(
      schoolId,
      input.admissionNumber,
    );

  if (existingStudent) {
    throw new Error(
      "A student with this admission number already exists",
    );
  }

  return studentRepository.create(
    schoolId,
    input,
  );
}

// ============================================================
// GET STUDENTS
// ============================================================

export async function getStudents(
  schoolId: string,
  query: StudentListQuery,
  campusId?: string,
) {
  // ----------------------------------------------------------
  // 1. RESOLVE ACADEMIC CONTEXT
  // ----------------------------------------------------------

  const academicContext =
    await resolveAcademicContext({
      schoolId,

      ...(campusId
        ? { campusId }
        : {}),

      ...(query.academicSessionId
        ? {
            academicSessionId:
              query.academicSessionId,
          }
        : {}),

      ...(query.termId
        ? {
            termId: query.termId,
          }
        : {}),

      requireTerm: true,
    });

  // ----------------------------------------------------------
  // 2. REQUIRE A VALID TERM
  // ----------------------------------------------------------

  const currentTerm =
    requireAcademicTerm(academicContext);

  // ----------------------------------------------------------
  // 3. RETRIEVE STUDENTS FOR THE RESOLVED PERIOD
  // ----------------------------------------------------------

  const result =
    await studentRepository.findMany(
      schoolId,
      {
        ...query,

        academicSessionId:
          academicContext.academicSessionId,

        termId:
          currentTerm.id,
      },
    );

  // ----------------------------------------------------------
  // 4. RETURN STUDENTS + ACADEMIC CONTEXT
  // ----------------------------------------------------------

  return {
    items: result.students,

    academicContext: {
      academicSessionId:
        academicContext.academicSessionId,

      academicSessionName:
        academicContext.academicSessionName,

      termId: currentTerm.id,

      termName: currentTerm.name,

      campusId:
        academicContext.campusId,
    },

    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };
}

// ============================================================
// GET STUDENT BY ID
// ============================================================

export async function getStudentById(
  schoolId: string,
  studentId: string,
) {
  return studentRepository.findById(
    schoolId,
    studentId,
  );
}

// ============================================================
// UPDATE STUDENT
// ============================================================

export async function updateStudent(
  schoolId: string,
  studentId: string,
  input: UpdateStudentInput,
) {
  const existingStudent =
    await studentRepository.findById(
      schoolId,
      studentId,
    );

  if (!existingStudent) {
    throw new Error("Student not found");
  }

  if (
    input.admissionNumber &&
    input.admissionNumber !==
      existingStudent.admissionNumber
  ) {
    const duplicate =
      await studentRepository.findByAdmissionNumber(
        schoolId,
        input.admissionNumber,
      );

    if (duplicate) {
      throw new Error(
        "A student with this admission number already exists",
      );
    }
  }

  const updatedStudent =
    await studentRepository.update(
      schoolId,
      studentId,
      input,
    );

  if (!updatedStudent) {
    throw new Error(
      "Student could not be updated",
    );
  }

  return updatedStudent;
}

// ============================================================
// DEACTIVATE STUDENT
// ============================================================

export async function deactivateStudent(
  schoolId: string,
  studentId: string,
) {
  const existingStudent =
    await studentRepository.findById(
      schoolId,
      studentId,
    );

  if (!existingStudent) {
    throw new Error("Student not found");
  }

  const success =
    await studentRepository.deactivate(
      schoolId,
      studentId,
    );

  if (!success) {
    throw new Error(
      "Student could not be deactivated",
    );
  }

  return studentRepository.findById(
    schoolId,
    studentId,
  );
}

// ============================================================
// ACTIVATE STUDENT
// ============================================================

export async function activateStudent(
  schoolId: string,
  studentId: string,
) {
  const existingStudent =
    await studentRepository.findById(
      schoolId,
      studentId,
    );

  if (!existingStudent) {
    throw new Error("Student not found");
  }

  const success =
    await studentRepository.activate(
      schoolId,
      studentId,
    );

  if (!success) {
    throw new Error(
      "Student could not be activated",
    );
  }

  return studentRepository.findById(
    schoolId,
    studentId,
  );
}

// ============================================================
// LOOKUP STUDENTS
// ============================================================

// ============================================================
// LOOKUP STUDENTS FOR INVITATIONS
// ============================================================

export async function lookupStudents(
  schoolId: string,
  query: StudentLookupQuery,
) {
  // 1. Resolve the school's active academic context.
  const academicContext = await resolveAcademicContext({
    schoolId,

    ...(query.academicSessionId
      ? { academicSessionId: query.academicSessionId }
      : {}),

    ...(query.termId
      ? { termId: query.termId }
      : {}),

    requireTerm: true,
  });

  // 2. Require a valid term.
  const currentTerm = requireAcademicTerm(academicContext);

  // 3. Retrieve eligible students from existing enrolments.
  const result = await studentRepository.findStudentsForLookup(
    schoolId,
    {
      ...query,
      academicSessionId: academicContext.academicSessionId,
      termId: currentTerm.id,
    },
  );

  // 4. Return recipients and their invitation eligibility information.
  return {
    items: result.students.map((student) => {
      const { invitations, ...studentDetails } = student;

      return {
        ...studentDetails,
        pendingInvitation: invitations[0] ?? null,
      };
    }),

    academicContext: {
      academicSessionId: academicContext.academicSessionId,
      academicSessionName: academicContext.academicSessionName,
      termId: currentTerm.id,
      termName: currentTerm.name,
      campusId: academicContext.campusId,
    },

    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };
}