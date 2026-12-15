import { randomInt } from "node:crypto";

/**
 * Returns the immutable question ID sequence to persist on a student attempt.
 * An empty array means the teacher's original order should be used. When
 * randomisation is enabled, Fisher-Yates uses Node's cryptographic RNG.
 */
export function buildAttemptQuestionOrder(
  questionIds: readonly string[],
  shuffle: boolean,
): string[] {
  if (!shuffle) return [];

  const shuffled = [...questionIds];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

type OrderedQuestion = { id: string; order: number };

/**
 * Reapplies the stored order on refresh/resume. If a legacy or corrupt order
 * is not a complete permutation of the live question IDs, fail safely to the
 * teacher-authored order rather than dropping or duplicating questions.
 */
export function applySavedQuestionOrder<T extends OrderedQuestion>(
  questions: readonly T[],
  savedQuestionIds: readonly string[] | null | undefined,
): T[] {
  const original = [...questions].sort((left, right) => left.order - right.order);
  if (!savedQuestionIds?.length) return original;

  const byId = new Map(original.map((question) => [question.id, question]));
  const uniqueIds = new Set(savedQuestionIds);
  const isCompletePermutation =
    savedQuestionIds.length === original.length &&
    uniqueIds.size === original.length &&
    savedQuestionIds.every((id) => byId.has(id));

  if (!isCompletePermutation) return original;
  return savedQuestionIds.map((id) => byId.get(id)!);
}

/** Calculates an immutable deadline capped by the paper's closing time. */
export function calculateAttemptExpiry(
  startedAt: Date,
  durationMinutes: number,
  paperEndAt: Date | null,
): Date {
  const durationEnd = new Date(startedAt.getTime() + durationMinutes * 60_000);
  if (!paperEndAt) return durationEnd;
  return new Date(Math.min(durationEnd.getTime(), paperEndAt.getTime()));
}
