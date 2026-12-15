import * as repository from "./exam-publication.repository.js";

export type ExamPublicationPolicy =
  | "ADMIN_ONLY"
  | "CLASS_TEACHER_OR_ADMIN"
  | "USERS_WITH_PUBLISH_PERMISSION";

/**
 * Normalizes an optional reason.
 *
 * Empty or whitespace-only reasons are treated as undefined.
 * Provided reasons must contain between 8 and 500 characters.
 */
function normalizeOptionalReason(
  reason: string | undefined,
  action: string,
): string | undefined {
  if (reason === undefined) {
    return undefined;
  }

  const normalized = reason.trim();

  if (!normalized) {
    return undefined;
  }

  if (normalized.length < 8 || normalized.length > 500) {
    throw new Error(
      `${action} reason must contain between 8 and 500 characters.`,
    );
  }

  return normalized;
}

/**
 * Validates a required reason.
 *
 * Used for actions that must have an explanation,
 * such as withdrawing an examination.
 */
function normalizeRequiredReason(
  reason: string,
  action: string,
): string {
  const normalized = normalizeOptionalReason(reason, action);

  if (!normalized) {
    throw new Error(`${action} reason is required.`);
  }

  return normalized;
}

/**
 * Publishes an examination.
 */
export function publishExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return repository.publishExam(
    schoolId,
    userId,
    membershipId,
    examId,
  );
}

/**
 * Withdraws a previously published examination.
 * A withdrawal reason is mandatory.
 */
export function withdrawExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason: string,
) {
  const normalizedReason = normalizeRequiredReason(
    reason,
    "Withdrawal",
  );

  return repository.withdrawExam(
    schoolId,
    userId,
    membershipId,
    examId,
    normalizedReason,
  );
}

/**
 * Republishes a withdrawn examination.
 * The republication reason is optional.
 */
export function republishExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason?: string,
) {
  const normalizedReason = normalizeOptionalReason(
    reason,
    "Republication",
  );

  return repository.republishExam(
    schoolId,
    userId,
    membershipId,
    examId,
    normalizedReason,
  );
}

/**
 * Returns an examination to draft status.
 * The reason is optional.
 */
export function returnExamToDraft(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason?: string,
) {
  const normalizedReason = normalizeOptionalReason(
    reason,
    "Returning to draft",
  );

  return repository.returnExamToDraft(
    schoolId,
    userId,
    membershipId,
    examId,
    normalizedReason,
  );
}

/**
 * Creates a new draft revision of an existing examination.
 */
export function createDraftRevision(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return repository.createDraftRevision(
    schoolId,
    userId,
    membershipId,
    examId,
  );
}

/**
 * Retrieves the publication history of an examination.
 */
export function listExamPublicationHistory(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return repository.listExamPublicationHistory(
    schoolId,
    userId,
    membershipId,
    examId,
  );
}

/**
 * Retrieves the school's examination publication policy.
 */
export function readExamPublicationPolicy(
  schoolId: string,
  userId: string,
  membershipId: string,
) {
  return repository.readExamPublicationPolicy(
    schoolId,
    userId,
    membershipId,
  );
}

/**
 * Updates the school's examination publication policy.
 */
export function updateExamPublicationPolicy(
  schoolId: string,
  userId: string,
  membershipId: string,
  policy: ExamPublicationPolicy,
) {
  return repository.updateExamPublicationPolicy(
    schoolId,
    userId,
    membershipId,
    policy,
  );
}