import { z } from "zod";

const uuidSchema = z.string().uuid("A valid ID is required");
const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

function isRealDateOnly(value: string): boolean {
  if (!dateOnlyPattern.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const dateOnlySchema = z
  .string()
  .regex(dateOnlyPattern, "Date must use YYYY-MM-DD format")
  .refine(isRealDateOnly, "Date must be a valid calendar date");

const sessionStatusSchema = z.enum(["OPEN", "CLOSED"]);
const attendanceStatusSchema = z.enum([
  "UNMARKED",
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
]);
const markableStatusSchema = z.enum([
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
]);
const correctionStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);
const methodSchema = z.enum(["MANUAL", "QR_CODE", "PIN", "BIOMETRIC", "IMPORT"]);

const pageSchema = z.coerce.number().int().min(1).default(1);
const limitSchema = z.coerce.number().int().min(1).max(100).default(20);

function optionalBooleanSchema() {
  return z.preprocess((value) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  }, z.boolean().optional());
}

export const attendanceIdParamSchema = z.object({ id: uuidSchema });

export const attendanceSessionIdParamSchema = z.object({
  sessionId: uuidSchema,
});

export const attendanceRecordParamSchema = z.object({
  recordId: uuidSchema,
});

export const attendanceSessionRecordParamsSchema = z.object({
  sessionId: uuidSchema,
  recordId: uuidSchema,
});

// AttendanceCorrection uses cuid(), unlike the UUID-based attendance records.
export const attendanceCorrectionParamSchema = z.object({
  correctionId: z.string().trim().min(1).max(64),
});

export const openAttendanceSessionSchema = z.object({
  academicSessionId: uuidSchema,
  termId: uuidSchema.nullable().optional(),
  classId: uuidSchema,
  // Required by service validation when sectionEnabled=true; normalized to null otherwise.
  sectionId: uuidSchema.nullable().optional(),
  attendanceDate: dateOnlySchema,
}).strict();

export const attendanceSessionListQuerySchema = z.object({
  classId: uuidSchema.optional(),
  sectionId: uuidSchema.optional(),
  academicSessionId: uuidSchema.optional(),
  termId: uuidSchema.optional(),
  status: sessionStatusSchema.optional(),
  fromDate: dateOnlySchema.optional(),
  toDate: dateOnlySchema.optional(),
  page: pageSchema,
  limit: limitSchema,
}).refine(
  (value) => !value.fromDate || !value.toDate || value.fromDate <= value.toDate,
  { message: "fromDate must be on or before toDate", path: ["fromDate"] },
);

export const attendanceRecordListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: attendanceStatusSchema.optional(),
  page: pageSchema,
  limit: limitSchema.default(50),
});

export const markAttendanceSchema = z.object({
  status: markableStatusSchema,
  note: z.string().trim().max(500).nullable().optional(),
}).strict();

const bulkAttendanceItemSchema = z.object({
  studentId: uuidSchema,
  status: markableStatusSchema,
  note: z.string().trim().max(500).nullable().optional(),
}).strict();

export const bulkMarkAttendanceSchema = z.object({
  records: z.array(bulkAttendanceItemSchema)
    .min(1, "At least one attendance record is required")
    .max(500, "A single bulk request may contain at most 500 students"),
}).strict().superRefine((value, context) => {
  const seen = new Set<string>();
  value.records.forEach((record, index) => {
    if (seen.has(record.studentId)) {
      context.addIssue({
        code: "custom",
        message: "A student may appear only once in a bulk request",
        path: ["records", index, "studentId"],
      });
    }
    seen.add(record.studentId);
  });
});

export const requestAttendanceCorrectionSchema = z.object({
  newStatus: markableStatusSchema,
  newMethod: methodSchema.optional(),
  newNote: z.string().trim().max(500).nullable().optional(),
  reason: z.string().trim().min(5).max(1000).refine(
    (value) => /\S/.test(value),
    "Reason cannot contain only whitespace",
  ),
}).strict();

export const reviewAttendanceCorrectionSchema = z.object({
  reviewNote: z.string().trim().max(1000).nullable().optional(),
}).strict();

export const attendanceCorrectionListQuerySchema = z.object({
  status: correctionStatusSchema.optional(),
  recordId: uuidSchema.optional(),
  page: pageSchema,
  limit: limitSchema,
});

export const attendanceSummaryQuerySchema = z.object({
  includeUnmarked: optionalBooleanSchema(),
});

export type OpenAttendanceSessionBody = z.infer<typeof openAttendanceSessionSchema>;
export type AttendanceSessionListQueryInput = z.infer<typeof attendanceSessionListQuerySchema>;
export type AttendanceRecordListQueryInput = z.infer<typeof attendanceRecordListQuerySchema>;
export type MarkAttendanceBody = z.infer<typeof markAttendanceSchema>;
export type BulkMarkAttendanceBody = z.infer<typeof bulkMarkAttendanceSchema>;
export type RequestAttendanceCorrectionBody = z.infer<typeof requestAttendanceCorrectionSchema>;
export type ReviewAttendanceCorrectionBody = z.infer<typeof reviewAttendanceCorrectionSchema>;
export type AttendanceCorrectionListQueryInput = z.infer<typeof attendanceCorrectionListQuerySchema>;
