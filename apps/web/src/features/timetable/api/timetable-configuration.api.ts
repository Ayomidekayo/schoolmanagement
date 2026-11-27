import { api } from "../../../lib/api";
import type {
  CreateTimetableBreakInput,
  CreateTimetableConfigurationInput,
  CreateTimetablePeriodInput,
  TimetableApiResponse,
  TimetableBreak,
  TimetableConfiguration,
  TimetableConfigurationListData,
  TimetableConfigurationListQuery,
  TimetablePeriod,
  UpdateTimetableBreakInput,
  UpdateTimetableConfigurationInput,
  UpdateTimetablePeriodInput,
} from "../types/timetable-configuration.types";

const BASE = "/timetable/configurations";

function withQuery(endpoint: string, values: object) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const query = params.toString();
  return query ? `${endpoint}?${query}` : endpoint;
}

export function getTimetableConfigurations(query: TimetableConfigurationListQuery) {
  return api<TimetableApiResponse<TimetableConfigurationListData>>(withQuery(BASE, query));
}

export function getTimetableConfigurationById(configurationId: string) {
  return api<TimetableApiResponse<TimetableConfiguration>>(`${BASE}/${encodeURIComponent(configurationId)}`);
}

export function createTimetableConfiguration(input: CreateTimetableConfigurationInput) {
  return api<TimetableApiResponse<TimetableConfiguration>>(BASE, { method: "POST", body: input });
}

export function updateTimetableConfiguration(configurationId: string, input: UpdateTimetableConfigurationInput) {
  return api<TimetableApiResponse<TimetableConfiguration>>(`${BASE}/${encodeURIComponent(configurationId)}`, {
    method: "PATCH",
    body: input,
  });
}

export function activateTimetableConfiguration(configurationId: string) {
  return api<TimetableApiResponse<TimetableConfiguration>>(`${BASE}/${encodeURIComponent(configurationId)}/activate`, { method: "PATCH" });
}

export function deactivateTimetableConfiguration(configurationId: string) {
  return api<TimetableApiResponse<TimetableConfiguration>>(`${BASE}/${encodeURIComponent(configurationId)}/deactivate`, { method: "PATCH" });
}

export function createTimetablePeriod(configurationId: string, input: CreateTimetablePeriodInput) {
  return api<TimetableApiResponse<TimetablePeriod>>(`${BASE}/${encodeURIComponent(configurationId)}/periods`, { method: "POST", body: input });
}

export function updateTimetablePeriod(configurationId: string, periodId: string, input: UpdateTimetablePeriodInput) {
  return api<TimetableApiResponse<TimetablePeriod>>(`${BASE}/${encodeURIComponent(configurationId)}/periods/${encodeURIComponent(periodId)}`, { method: "PATCH", body: input });
}

export function deactivateTimetablePeriod(configurationId: string, periodId: string) {
  return api<TimetableApiResponse<TimetablePeriod>>(`${BASE}/${encodeURIComponent(configurationId)}/periods/${encodeURIComponent(periodId)}/deactivate`, { method: "PATCH" });
}

export function reactivateTimetablePeriod(configurationId: string, periodId: string) {
  return api<TimetableApiResponse<TimetablePeriod>>(`${BASE}/${encodeURIComponent(configurationId)}/periods/${encodeURIComponent(periodId)}/reactivate`, { method: "PATCH" });
}

export function generateTimetablePeriods(configurationId: string) {
  return api<TimetableApiResponse<TimetableConfiguration>>(`${BASE}/${encodeURIComponent(configurationId)}/periods/generate`, { method: "POST" });
}

export function createTimetableBreak(configurationId: string, input: CreateTimetableBreakInput) {
  return api<TimetableApiResponse<TimetableBreak>>(`${BASE}/${encodeURIComponent(configurationId)}/breaks`, { method: "POST", body: input });
}

export function updateTimetableBreak(configurationId: string, breakId: string, input: UpdateTimetableBreakInput) {
  return api<TimetableApiResponse<TimetableBreak>>(`${BASE}/${encodeURIComponent(configurationId)}/breaks/${encodeURIComponent(breakId)}`, { method: "PATCH", body: input });
}

export function deleteTimetableBreak(configurationId: string, breakId: string) {
  return api<TimetableApiResponse<{ id: string; isDeleted: boolean }>>(`${BASE}/${encodeURIComponent(configurationId)}/breaks/${encodeURIComponent(breakId)}`, { method: "DELETE" });
}
