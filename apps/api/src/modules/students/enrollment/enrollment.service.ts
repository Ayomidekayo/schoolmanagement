// import * as enrollmentRepository from "./enrollment.repository.js";

// import {
//   resolveAcademicContext,
//   requireAcademicTerm,
// } from "../../academics/academic-context/academic-context.service.js";

// import type {
//   ChangeEnrollmentInput,
//   CreateEnrollmentInput,
//   EnrollmentListQuery,
//   UpdateEnrollmentInput,
// } from "./enrollment.schema.js";

// // ============================================================
// // HELPERS
// // ============================================================

// function isUniqueConstraintError(
//   error: unknown,
// ): boolean {
//   return (
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     error.code === "P2002"
//   );
// }

// // ============================================================
// // CREATE ENROLLMENT
// // ============================================================

// export async function createEnrollment(
//   schoolId: string,
//   input: CreateEnrollmentInput,
// ) {
//   // ----------------------------------------------------------
//   // 1. RESOLVE CURRENT ACADEMIC CONTEXT
//   // ----------------------------------------------------------

//   const academicContext =
//     await resolveAcademicContext({
//       schoolId,
//       requireTerm: true,
//     });

//   const currentTerm =
//     requireAcademicTerm(academicContext);

//   // ----------------------------------------------------------
//   // 2. VALIDATE STUDENT
//   // ----------------------------------------------------------

//   const student =
//     await enrollmentRepository.findStudent(
//       schoolId,
//       input.studentId,
//     );

//   if (!student) {
//     throw new Error("Student not found");
//   }

//   if (student.status !== "ACTIVE") {
//     throw new Error(
//       "Cannot enrol an inactive student",
//     );
//   }

//   // ----------------------------------------------------------
//   // 3. VALIDATE CLASS, SECTION AND PROGRAM
//   // ----------------------------------------------------------

//   const [academicClass, section, program] =
//     await Promise.all([
//       enrollmentRepository.findClass(
//         schoolId,
//         input.classId,
//       ),

//       enrollmentRepository.findSection(
//         schoolId,
//         input.classId,
//         input.sectionId,
//       ),

//       input.programId
//         ? enrollmentRepository.findProgram(
//             schoolId,
//             input.programId,
//           )
//         : Promise.resolve(null),
//     ]);

//   if (!academicClass) {
//     throw new Error(
//       "Class not found or inactive",
//     );
//   }

//   if (!section) {
//     throw new Error(
//       "Section does not belong to the selected class or is inactive",
//     );
//   }

//   if (input.programId && !program) {
//     throw new Error(
//       "Program not found or inactive",
//     );
//   }

//   // ----------------------------------------------------------
//   // 4. CHECK EXISTING ENROLLMENT
//   // ----------------------------------------------------------

//   const existingEnrollment =
//     await enrollmentRepository.findExistingEnrollment(
//       input.studentId,
//       academicContext.academicSessionId,
//       currentTerm.id,
//     );

//   if (existingEnrollment) {
//     throw new Error(
//       "Student already has an enrollment for the current academic period",
//     );
//   }

//   // ----------------------------------------------------------
//   // 5. CREATE ACTIVE ENROLLMENT
//   // ----------------------------------------------------------

//   try {
//     return await enrollmentRepository.create({
//       ...input,

//       academicSessionId:
//         academicContext.academicSessionId,

//       termId: currentTerm.id,
//     });
//   } catch (error) {
//     if (isUniqueConstraintError(error)) {
//       throw new Error(
//         "Student already has an enrollment for the current academic period",
//       );
//     }

//     throw error;
//   }
// }

// // ============================================================
// // GET ENROLLMENTS
// // ============================================================

// export async function getEnrollments(
//   schoolId: string,
//   filters: EnrollmentListQuery,
// ) {
//   // ----------------------------------------------------------
//   // 1. RESOLVE ACADEMIC CONTEXT
//   // ----------------------------------------------------------

//   const academicContext =
//     await resolveAcademicContext({
//       schoolId,

//       ...(filters.academicSessionId
//         ? {
//             academicSessionId:
//               filters.academicSessionId,
//           }
//         : {}),

//       ...(filters.termId
//         ? {
//             termId: filters.termId,
//           }
//         : {}),

//       requireTerm: true,
//     });

//   const currentTerm =
//     requireAcademicTerm(academicContext);

//   // ----------------------------------------------------------
//   // 2. FILTER ENROLLMENTS
//   // ----------------------------------------------------------

//   const result =
//     await enrollmentRepository.findMany(
//       schoolId,
//       {
//         ...filters,

//         academicSessionId:
//           academicContext.academicSessionId,

//         termId: currentTerm.id,
//       },
//     );

//   return {
//     ...result,

//     academicContext: {
//       academicSessionId:
//         academicContext.academicSessionId,

//       academicSessionName:
//         academicContext.academicSessionName,

//       termId: currentTerm.id,

//       termName: currentTerm.name,

//       campusId: academicContext.campusId,
//     },
//   };
// }

// // ============================================================
// // GET ENROLLMENT BY ID
// // ============================================================

// export async function getEnrollmentById(
//   schoolId: string,
//   enrollmentId: string,
// ) {
//   return enrollmentRepository.findById(
//     schoolId,
//     enrollmentId,
//   );
// }

// // ============================================================
// // UPDATE ENROLLMENT
// // ============================================================

// export async function updateEnrollment(
//   schoolId: string,
//   enrollmentId: string,
//   input: UpdateEnrollmentInput,
// ) {
//   const existing =
//     await enrollmentRepository.findById(
//       schoolId,
//       enrollmentId,
//     );

//   if (!existing) {
//     throw new Error("Enrollment not found");
//   }

//   const classId =
//     input.classId ?? existing.classId;

//   const sectionId =
//     input.sectionId ?? existing.sectionId;

//   // Validate class and section together.
//   const [academicClass, section] =
//     await Promise.all([
//       enrollmentRepository.findClass(
//         schoolId,
//         classId,
//       ),

//       enrollmentRepository.findSection(
//         schoolId,
//         classId,
//         sectionId,
//       ),
//     ]);

//   if (!academicClass) {
//     throw new Error("Class not found");
//   }

//   if (!section) {
//     throw new Error(
//       "Section does not belong to the selected class",
//     );
//   }

//   const targetTermId =
//     input.termId !== undefined
//       ? input.termId
//       : existing.termId;

//   if (targetTermId) {
//     const term =
//       await enrollmentRepository.findTerm(
//         schoolId,
//         existing.academicSessionId,
//         targetTermId,
//       );

//     if (!term) {
//       throw new Error(
//         "Term does not belong to the selected academic session",
//       );
//     }
//   }

//   const targetProgramId =
//     input.programId !== undefined
//       ? input.programId
//       : existing.programId;

//   if (targetProgramId) {
//     const program =
//       await enrollmentRepository.findProgram(
//         schoolId,
//         targetProgramId,
//       );

//     if (!program) {
//       throw new Error(
//         "Program not found or inactive",
//       );
//     }
//   }

//   // Prevent duplicate student enrollment in the same period.
//   const duplicate =
//     await enrollmentRepository.findExistingEnrollment(
//       existing.studentId,
//       existing.academicSessionId,
//       targetTermId,
//     );

//   if (
//     duplicate &&
//     duplicate.id !== enrollmentId
//   ) {
//     throw new Error(
//       "Student already has an enrollment for this academic period",
//     );
//   }

//   return enrollmentRepository.update(
//     schoolId,
//     enrollmentId,
//     input,
//   );
// }

// // ============================================================
// // DEACTIVATE ENROLLMENT
// // ============================================================

// export async function deactivateEnrollment(
//   schoolId: string,
//   enrollmentId: string,
// ) {
//   const existing =
//     await enrollmentRepository.findById(
//       schoolId,
//       enrollmentId,
//     );

//   if (!existing) {
//     throw new Error("Enrollment not found");
//   }

//   const success =
//     await enrollmentRepository.deactivate(
//       schoolId,
//       enrollmentId,
//     );

//   if (!success) {
//     throw new Error(
//       "Enrollment could not be withdrawn",
//     );
//   }

//   return enrollmentRepository.findById(
//     schoolId,
//     enrollmentId,
//   );
// }

// // ============================================================
// // CHANGE ENROLLMENT / PLACEMENT
// // ============================================================

// export async function changeEnrollment(
//   schoolId: string,
//   enrollmentId: string,
//   input: ChangeEnrollmentInput,
// ) {
//   const existing =
//     await enrollmentRepository.findById(
//       schoolId,
//       enrollmentId,
//     );

//   if (!existing) {
//     throw new Error("Enrollment not found");
//   }

//   if (existing.status !== "ACTIVE") {
//     throw new Error(
//       "Only active enrollment can be changed",
//     );
//   }

//   // ----------------------------------------------------------
//   // 1. VALIDATE TARGET ACADEMIC CONTEXT
//   // ----------------------------------------------------------

//   const academicContext =
//     await resolveAcademicContext({
//       schoolId,
//       academicSessionId:
//         input.academicSessionId,
//       termId: input.termId,
//       requireTerm: true,
//     });

//   const targetTerm =
//     requireAcademicTerm(academicContext);

//   if (!academicContext.academicSession.isActive) {
//     throw new Error(
//       "Cannot move a student into an inactive academic session",
//     );
//   }

//   if (!targetTerm.isActive) {
//     throw new Error(
//       "Cannot move a student into an inactive term",
//     );
//   }

//   // ----------------------------------------------------------
//   // 2. VALIDATE CLASS AND SECTION
//   // ----------------------------------------------------------

//   const [academicClass, section, program] =
//     await Promise.all([
//       enrollmentRepository.findClass(
//         schoolId,
//         input.classId,
//       ),

//       enrollmentRepository.findSection(
//         schoolId,
//         input.classId,
//         input.sectionId,
//       ),

//       input.programId
//         ? enrollmentRepository.findProgram(
//             schoolId,
//             input.programId,
//           )
//         : Promise.resolve(null),
//     ]);

//   if (!academicClass) {
//     throw new Error("Class not found");
//   }

//   if (!section) {
//     throw new Error(
//       "Section does not belong to the selected class",
//     );
//   }

//   if (input.programId && !program) {
//     throw new Error(
//       "Program not found or inactive",
//     );
//   }

//   // ----------------------------------------------------------
//   // 3. PREVENT DUPLICATE ENROLLMENT
//   // ----------------------------------------------------------

//   const duplicate =
//     await enrollmentRepository.findExistingEnrollment(
//       existing.studentId,
//       academicContext.academicSessionId,
//       targetTerm.id,
//     );

//   if (
//     duplicate &&
//     duplicate.id !== enrollmentId
//   ) {
//     throw new Error(
//       "Student already has an enrollment for the selected academic period",
//     );
//   }

//   // ----------------------------------------------------------
//   // 4. CHANGE PLACEMENT
//   // ----------------------------------------------------------

//   return enrollmentRepository.changePlacement(
//     schoolId,
//     enrollmentId,
//     {
//       ...input,

//       academicSessionId:
//         academicContext.academicSessionId,

//       termId: targetTerm.id,
//     },
//   );
// }

import * as enrollmentRepository from "./enrollment.repository.js";

import {
  resolveAcademicContext,
  requireAcademicTerm,
} from "../../academics/academic-context/academic-context.service.js";

import type {
  ChangeEnrollmentInput,
  CreateEnrollmentInput,
  EnrollmentListQuery,
  UpdateEnrollmentInput,
} from "./enrollment.schema.js";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

/**
 * Server-side enforcement for the Program/ProgramClass model.
 * A supplied program must be enabled for the school and mapped to
 * the exact target class. A null program is valid because departments
 * are optional for schools/classes that do not use this feature.
 */
async function validateProgramForClass(
  schoolId: string,
  classId: string,
  programId: string | null | undefined,
) {
  if (!programId) return;

  const configuration =
    await enrollmentRepository.findProgramConfiguration(schoolId);

  if (!configuration?.programEnabled) {
    throw new Error(
      "Academic departments are not enabled for this school",
    );
  }

  const program = await enrollmentRepository.findProgram(
    schoolId,
    programId,
  );

  if (!program) {
    throw new Error("Department/program not found or inactive");
  }

  const mapping =
    await enrollmentRepository.findProgramClassMapping(
      schoolId,
      programId,
      classId,
    );

  if (!mapping) {
    throw new Error(
      "The selected department/program is not available for this class",
    );
  }
}

// ============================================================
// CREATE ENROLLMENT
// ============================================================

export async function createEnrollment(
  schoolId: string,
  input: CreateEnrollmentInput,
) {
  const academicContext = await resolveAcademicContext({
    schoolId,
    requireTerm: true,
  });

  const currentTerm = requireAcademicTerm(academicContext);

  const student = await enrollmentRepository.findStudent(
    schoolId,
    input.studentId,
  );

  if (!student) {
    throw new Error("Student not found");
  }

  if (student.status !== "ACTIVE") {
    throw new Error("Cannot enrol an inactive student");
  }

  const [academicClass, section] = await Promise.all([
    enrollmentRepository.findClass(schoolId, input.classId),
    enrollmentRepository.findSection(
      schoolId,
      input.classId,
      input.sectionId,
    ),
  ]);

  if (!academicClass) {
    throw new Error("Class not found or inactive");
  }

  if (!section) {
    throw new Error(
      "Section does not belong to the selected class or is inactive",
    );
  }

  await validateProgramForClass(
    schoolId,
    input.classId,
    input.programId,
  );

  // Check for any record, not only ACTIVE records. The database's
  // unique(studentId, academicSessionId, termId) constraint applies
  // regardless of the enrollment status.
  const existingEnrollment =
    await enrollmentRepository.findExistingEnrollment(
      input.studentId,
      academicContext.academicSessionId,
      currentTerm.id,
    );

  if (existingEnrollment) {
    throw new Error(
      `A ${existingEnrollment.status.toLowerCase()} enrollment record already exists for this student in the current academic period. Review that record instead of creating a duplicate.`,
    );
  }

  try {
    return await enrollmentRepository.create({
      ...input,
      academicSessionId: academicContext.academicSessionId,
      termId: currentTerm.id,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new Error(
        "Student already has an enrollment for the current academic period",
      );
    }
    throw error;
  }
}

// ============================================================
// GET ENROLLMENTS
// ============================================================

export async function getEnrollments(
  schoolId: string,
  filters: EnrollmentListQuery,
) {
  const academicContext = await resolveAcademicContext({
    schoolId,
    ...(filters.academicSessionId
      ? { academicSessionId: filters.academicSessionId }
      : {}),
    ...(filters.termId ? { termId: filters.termId } : {}),
    requireTerm: true,
  });

  const currentTerm = requireAcademicTerm(academicContext);

  const result = await enrollmentRepository.findMany(schoolId, {
    ...filters,
    academicSessionId: academicContext.academicSessionId,
    termId: currentTerm.id,
  });

  return {
    ...result,
    academicContext: {
      academicSessionId: academicContext.academicSessionId,
      academicSessionName: academicContext.academicSessionName,
      termId: currentTerm.id,
      termName: currentTerm.name,
      campusId: academicContext.campusId ?? null,
    },
  };
}

// ============================================================
// GET ENROLLMENT BY ID
// ============================================================

export async function getEnrollmentById(
  schoolId: string,
  enrollmentId: string,
) {
  return enrollmentRepository.findById(schoolId, enrollmentId);
}

// ============================================================
// UPDATE ENROLLMENT - SAME ACADEMIC PERIOD
// ============================================================

export async function updateEnrollment(
  schoolId: string,
  enrollmentId: string,
  input: UpdateEnrollmentInput,
) {
  const existing = await enrollmentRepository.findById(
    schoolId,
    enrollmentId,
  );

  if (!existing) {
    throw new Error("Enrollment not found");
  }

  if (existing.status !== "ACTIVE") {
    throw new Error(
      "Only an active enrollment can be edited. Review the enrollment status before proceeding.",
    );
  }

  const classId = input.classId ?? existing.classId;
  const sectionId = input.sectionId ?? existing.sectionId;

  const [academicClass, section] = await Promise.all([
    enrollmentRepository.findClass(schoolId, classId),
    enrollmentRepository.findSection(schoolId, classId, sectionId),
  ]);

  if (!academicClass) {
    throw new Error("Class not found or inactive");
  }

  if (!section) {
    throw new Error(
      "Section does not belong to the selected class or is inactive",
    );
  }

  const targetProgramId =
    input.programId !== undefined
      ? input.programId
      : existing.programId;

  // If the UI explicitly sends programId (including null), honor it.
  // If class is changed, revalidate the retained program against that class.
  if (
    input.programId !== undefined ||
    (classId !== existing.classId && targetProgramId)
  ) {
    await validateProgramForClass(
      schoolId,
      classId,
      targetProgramId,
    );
  }

  // The enrollment's session and term are deliberately immutable here.
  // The current row is updated, so the uniqueness constraint is preserved.
  return enrollmentRepository.update(
    schoolId,
    enrollmentId,
    {
      ...input,
      ...(input.classId !== undefined ? { classId } : {}),
      ...(input.sectionId !== undefined ? { sectionId } : {}),
    },
  );
}

// ============================================================
// DEACTIVATE ENROLLMENT
// ============================================================

export async function deactivateEnrollment(
  schoolId: string,
  enrollmentId: string,
) {
  const existing = await enrollmentRepository.findById(
    schoolId,
    enrollmentId,
  );

  if (!existing) {
    throw new Error("Enrollment not found");
  }

  if (existing.status !== "ACTIVE") {
    throw new Error("Only an active enrollment can be withdrawn");
  }

  const success = await enrollmentRepository.deactivate(
    schoolId,
    enrollmentId,
  );

  if (!success) {
    throw new Error("Enrollment could not be withdrawn");
  }

  return enrollmentRepository.findById(schoolId, enrollmentId);
}

// ============================================================
// CHANGE ENROLLMENT / ACADEMIC PERIOD
// ============================================================

export async function changeEnrollment(
  schoolId: string,
  enrollmentId: string,
  input: ChangeEnrollmentInput,
) {
  const existing = await enrollmentRepository.findById(
    schoolId,
    enrollmentId,
  );

  if (!existing) {
    throw new Error("Enrollment not found");
  }

  if (existing.status !== "ACTIVE") {
    throw new Error("Only an active enrollment can be changed");
  }

  const academicContext = await resolveAcademicContext({
    schoolId,
    academicSessionId: input.academicSessionId,
    termId: input.termId,
    requireTerm: true,
  });

  const targetTerm = requireAcademicTerm(academicContext);

  if (!academicContext.academicSession.isActive) {
    throw new Error(
      "Cannot move a student into an inactive academic session",
    );
  }

  if (!targetTerm.isActive) {
    throw new Error("Cannot move a student into an inactive term");
  }

  const [academicClass, section] = await Promise.all([
    enrollmentRepository.findClass(schoolId, input.classId),
    enrollmentRepository.findSection(
      schoolId,
      input.classId,
      input.sectionId,
    ),
  ]);

  if (!academicClass) {
    throw new Error("Class not found or inactive");
  }

  if (!section) {
    throw new Error(
      "Section does not belong to the selected class or is inactive",
    );
  }

  await validateProgramForClass(
    schoolId,
    input.classId,
    input.programId,
  );

  const duplicate =
    await enrollmentRepository.findExistingEnrollment(
      existing.studentId,
      academicContext.academicSessionId,
      targetTerm.id,
    );

  if (duplicate && duplicate.id !== enrollmentId) {
    throw new Error(
      "Student already has an enrollment record for the selected academic period",
    );
  }

  return enrollmentRepository.changePlacement(
    schoolId,
    enrollmentId,
    {
      ...input,
      academicSessionId: academicContext.academicSessionId,
      termId: targetTerm.id,
    },
  );
}
