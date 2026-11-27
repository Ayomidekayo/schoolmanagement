export type TimetableModeValue = "AUTOMATIC" | "MANUAL";

export type TimetableDayValue =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export type TimetableBreakTypeValue = "BREAK" | "LUNCH" | "ASSEMBLY" | "OTHER";

export interface TimetableConfigurationListQuery {
  search?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface CreateTimetableConfigurationInput {
  name: string;
  mode: TimetableModeValue;
  startTime: string;
  periodDurationMinutes?: number | null;
  numberOfPeriods?: number | null;
  workingDays: TimetableDayValue[];
  isActive?: boolean;
}

export interface UpdateTimetableConfigurationInput {
  name?: string;
  mode?: TimetableModeValue;
  startTime?: string;
  periodDurationMinutes?: number | null;
  numberOfPeriods?: number | null;
  workingDays?: TimetableDayValue[];
  isActive?: boolean;
}

export interface CreateTimetablePeriodInput {
  name: string;
  startTime: string;
  endTime: string;
  sequence: number;
  isActive?: boolean;
}

export interface UpdateTimetablePeriodInput {
  name?: string;
  startTime?: string;
  endTime?: string;
  sequence?: number;
  isActive?: boolean;
}

export interface CreateTimetableBreakInput {
  name: string;
  afterPeriod: number;
  durationMinutes: number;
  type: TimetableBreakTypeValue;
}

export interface UpdateTimetableBreakInput {
  name?: string;
  afterPeriod?: number;
  durationMinutes?: number;
  type?: TimetableBreakTypeValue;
}

export interface TimetablePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TimetableConfigurationListResult<T> {
  items: T[];
  pagination: TimetablePagination;
}
