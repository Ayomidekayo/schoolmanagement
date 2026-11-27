import { api } from "../../../lib/api";
import type {
  CurrentTimetableResult,
  OpenTimetableInput,
  SaveTimetableEntryInput,
  TimetableApiResponse,
  TimetableBuilderOptions,
  TimetableSchedule,
  TimetableTargetInput,
} from "../types/timetable-builder.types";

const BASE = "/timetable";

export function getTimetableBuilderOptions() {
  return api<TimetableApiResponse<TimetableBuilderOptions>>(`${BASE}/builder/options`);
}

export function openTimetable(input: OpenTimetableInput) {
  return api<TimetableApiResponse<TimetableSchedule>>(`${BASE}/schedules`, { method: "POST", body: input });
}

export function getTimetable(scheduleId: string) {
  return api<TimetableApiResponse<TimetableSchedule>>(`${BASE}/schedules/${encodeURIComponent(scheduleId)}`);
}

export function createTimetableEntry(scheduleId: string, input: SaveTimetableEntryInput) {
  return api<TimetableApiResponse<TimetableSchedule>>(`${BASE}/schedules/${encodeURIComponent(scheduleId)}/entries`, {
    method: "POST",
    body: input,
  });
}

export function updateTimetableEntry(scheduleId: string, entryId: string, input: Partial<SaveTimetableEntryInput>) {
  return api<TimetableApiResponse<TimetableSchedule>>(`${BASE}/schedules/${encodeURIComponent(scheduleId)}/entries/${encodeURIComponent(entryId)}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteTimetableEntry(scheduleId: string, entryId: string) {
  return api<TimetableApiResponse<{ id: string; isDeleted: boolean }>>(`${BASE}/schedules/${encodeURIComponent(scheduleId)}/entries/${encodeURIComponent(entryId)}`, {
    method: "DELETE",
  });
}

export function publishTimetable(scheduleId: string) {
  return api<TimetableApiResponse<TimetableSchedule>>(`${BASE}/schedules/${encodeURIComponent(scheduleId)}/publish`, { method: "POST" });
}
export function getCurrentTimetable(input: TimetableTargetInput) {
  const params = new URLSearchParams({ scope: input.scope });

  if (input.classId) params.set("classId", input.classId);
  if (input.sectionId) params.set("sectionId", input.sectionId);

  return api<TimetableApiResponse<CurrentTimetableResult>>(
    `${BASE}/current?${params.toString()}`,
    { method: "GET" },
  );
}

export function createTimetableRevision(scheduleId: string) {
  return api<TimetableApiResponse<TimetableSchedule>>(
    `${BASE}/schedules/${encodeURIComponent(scheduleId)}/revisions`,
    { method: "POST" },
  );
}