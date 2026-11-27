export type TimetableMode = "AUTOMATIC" | "MANUAL";
export type TimetableDay = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY";
export type TimetableBreakType = "BREAK" | "LUNCH" | "ASSEMBLY" | "OTHER";

export interface TimetablePeriod {
  id: string;
  configurationId: string;
  name: string;
  startTime: string;
  endTime: string;
  sequence: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TimetableBreak {
  id: string;
  configurationId: string;
  name: string;
  afterPeriod: number;
  durationMinutes: number;
  type: TimetableBreakType;
  createdAt: string;
  updatedAt: string;
}

export interface TimetableConfiguration {
  id: string;
  schoolId: string;
  name: string;
  mode: TimetableMode;
  startTime: string;
  periodDurationMinutes: number | null;
  numberOfPeriods: number | null;
  workingDays: TimetableDay[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  periods: TimetablePeriod[];
  breaks: TimetableBreak[];
}

export interface TimetableConfigurationListQuery {
  search?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface TimetablePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TimetableConfigurationListData {
  items: TimetableConfiguration[];
  pagination: TimetablePagination;
}

export interface CreateTimetableConfigurationInput {
  name: string;
  mode: TimetableMode;
  startTime: string;
  periodDurationMinutes?: number | null;
  numberOfPeriods?: number | null;
  workingDays: TimetableDay[];
  isActive?: boolean;
}

export interface UpdateTimetableConfigurationInput {
  name?: string;
  mode?: TimetableMode;
  startTime?: string;
  periodDurationMinutes?: number | null;
  numberOfPeriods?: number | null;
  workingDays?: TimetableDay[];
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
  type: TimetableBreakType;
}

export interface UpdateTimetableBreakInput {
  name?: string;
  afterPeriod?: number;
  durationMinutes?: number;
  type?: TimetableBreakType;
}

export interface TimetableApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
