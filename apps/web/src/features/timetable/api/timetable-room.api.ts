import { api } from "../../../lib/api";
import type {
  CreateRoomAvailabilityInput,
  CreateTimetableRoomInput,
  TimetableRoom,
  TimetableRoomApiResponse,
  TimetableRoomListData,
  TimetableRoomListQuery,
  UpdateRoomAvailabilityInput,
  UpdateTimetableRoomInput,
} from "../types/timetable-room.types";

const BASE = "/timetable/rooms";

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

export function getTimetableRooms(query: TimetableRoomListQuery) {
  return api<TimetableRoomApiResponse<TimetableRoomListData>>(withQuery(BASE, query));
}

export function getTimetableRoom(roomId: string) {
  return api<TimetableRoomApiResponse<TimetableRoom>>(`${BASE}/${encodeURIComponent(roomId)}`);
}

export function createTimetableRoom(input: CreateTimetableRoomInput) {
  return api<TimetableRoomApiResponse<TimetableRoom>>(BASE, { method: "POST", body: input });
}

export function updateTimetableRoom(roomId: string, input: UpdateTimetableRoomInput) {
  return api<TimetableRoomApiResponse<TimetableRoom>>(`${BASE}/${encodeURIComponent(roomId)}`, {
    method: "PATCH",
    body: input,
  });
}

export function createRoomAvailability(roomId: string, input: CreateRoomAvailabilityInput) {
  return api<TimetableRoomApiResponse<TimetableRoom["availabilityBlocks"][number]>>(
    `${BASE}/${encodeURIComponent(roomId)}/availability`,
    { method: "POST", body: input },
  );
}

export function updateRoomAvailability(
  roomId: string,
  availabilityId: string,
  input: UpdateRoomAvailabilityInput,
) {
  return api<TimetableRoomApiResponse<TimetableRoom["availabilityBlocks"][number]>>(
    `${BASE}/${encodeURIComponent(roomId)}/availability/${encodeURIComponent(availabilityId)}`,
    { method: "PATCH", body: input },
  );
}

export function deleteRoomAvailability(roomId: string, availabilityId: string) {
  return api<TimetableRoomApiResponse<{ id: string; isDeleted: boolean }>>(
    `${BASE}/${encodeURIComponent(roomId)}/availability/${encodeURIComponent(availabilityId)}`,
    { method: "DELETE" },
  );
}
