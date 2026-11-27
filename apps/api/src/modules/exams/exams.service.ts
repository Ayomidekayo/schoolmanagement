import * as repository from "./exams.repository.js";
import * as publicationService from "../exam-publication/exam-publication.service.js";
import type {
  AssignExamSubjectInput,
  CreateExamInput,
  ExamListQuery,
  UpdateExamInput,
  UpdateExamSubjectInput,
} from "./exams.types.js";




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
  await repository.assignExamSubject(schoolId, userId, examId, input);
  return getExam(schoolId, examId);
}

export async function updateExamSubject(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  input: UpdateExamSubjectInput,
) {
  await repository.updateExamSubject(schoolId, userId, examId, examSubjectId, input);
  return getExam(schoolId, examId);
}

export async function deleteExamSubject(schoolId: string, userId: string, examId: string, examSubjectId: string) {
  await repository.deleteExamSubject(schoolId, userId, examId, examSubjectId);
  return getExam(schoolId, examId);
}

// Publication lifecycle. membershipId must be taken from the authenticated
// request context; never accept it from the browser request body.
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
