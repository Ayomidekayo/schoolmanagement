export type TimetableRoomDayValue =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export interface TimetableRoomListQuery {
  search?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface CreateTimetableRoomInput {
  name: string;
  capacity?: number | null;
}

export interface UpdateTimetableRoomInput {
  name?: string;
  capacity?: number | null;
  isActive?: boolean;
}

export interface CreateRoomAvailabilityInput {
  dayOfWeek: TimetableRoomDayValue;
  startTime: string;
  endTime: string;
  reason?: string | null;
}

export interface UpdateRoomAvailabilityInput {
  dayOfWeek?: TimetableRoomDayValue;
  startTime?: string;
  endTime?: string;
  reason?: string | null;
  isActive?: boolean;
}

export interface TimetableRoomPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TimetableRoomListResult<T> {
  items: T[];
  pagination: TimetableRoomPagination;
}
