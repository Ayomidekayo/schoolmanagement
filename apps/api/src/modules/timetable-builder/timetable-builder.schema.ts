import { z } from "zod";

const idSchema = z.string().uuid();

const daySchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
]);

export const timetableScheduleIdParamSchema = z.object({
  scheduleId: idSchema,
}).strict();

export const timetableEntryParamsSchema = z.object({
  scheduleId: idSchema,
  entryId: idSchema,
}).strict();

export const timetableBuilderOptionsQuerySchema = z.object({}).strict();

const timetableTargetShape = {
  scope: z.enum(["SCHOOL", "CLASS", "SECTION"]),
  classId: idSchema.nullable().optional(),
  sectionId: idSchema.nullable().optional(),
};

function validateTimetableTarget(
  value: z.infer<z.ZodObject<typeof timetableTargetShape>>,
  ctx: z.RefinementCtx,
) {
  if (value.scope === "SCHOOL" && (value.classId || value.sectionId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["classId"],
      message: "A school-wide timetable must not have a class or section.",
    });
  }

  if (value.scope === "CLASS" && (!value.classId || value.sectionId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["classId"],
      message: "Select a class and leave section empty for a class-wide timetable.",
    });
  }

  if (value.scope === "SECTION" && (!value.classId || !value.sectionId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["sectionId"],
      message: "Select both a class and section.",
    });
  }
}

/** POST /schedules: no academicSessionId or termId from the client. */
export const openTimetableSchema = z.object({
  ...timetableTargetShape,
  name: z.string().trim().min(2).max(120).optional(),
}).strict().superRefine(validateTimetableTarget);

/** GET /schedules/current: resolves the current session/term on the server. */
export const timetableTargetQuerySchema = z.object({
  ...timetableTargetShape,
}).strict().superRefine(validateTimetableTarget);

export const saveTimetableEntrySchema = z.object({
  dayOfWeek: daySchema,
  periodId: idSchema,
  classSubjectId: idSchema.nullable().optional(),
  customSubjectName: z.string().trim().min(2).max(100).nullable().optional(),
  teacherId: idSchema.nullable().optional(),
}).strict().superRefine((value, ctx) => {
  const hasClassSubject = Boolean(value.classSubjectId);
  const hasCustomName = Boolean(value.customSubjectName?.trim());

  if (hasClassSubject === hasCustomName) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["customSubjectName"],
      message: "Choose an assigned class subject or enter a manual subject/activity name, not both.",
    });
  }
});

export const updateTimetableEntrySchema = z.object({
  dayOfWeek: daySchema.optional(),
  periodId: idSchema.optional(),
  classSubjectId: idSchema.nullable().optional(),
  customSubjectName: z.string().trim().min(2).max(100).nullable().optional(),
  teacherId: idSchema.nullable().optional(),
}).strict().refine(
  (value) => Object.keys(value).length > 0,
  { message: "Provide at least one field to update." },
);
