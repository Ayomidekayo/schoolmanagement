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

const modeSchema = z.enum(["AUTOMATIC", "MANUAL"]);
const breakTypeSchema = z.enum(["BREAK", "LUNCH", "ASSEMBLY", "OTHER"]);

function validateAutomaticSettings(
  value: {
    mode?: "AUTOMATIC" | "MANUAL";
    periodDurationMinutes?: number | null;
    numberOfPeriods?: number | null;
  },
  ctx: z.RefinementCtx,
) {
  if (value.mode === "AUTOMATIC") {
    if (!value.periodDurationMinutes || value.periodDurationMinutes < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["periodDurationMinutes"],
        message: "Automatic mode requires a period duration of at least 5 minutes",
      });
    }

    if (!value.numberOfPeriods || value.numberOfPeriods < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["numberOfPeriods"],
        message: "Automatic mode requires the number of periods",
      });
    }
  }
}

export const timetableConfigurationListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict();

export const timetableConfigurationIdParamSchema = z.object({
  configurationId: idSchema,
}).strict();

export const timetablePeriodParamsSchema = z.object({
  configurationId: idSchema,
  periodId: idSchema,
}).strict();

export const timetableBreakParamsSchema = z.object({
  configurationId: idSchema,
  breakId: idSchema,
}).strict();

export const createTimetableConfigurationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  mode: modeSchema,
  startTime: timeSchema,
  periodDurationMinutes: z.number().int().min(5).max(240).nullable().optional(),
  numberOfPeriods: z.number().int().min(1).max(20).nullable().optional(),
  workingDays: z.array(daySchema).min(1).max(6),
  isActive: z.boolean().optional(),
}).strict().superRefine(validateAutomaticSettings).refine(
  (value) => new Set(value.workingDays).size === value.workingDays.length,
  { message: "Working days must not contain duplicates", path: ["workingDays"] },
);

export const updateTimetableConfigurationSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  mode: modeSchema.optional(),
  startTime: timeSchema.optional(),
  periodDurationMinutes: z.number().int().min(5).max(240).nullable().optional(),
  numberOfPeriods: z.number().int().min(1).max(20).nullable().optional(),
  workingDays: z.array(daySchema).min(1).max(6).optional(),
  isActive: z.boolean().optional(),
}).strict().superRefine(validateAutomaticSettings).refine(
  (value) => Object.keys(value).length > 0,
  { message: "Provide at least one field to update" },
).refine(
  (value) => !value.workingDays || new Set(value.workingDays).size === value.workingDays.length,
  { message: "Working days must not contain duplicates", path: ["workingDays"] },
);

export const createTimetablePeriodSchema = z.object({
  name: z.string().trim().min(2).max(60),
  startTime: timeSchema,
  endTime: timeSchema,
  sequence: z.number().int().positive().max(20),
  isActive: z.boolean().optional(),
}).strict().refine((value) => value.startTime < value.endTime, {
  message: "Period end time must be later than its start time",
  path: ["endTime"],
});

export const updateTimetablePeriodSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  startTime: timeSchema.optional(),
  endTime: timeSchema.optional(),
  sequence: z.number().int().positive().max(20).optional(),
  isActive: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update",
}).refine(
  (value) => !value.startTime || !value.endTime || value.startTime < value.endTime,
  { message: "Period end time must be later than its start time", path: ["endTime"] },
);

export const createTimetableBreakSchema = z.object({
  name: z.string().trim().min(2).max(60),
  afterPeriod: z.number().int().nonnegative().max(20),
  durationMinutes: z.number().int().positive().max(240),
  type: breakTypeSchema.default("BREAK"),
}).strict();

export const updateTimetableBreakSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  afterPeriod: z.number().int().nonnegative().max(20).optional(),
  durationMinutes: z.number().int().positive().max(240).optional(),
  type: breakTypeSchema.optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update",
});
