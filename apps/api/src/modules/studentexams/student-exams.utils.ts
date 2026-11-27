export type AttemptClockSource = {
  startedAt: Date;
  expiresAt?: Date | null;
  exam: {
    durationMinutes: number | null;
    endDate: Date | null;
  };
};

/**
 * Prefer the deadline stored on the attempt. The fallback supports older
 * attempts created before the immutable expiresAt field was introduced.
 */
export function getAttemptDeadline(source: AttemptClockSource): Date | null {
  if (source.expiresAt) return source.expiresAt;

  const candidates: Date[] = [];
  if (source.exam.durationMinutes && source.exam.durationMinutes > 0) {
    candidates.push(new Date(source.startedAt.getTime() + source.exam.durationMinutes * 60_000));
  }
  if (source.exam.endDate) candidates.push(source.exam.endDate);
  if (!candidates.length) return null;
  return new Date(Math.min(...candidates.map((date) => date.getTime())));
}

export function getRemainingSeconds(deadlineAt: Date | null, now = new Date()): number | null {
  if (!deadlineAt) return null;
  return Math.max(0, Math.ceil((deadlineAt.getTime() - now.getTime()) / 1000));
}
