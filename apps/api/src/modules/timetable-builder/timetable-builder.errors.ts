export type TimetableConflictCode =
  | "PUBLISHED_TIMETABLE_EXISTS"
  | "TIMETABLE_SCOPE_CONFLICT"
  | "DRAFT_TIMETABLE_EXISTS";

export class TimetableConflictError extends Error {
  readonly statusCode = 409;

  constructor(
    message: string,
    readonly code: TimetableConflictCode,
    readonly details: Record<string, unknown>,
  ) {
    super(message);
    this.name = "TimetableConflictError";
  }
}
