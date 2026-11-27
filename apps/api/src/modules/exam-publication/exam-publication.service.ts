import * as repository from "./exam-publication.repository.js";

export function publishExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return repository.publishExam(schoolId, userId, membershipId, examId);
}

export function withdrawExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason: string,
) {
  return repository.withdrawExam(schoolId, userId, membershipId, examId, reason);
}

export function republishExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason?: string,
) {
  return repository.republishExam(schoolId, userId, membershipId, examId, reason);
}

export function returnExamToDraft(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason?: string,
) {
  return repository.returnExamToDraft(schoolId, userId, membershipId, examId, reason);
}

export function createDraftRevision(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return repository.createDraftRevision(schoolId, userId, membershipId, examId);
}

export function listExamPublicationHistory(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return repository.listExamPublicationHistory(schoolId, userId, membershipId, examId);
}

export function readExamPublicationPolicy(
  schoolId: string,
  userId: string,
  membershipId: string,
) {
  return repository.readExamPublicationPolicy(schoolId, userId, membershipId);
}

export function updateExamPublicationPolicy(
  schoolId: string,
  userId: string,
  membershipId: string,
  policy: "ADMIN_ONLY" | "CLASS_TEACHER_OR_ADMIN" | "USERS_WITH_PUBLISH_PERMISSION",
) {
  return repository.updateExamPublicationPolicy(schoolId, userId, membershipId, policy);
}
