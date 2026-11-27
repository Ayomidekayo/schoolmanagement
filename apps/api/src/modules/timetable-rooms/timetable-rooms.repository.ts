import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type {
  CreateRoomAvailabilityInput,
  CreateTimetableRoomInput,
  TimetableRoomListQuery,
  UpdateRoomAvailabilityInput,
  UpdateTimetableRoomInput,
} from "./timetable-rooms.types.js";

type RoomTransactionClient = Pick<
  Prisma.TransactionClient,
  "timetableRoom" | "timetableRoomAvailability" | "timetableEntry"
>;

const availabilitySelect = {
  id: true,
  roomId: true,
  dayOfWeek: true,
  startTime: true,
  endTime: true,
  reason: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TimetableRoomAvailabilitySelect;

const roomListSelect = {
  id: true,
  schoolId: true,
  name: true,
  capacity: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  availabilityBlocks: {
    where: {
      isDeleted: false,
      isActive: true,
    },
    orderBy: [
      { dayOfWeek: "asc" },
      { startTime: "asc" },
    ],
    select: availabilitySelect,
  },
  _count: {
    select: {
      entries: true,
    },
  },
} satisfies Prisma.TimetableRoomSelect;

const roomDetailSelect = {
  ...roomListSelect,
  availabilityBlocks: {
    where: {
      isDeleted: false,
    },
    orderBy: [
      { dayOfWeek: "asc" },
      { startTime: "asc" },
    ],
    select: availabilitySelect,
  },
} satisfies Prisma.TimetableRoomSelect;




function getSkip(page: number, limit: number) {
  return (page - 1) * limit;
}

function overlaps(startA: string, endA: string, startB: string, endB: string) {
  // HH:mm values are zero-padded, so lexical comparison is chronological.
  return startA < endB && endA > startB;
}

async function assertRoomNameAvailable(
  db: RoomTransactionClient,
  schoolId: string,
  name: string,
  excludeRoomId?: string,
) {
  const existing = await db.timetableRoom.findFirst({
    where: {
      schoolId,
      isDeleted: false,
      name: { equals: name, mode: "insensitive" },
      ...(excludeRoomId ? { id: { not: excludeRoomId } } : {}),
    },
    select: { id: true },
  });
  if (existing) throw new Error("A room with this name already exists in your school");
}

async function assertNoPublishedRoomUsage(
  db: RoomTransactionClient,
  schoolId: string,
  roomId: string,
) {
  const publishedEntry = await db.timetableEntry.findFirst({
    where: {
      schoolId,
      roomId,
      isDeleted: false,
      isActive: true,
      schedule: { is: { isDeleted: false, status: "PUBLISHED" } },
    },
    select: { id: true },
  });
  if (publishedEntry) {
    throw new Error(
      "This room is assigned to a published timetable. Move or replace those assignments before deactivating the room or reducing its capacity.",
    );
  }
}

async function assertNoAvailabilityOverlap(
  db: RoomTransactionClient,
  roomId: string,
  input: { dayOfWeek: string; startTime: string; endTime: string },
  excludeAvailabilityId?: string,
) {
  const blocks = await db.timetableRoomAvailability.findMany({
    where: {
      roomId,
      dayOfWeek: input.dayOfWeek as never,
      isDeleted: false,
      isActive: true,
      ...(excludeAvailabilityId ? { id: { not: excludeAvailabilityId } } : {}),
    },
    select: { id: true, startTime: true, endTime: true },
  });

  const overlappingBlock = blocks.find((block) =>
    overlaps(input.startTime, input.endTime, block.startTime, block.endTime),
  );
  if (overlappingBlock) {
    throw new Error("This unavailable window overlaps another active window for this room");
  }
}

async function assertNoScheduledLessonOverlap(
  db: RoomTransactionClient,
  schoolId: string,
  roomId: string,
  input: { dayOfWeek: string; startTime: string; endTime: string },
) {
  const entries = await db.timetableEntry.findMany({
    where: {
      schoolId,
      roomId,
      dayOfWeek: input.dayOfWeek as never,
      isDeleted: false,
      isActive: true,
      schedule: { is: { isDeleted: false, status: { in: ["DRAFT", "PUBLISHED"] } } },
    },
    select: {
      id: true,
      period: { select: { name: true, startTime: true, endTime: true } },
    },
  });

  const conflict = entries.find((entry) =>
    overlaps(input.startTime, input.endTime, entry.period.startTime, entry.period.endTime),
  );
  if (conflict) {
    throw new Error(
      `This window overlaps ${conflict.period.name} (${conflict.period.startTime}–${conflict.period.endTime}) already assigned to this room.`,
    );
  }
}

export async function findManyRooms(schoolId: string, query: TimetableRoomListQuery) {
  const where = {
    schoolId,
    isDeleted: false,
    ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    ...(query.search
      ? { name: { contains: query.search, mode: "insensitive" as const } }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.timetableRoom.findMany({
      where,
      select: roomListSelect,
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
      skip: getSkip(query.page, query.limit),
      take: query.limit,
    }),
    prisma.timetableRoom.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function findRoomById(schoolId: string, roomId: string) {
  return prisma.timetableRoom.findFirst({
    where: { id: roomId, schoolId, isDeleted: false },
    select: roomDetailSelect,
  });
}

export async function createRoom(schoolId: string, input: CreateTimetableRoomInput) {
  return prisma.$transaction(async (tx) => {
    await assertRoomNameAvailable(tx as RoomTransactionClient, schoolId, input.name);
    return tx.timetableRoom.create({
      data: {
        schoolId,
        name: input.name,
        capacity: input.capacity ?? null,
      },
      select: roomDetailSelect,
    });
  });
}

export async function updateRoom(
  schoolId: string,
  roomId: string,
  input: UpdateTimetableRoomInput,
) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.timetableRoom.findFirst({
      where: { id: roomId, schoolId, isDeleted: false },
      select: { id: true, name: true, capacity: true, isActive: true },
    });
    if (!current) return null;

    if (input.name && input.name.toLocaleLowerCase() !== current.name.toLocaleLowerCase()) {
      await assertRoomNameAvailable(tx as RoomTransactionClient, schoolId, input.name, roomId);
    }

    const isDeactivating = input.isActive === false && current.isActive;
    const isReducingCapacity =
      input.capacity !== undefined &&
      input.capacity !== null &&
      current.capacity !== null &&
      input.capacity < current.capacity;

    if (isDeactivating || isReducingCapacity) {
      await assertNoPublishedRoomUsage(tx as RoomTransactionClient, schoolId, roomId);
    }

    return tx.timetableRoom.update({
      where: { id: roomId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      select: roomDetailSelect,
    });
  });
}

export async function createAvailabilityBlock(
  schoolId: string,
  roomId: string,
  input: CreateRoomAvailabilityInput,
) {
  return prisma.$transaction(async (tx) => {
    const room = await tx.timetableRoom.findFirst({
      where: { id: roomId, schoolId, isDeleted: false, isActive: true },
      select: { id: true },
    });
    if (!room) return null;

    await assertNoAvailabilityOverlap(tx as RoomTransactionClient, roomId, input);
    await assertNoScheduledLessonOverlap(tx as RoomTransactionClient, schoolId, roomId, input);

    return tx.timetableRoomAvailability.create({
      data: {
        roomId,
        dayOfWeek: input.dayOfWeek as never,
        startTime: input.startTime,
        endTime: input.endTime,
        reason: input.reason ?? null,
      },
      select: availabilitySelect,
    });
  });
}

export async function updateAvailabilityBlock(
  schoolId: string,
  roomId: string,
  availabilityId: string,
  input: UpdateRoomAvailabilityInput,
) {
  return prisma.$transaction(async (tx) => {
    const room = await tx.timetableRoom.findFirst({
      where: { id: roomId, schoolId, isDeleted: false },
      select: { id: true, isActive: true },
    });
    if (!room) return null;

    const current = await tx.timetableRoomAvailability.findFirst({
      where: { id: availabilityId, roomId, isDeleted: false },
      select: { id: true, dayOfWeek: true, startTime: true, endTime: true },
    });
    if (!current) return null;

    const next = {
      dayOfWeek: input.dayOfWeek ?? current.dayOfWeek,
      startTime: input.startTime ?? current.startTime,
      endTime: input.endTime ?? current.endTime,
    };

    if (input.isActive !== false && room.isActive) {
      await assertNoAvailabilityOverlap(
        tx as RoomTransactionClient,
        roomId,
        { ...next, dayOfWeek: next.dayOfWeek as string },
        availabilityId,
      );
      await assertNoScheduledLessonOverlap(
        tx as RoomTransactionClient,
        schoolId,
        roomId,
        { ...next, dayOfWeek: next.dayOfWeek as string },
      );
    }

    return tx.timetableRoomAvailability.update({
      where: { id: availabilityId },
      data: {
        ...(input.dayOfWeek !== undefined ? { dayOfWeek: input.dayOfWeek as never } : {}),
        ...(input.startTime !== undefined ? { startTime: input.startTime } : {}),
        ...(input.endTime !== undefined ? { endTime: input.endTime } : {}),
        ...(input.reason !== undefined ? { reason: input.reason } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      select: availabilitySelect,
    });
  });
}

export async function deleteAvailabilityBlock(
  schoolId: string,
  roomId: string,
  availabilityId: string,
) {
  return prisma.$transaction(async (tx) => {
    const room = await tx.timetableRoom.findFirst({
      where: { id: roomId, schoolId, isDeleted: false },
      select: { id: true },
    });
    if (!room) return null;

    const block = await tx.timetableRoomAvailability.findFirst({
      where: { id: availabilityId, roomId, isDeleted: false },
      select: { id: true },
    });
    if (!block) return null;

    return tx.timetableRoomAvailability.update({
      where: { id: availabilityId },
      data: { isDeleted: true, isActive: false },
      select: { id: true, isDeleted: true },
    });
  });
}
