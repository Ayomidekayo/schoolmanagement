import { z } from "zod";

const idSchema = z.string().uuid();
const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must use 24-hour HH:mm format");

const daySchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
]);

export const timetableRoomListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict();

export const timetableRoomIdParamSchema = z.object({
  roomId: idSchema,
}).strict();

export const timetableRoomAvailabilityParamsSchema = z.object({
  roomId: idSchema,
  availabilityId: idSchema,
}).strict();

export const createTimetableRoomSchema = z.object({
  name: z.string().trim().min(2).max(100),
  capacity: z.number().int().min(1).max(5000).nullable().optional(),
}).strict();

export const updateTimetableRoomSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  capacity: z.number().int().min(1).max(5000).nullable().optional(),
  isActive: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update",
});

export const createRoomAvailabilitySchema = z.object({
  dayOfWeek: daySchema,
  startTime: timeSchema,
  endTime: timeSchema,
  reason: z.string().trim().max(240).nullable().optional(),
}).strict().refine((value) => value.startTime < value.endTime, {
  message: "End time must be later than start time",
  path: ["endTime"],
});

export const updateRoomAvailabilitySchema = z.object({
  dayOfWeek: daySchema.optional(),
  startTime: timeSchema.optional(),
  endTime: timeSchema.optional(),
  reason: z.string().trim().max(240).nullable().optional(),
  isActive: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update",
}).refine(
  (value) => !value.startTime || !value.endTime || value.startTime < value.endTime,
  { message: "End time must be later than start time", path: ["endTime"] },
);
