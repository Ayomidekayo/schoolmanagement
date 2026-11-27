export type TimetableRoomDay =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export interface TimetableRoomAvailability {
  id: string;
  roomId: string;
  dayOfWeek: TimetableRoomDay;
  startTime: string;
  endTime: string;
  reason: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TimetableRoom {
  id: string;
  schoolId: string;
  name: string;
  capacity: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  availabilityBlocks: TimetableRoomAvailability[];
  _count: { entries: number };
}

export interface TimetableRoomListQuery {
  search?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface TimetableRoomPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TimetableRoomListData {
  items: TimetableRoom[];
  pagination: TimetableRoomPagination;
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
  dayOfWeek: TimetableRoomDay;
  startTime: string;
  endTime: string;
  reason?: string | null;
}

export interface UpdateRoomAvailabilityInput {
  dayOfWeek?: TimetableRoomDay;
  startTime?: string;
  endTime?: string;
  reason?: string | null;
  isActive?: boolean;
}

export interface TimetableRoomApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
