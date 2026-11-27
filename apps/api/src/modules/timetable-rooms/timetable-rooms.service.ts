import * as repository from "./timetable-rooms.repository.js";
import type {
  CreateRoomAvailabilityInput,
  CreateTimetableRoomInput,
  TimetableRoomListQuery,
  UpdateRoomAvailabilityInput,
  UpdateTimetableRoomInput,
} from "./timetable-rooms.types.js";

export async function listTimetableRooms(schoolId: string, query: TimetableRoomListQuery) {
  return repository.findManyRooms(schoolId, query);
}

export async function getTimetableRoom(schoolId: string, roomId: string) {
  const room = await repository.findRoomById(schoolId, roomId);
  if (!room) throw new Error("Timetable room not found");
  return room;
}

export async function createTimetableRoom(schoolId: string, input: CreateTimetableRoomInput) {
  return repository.createRoom(schoolId, input);
}

export async function updateTimetableRoom(
  schoolId: string,
  roomId: string,
  input: UpdateTimetableRoomInput,
) {
  const updated = await repository.updateRoom(schoolId, roomId, input);
  if (!updated) throw new Error("Timetable room not found");
  return updated;
}

export async function createRoomAvailability(
  schoolId: string,
  roomId: string,
  input: CreateRoomAvailabilityInput,
) {
  const created = await repository.createAvailabilityBlock(schoolId, roomId, input);
  if (!created) throw new Error("Active timetable room not found");
  return created;
}

export async function updateRoomAvailability(
  schoolId: string,
  roomId: string,
  availabilityId: string,
  input: UpdateRoomAvailabilityInput,
) {
  const updated = await repository.updateAvailabilityBlock(schoolId, roomId, availabilityId, input);
  if (!updated) throw new Error("Room availability block not found");
  return updated;
}

export async function deleteRoomAvailability(
  schoolId: string,
  roomId: string,
  availabilityId: string,
) {
  const deleted = await repository.deleteAvailabilityBlock(schoolId, roomId, availabilityId);
  if (!deleted) throw new Error("Room availability block not found");
  return deleted;
}
