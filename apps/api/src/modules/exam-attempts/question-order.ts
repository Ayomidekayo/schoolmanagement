import { randomInt } from "node:crypto";

/**
 * Creates a deterministic-for-this-attempt question sequence.
 * Always persist the returned IDs to ExamAttempt.questionOrderIds, even when
 * shuffle=false, so a resumed attempt never depends on a fresh query order.
 */
export function buildAttemptQuestionOrder(
  orderedQuestionIds: readonly string[],
  shuffle: boolean,
): string[] {
  const result = [...orderedQuestionIds];

  if (new Set(result).size !== result.length) {
    throw new Error("The examination contains duplicate question IDs.");
  }
  if (result.length === 0) {
    throw new Error("An examination paper must contain at least one question.");
  }

  if (!shuffle) return result;

  // Fisher-Yates with a cryptographically secure random index.
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function applySavedQuestionOrder<T extends { id: string; order: number }>(
  questions: readonly T[],
  questionOrderIds: readonly string[],
): T[] {
  if (questionOrderIds.length === 0) {
    return [...questions].sort((a, b) => a.order - b.order);
  }

  const questionById = new Map(questions.map((question) => [question.id, question]));
  const savedIds = new Set(questionOrderIds);
  if (
    questionById.size !== questions.length ||
    savedIds.size !== questionOrderIds.length ||
    questionOrderIds.length !== questions.length ||
    savedIds.size !== questionById.size
  ) {
    throw new Error("The saved question sequence does not match this examination paper.");
  }

  const result: T[] = [];
  for (const id of questionOrderIds) {
    const question = questionById.get(id);
    if (!question) {
      throw new Error("A question in the saved attempt sequence is no longer available.");
    }
    result.push(question);
  }

  return result;
}

/** Deadline is the earlier of the student's personal duration and exam closing. */
export function calculateAttemptExpiry(
  startedAt: Date,
  durationMinutes: number | null,
  examEndDate: Date | null,
): Date | null {
  const personalDeadline = durationMinutes && durationMinutes > 0
    ? new Date(startedAt.getTime() + durationMinutes * 60_000)
    : null;

  if (!personalDeadline) return examEndDate;
  if (!examEndDate) return personalDeadline;
  return personalDeadline < examEndDate ? personalDeadline : examEndDate;
}
