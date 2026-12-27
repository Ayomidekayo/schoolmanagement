import { z } from "zod";

const uuidSchema = z.string().uuid("A valid ID is required");

// ============================================================
// CREATE ENROLLMENT
// ============================================================
export const createEnrollmentSchema = z.object({
  studentId: uuidSchema,
  programId: uuidSchema.nullable().optional(),
  classId: uuidSchema,
  // Required by service validation only when sectionEnabled=true.
  sectionId: uuidSchema.nullable().optional(),
}).strict();

// ============================================================
// UPDATE ENROLLMENT
// ============================================================
export const updateEnrollmentSchema = z.object({
  termId: uuidSchema.nullable().optional(),
  programId: uuidSchema.nullable().optional(),
  classId: uuidSchema.optional(),
  sectionId: uuidSchema.nullable().optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "TRANSFERRED", "WITHDRAWN"]).optional(),
}).strict();

// ============================================================
// ENROLLMENT LIST QUERY
// ============================================================
export const enrollmentListQuerySchema = z.object({
  studentId: uuidSchema.optional(),
  academicSessionId: uuidSchema.optional(),
  termId: uuidSchema.optional(),
  programId: uuidSchema.optional(),
  classId: uuidSchema.optional(),
  // Omit this filter to include all sections and sectionless enrollments.
  sectionId: uuidSchema.optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "TRANSFERRED", "WITHDRAWN"]).optional(),
  includeCompleted: z.preprocess(
    (value) => value === "true" ? true : value === "false" ? false : value,
    z.boolean().optional(),
  ),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).superRefine((data, ctx) => {
  if (data.termId && !data.academicSessionId) {
    ctx.addIssue({
      code: "custom",
      path: ["academicSessionId"],
      message: "Academic session ID is required when selecting a term",
    });
  }
});

// ============================================================
// BULK RE-ENROLLMENT FROM PREVIOUS PERIOD
// ============================================================
export const bulkEnrollStudentsSchema = z.object({
  sourceTermId: uuidSchema,
  classId: uuidSchema,
  /** Omit IDs and set selectAll=true to process the entire source class. */
  selectAll: z.boolean().optional().default(false),
  studentIds: z.array(uuidSchema)
    .max(500, "A single manually selected request may contain at most 500 students")
    .optional(),
}).strict().superRefine((data, ctx) => {
  const studentIds = data.studentIds ?? [];
  if (!data.selectAll && studentIds.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["studentIds"],
      message: "Select at least one student or choose all students in the class",
    });
  }
  if (data.selectAll && studentIds.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["studentIds"],
      message: "Choose either all students or specific students, not both",
    });
  }
  const uniqueIds = new Set(studentIds);
  if (uniqueIds.size !== studentIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["studentIds"],
      message: "A student may only be selected once",
    });
  }
});

// ============================================================
// CHANGE ENROLLMENT / PLACEMENT
// ============================================================
export const changeEnrollmentSchema = z.object({
  academicSessionId: uuidSchema,
  termId: uuidSchema,
  programId: uuidSchema.nullable().optional(),
  classId: uuidSchema,
  sectionId: uuidSchema.nullable().optional(),
}).strict();

// ============================================================
// TYPES
// ============================================================
export type ChangeEnrollmentInput = z.infer<typeof changeEnrollmentSchema>;
export type CreateEnrollmentInput = z.infer<typeof createEnrollmentSchema>;
export type UpdateEnrollmentInput = z.infer<typeof updateEnrollmentSchema>;
export type EnrollmentListQuery = z.infer<typeof enrollmentListQuerySchema>;
export type BulkEnrollStudentsInput = z.infer<typeof bulkEnrollStudentsSchema>;
