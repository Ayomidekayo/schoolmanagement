// import * as repository from "./exams.repository.js";
// import * as publicationService from "../exam-publication/exam-publication.service.js";
// import type {
//   AssignExamSubjectInput,
//   CreateExamInput,
//   ExamListQuery,
//   UpdateExamInput,
//   UpdateExamSubjectInput,
// } from "./exams.types.js";

// export type ExamServiceErrorCode =
//   | "EXAM_NOT_FOUND"
//   | "EXAM_SUBJECT_NOT_FOUND"
//   | "FORBIDDEN"
//   | "EXAM_SUBJECT_CONFLICT"
//   | "VALIDATION_ERROR"
//   | "DATABASE_UNAVAILABLE"
//   | "DATABASE_ERROR";

// /**
//  * A safe, user-facing examination error. Controllers should return its
//  * message to the teacher and must not expose raw Prisma/stack details.
//  */
// export class ExamServiceError extends Error {
//   constructor(
//     message: string,
//     public readonly statusCode: number,
//     public readonly code: ExamServiceErrorCode,
//   ) {
//     super(message);
//     this.name = "ExamServiceError";
//     Object.setPrototypeOf(this, new.target.prototype);
//   }
// }

// function getPrismaCode(error: unknown): string | null {
//   if (typeof error !== "object" || error === null || !("code" in error)) {
//     return null;
//   }

//   const code = (error as { code?: unknown }).code;
//   return typeof code === "string" && /^P\d{4}$/.test(code) ? code : null;
// }

// function isPrismaError(error: unknown): boolean {
//   if (typeof error !== "object" || error === null) return false;
//   const name = "name" in error ? String((error as { name?: unknown }).name ?? "") : "";
//   return name.startsWith("Prisma") || getPrismaCode(error) !== null;
// }

// function normalizeExamSubjectUpdateError(error: unknown): ExamServiceError {
//   if (error instanceof ExamServiceError) return error;

//   const prismaCode = getPrismaCode(error);
//   if (isPrismaError(error)) {
//     if (prismaCode === "P2025") {
//       return new ExamServiceError(
//         "The examination or subject paper could not be found. Refresh the page and try again.",
//         404,
//         "EXAM_SUBJECT_NOT_FOUND",
//       );
//     }

//     if (prismaCode === "P2002" || prismaCode === "P2003") {
//       return new ExamServiceError(
//         "This change conflicts with an existing examination record. Refresh the page and review the subject settings.",
//         409,
//         "EXAM_SUBJECT_CONFLICT",
//       );
//     }

//     if (prismaCode === "P2024" || prismaCode === "P2028" || prismaCode === "P1001" || prismaCode === "P1002") {
//       return new ExamServiceError(
//         "The database is temporarily busy and could not save this subject paper. Please try again.",
//         503,
//         "DATABASE_UNAVAILABLE",
//       );
//     }

//     return new ExamServiceError(
//       "We could not save this subject paper because of a database error. Please try again. Contact your school administrator if the problem continues.",
//       500,
//       "DATABASE_ERROR",
//     );
//   }

//   // Repository and access-policy validation failures are intentionally
//   // ordinary Error instances with messages written for school staff.
//   if (error instanceof Error && error.name === "Error" && error.message.trim()) {
//     const message = error.message.trim();

//     if (/examination( or subject paper)? not found|subject not found|could not be found/i.test(message)) {
//       return new ExamServiceError(message, 404, "EXAM_SUBJECT_NOT_FOUND");
//     }

//     if (/not authorized|not permitted|permission|must be assigned|must be the class teacher|active teacher profile|school administrator account/i.test(message)) {
//       return new ExamServiceError(message, 403, "FORBIDDEN");
//     }

//     if (/locked|cannot be edited|cannot be changed|already has|already been|conflict|conflicts|cannot be removed|cancelled or closed|published subject paper|create a new examination revision/i.test(message)) {
//       return new ExamServiceError(message, 409, "EXAM_SUBJECT_CONFLICT");
//     }

//     return new ExamServiceError(message, 400, "VALIDATION_ERROR");
//   }

//   return new ExamServiceError(
//     "We could not update this subject paper due to an unexpected server error. Please try again. If the problem continues, contact your school administrator.",
//     500,
//     "DATABASE_ERROR",
//   );
// }

// export function listExams(schoolId: string, query: ExamListQuery) {
//   return repository.listExams(schoolId, query);
// }

// export function getExamOptions(schoolId: string, userId: string, classId?: string) {
//   return repository.getExamOptions(schoolId, userId, classId);
// }

// export async function getExam(schoolId: string, examId: string) {
//   const exam = await repository.findExamById(schoolId, examId);
//   if (!exam) throw new Error("Examination not found.");
//   return exam;
// }

// export async function createExam(schoolId: string, userId: string, input: CreateExamInput) {
//   const created = await repository.createExam(schoolId, userId, input);
//   return getExam(schoolId, created.id);
// }

// export async function updateExam(schoolId: string, userId: string, examId: string, input: UpdateExamInput) {
//   await repository.updateExam(schoolId, userId, examId, input);
//   return getExam(schoolId, examId);
// }

// export function deleteExam(schoolId: string, userId: string, examId: string) {
//   return repository.deleteExam(schoolId, userId, examId);
// }

// export async function assignExamSubject(schoolId: string, userId: string, examId: string, input: AssignExamSubjectInput) {
//   await repository.assignExamSubject(schoolId, userId, examId, input);
//   return getExam(schoolId, examId);
// }

// export async function updateExamSubject(
//   schoolId: string,
//   userId: string,
//   examId: string,
//   examSubjectId: string,
//   input: UpdateExamSubjectInput,
// ) {
//   try {
//     await repository.updateExamSubject(schoolId, userId, examId, examSubjectId, input);
//     return await getExam(schoolId, examId);
//   } catch (error) {
//     throw normalizeExamSubjectUpdateError(error);
//   }
// }

// export async function deleteExamSubject(schoolId: string, userId: string, examId: string, examSubjectId: string) {
//   await repository.deleteExamSubject(schoolId, userId, examId, examSubjectId);
//   return getExam(schoolId, examId);
// }

// // Publication lifecycle. membershipId must be taken from the authenticated
// // request context; never accept it from the browser request body.
// export function publishExam(schoolId: string, userId: string, membershipId: string, examId: string) {
//   return publicationService.publishExam(schoolId, userId, membershipId, examId);
// }

// export function withdrawExam(schoolId: string, userId: string, membershipId: string, examId: string, reason: string) {
//   return publicationService.withdrawExam(schoolId, userId, membershipId, examId, reason);
// }

// export function republishExam(schoolId: string, userId: string, membershipId: string, examId: string, reason?: string) {
//   return publicationService.republishExam(schoolId, userId, membershipId, examId, reason);
// }

// export function returnExamToDraft(schoolId: string, userId: string, membershipId: string, examId: string, reason?: string) {
//   return publicationService.returnExamToDraft(schoolId, userId, membershipId, examId, reason);
// }

// export function createDraftRevision(schoolId: string, userId: string, membershipId: string, examId: string) {
//   return publicationService.createDraftRevision(schoolId, userId, membershipId, examId);
// }

// export function listExamPublicationHistory(schoolId: string, userId: string, membershipId: string, examId: string) {
//   return publicationService.listExamPublicationHistory(schoolId, userId, membershipId, examId);
// }
import * as repository from "./exams.repository.js";
import * as publicationService from "../exam-publication/exam-publication.service.js";
import type {
  AssignExamSubjectInput,
  CreateExamInput,
  ExamListQuery,
  UpdateExamInput,
  UpdateExamSubjectInput,
} from "./exams.types.js";

export type ExamServiceErrorCode =
  | "EXAM_NOT_FOUND"
  | "EXAM_SUBJECT_NOT_FOUND"
  | "FORBIDDEN"
  | "EXAM_SUBJECT_CONFLICT"
  | "VALIDATION_ERROR"
  | "DATABASE_UNAVAILABLE"
  | "DATABASE_ERROR";

/** A safe, user-facing examination error. */
export class ExamServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: ExamServiceErrorCode,
  ) {
    super(message);
    this.name = "ExamServiceError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function getPrismaCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("code" in error)) return null;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && /^P\d{4}$/.test(code) ? code : null;
}

function isPrismaError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const name = "name" in error ? String((error as { name?: unknown }).name ?? "") : "";
  return name.startsWith("Prisma") || getPrismaCode(error) !== null;
}

function normalizeExamSubjectUpdateError(error: unknown): ExamServiceError {
  if (error instanceof ExamServiceError) return error;
  const prismaCode = getPrismaCode(error);
  if (isPrismaError(error)) {
    if (prismaCode === "P2025") {
      return new ExamServiceError("The examination or subject paper could not be found. Refresh the page and try again.", 404, "EXAM_SUBJECT_NOT_FOUND");
    }
    if (prismaCode === "P2002" || prismaCode === "P2003") {
      return new ExamServiceError("This change conflicts with an existing examination record. Refresh the page and review the subject settings.", 409, "EXAM_SUBJECT_CONFLICT");
    }
    if (["P2024", "P2028", "P1001", "P1002"].includes(prismaCode ?? "")) {
      return new ExamServiceError("The database is temporarily busy and could not save this subject paper. Please try again.", 503, "DATABASE_UNAVAILABLE");
    }
    return new ExamServiceError("We could not save this subject paper because of a database error. Please try again. Contact your school administrator if the problem continues.", 500, "DATABASE_ERROR");
  }

  if (error instanceof Error && error.name === "Error" && error.message.trim()) {
    const message = error.message.trim();
    if (/examination( or subject paper)? not found|subject not found|could not be found/i.test(message)) {
      return new ExamServiceError(message, 404, "EXAM_SUBJECT_NOT_FOUND");
    }
    if (/not authorized|not permitted|permission|must be assigned|must be the class teacher|active teacher profile|school administrator account/i.test(message)) {
      return new ExamServiceError(message, 403, "FORBIDDEN");
    }
    if (/locked|cannot be edited|cannot be changed|already has|already been|already exists|conflict|conflicts|cannot be removed|cancelled or closed|published subject paper|create a new examination revision/i.test(message)) {
      return new ExamServiceError(message, 409, "EXAM_SUBJECT_CONFLICT");
    }
    return new ExamServiceError(message, 400, "VALIDATION_ERROR");
  }

  return new ExamServiceError("We could not save this subject paper due to an unexpected server error. Please try again. If the problem continues, contact your school administrator.", 500, "DATABASE_ERROR");
}

export function listExams(schoolId: string, query: ExamListQuery) {
  return repository.listExams(schoolId, query);
}
export function getExamOptions(schoolId: string, userId: string, classId?: string) {
  return repository.getExamOptions(schoolId, userId, classId);
}
export async function getExam(schoolId: string, examId: string) {
  const exam = await repository.findExamById(schoolId, examId);
  if (!exam) throw new Error("Examination not found.");
  return exam;
}
export async function createExam(schoolId: string, userId: string, input: CreateExamInput) {
  const created = await repository.createExam(schoolId, userId, input);
  return getExam(schoolId, created.id);
}
export async function updateExam(schoolId: string, userId: string, examId: string, input: UpdateExamInput) {
  await repository.updateExam(schoolId, userId, examId, input);
  return getExam(schoolId, examId);
}
export function deleteExam(schoolId: string, userId: string, examId: string) {
  return repository.deleteExam(schoolId, userId, examId);
}

export async function assignExamSubject(schoolId: string, userId: string, examId: string, input: AssignExamSubjectInput) {
  try {
    await repository.assignExamSubject(schoolId, userId, examId, input);
    return await getExam(schoolId, examId);
  } catch (error) {
    throw normalizeExamSubjectUpdateError(error);
  }
}

export async function updateExamSubject(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  input: UpdateExamSubjectInput,
) {
  try {
    await repository.updateExamSubject(schoolId, userId, examId, examSubjectId, input);
    return await getExam(schoolId, examId);
  } catch (error) {
    throw normalizeExamSubjectUpdateError(error);
  }
}

export async function deleteExamSubject(schoolId: string, userId: string, examId: string, examSubjectId: string) {
  await repository.deleteExamSubject(schoolId, userId, examId, examSubjectId);
  return getExam(schoolId, examId);
}

// Publication lifecycle. membershipId comes from the authenticated request context.
export function publishExam(schoolId: string, userId: string, membershipId: string, examId: string) {
  return publicationService.publishExam(schoolId, userId, membershipId, examId);
}
export function withdrawExam(schoolId: string, userId: string, membershipId: string, examId: string, reason: string) {
  return publicationService.withdrawExam(schoolId, userId, membershipId, examId, reason);
}
export function republishExam(schoolId: string, userId: string, membershipId: string, examId: string, reason?: string) {
  return publicationService.republishExam(schoolId, userId, membershipId, examId, reason);
}
export function returnExamToDraft(schoolId: string, userId: string, membershipId: string, examId: string, reason?: string) {
  return publicationService.returnExamToDraft(schoolId, userId, membershipId, examId, reason);
}
export function createDraftRevision(schoolId: string, userId: string, membershipId: string, examId: string) {
  return publicationService.createDraftRevision(schoolId, userId, membershipId, examId);
}
export function listExamPublicationHistory(schoolId: string, userId: string, membershipId: string, examId: string) {
  return publicationService.listExamPublicationHistory(schoolId, userId, membershipId, examId);
}
