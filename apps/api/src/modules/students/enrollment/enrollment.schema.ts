import { z } from "zod";

// ============================================================
// CREATE ENROLLMENT
// ============================================================

export const createEnrollmentSchema = z.object({
  studentId: z.string().uuid(
    "Student ID must be a valid UUID",
  ),

  programId: z
    .string()
    .uuid("Program ID must be a valid UUID")
    .nullable()
    .optional(),

  classId: z.string().uuid(
    "Class ID must be a valid UUID",
  ),

  sectionId: z.string().uuid(
    "Section ID must be a valid UUID",
  ),
}).strict();

// ============================================================
// UPDATE ENROLLMENT
// ============================================================

export const updateEnrollmentSchema = z.object({
  termId: z
    .string()
    .uuid("Term ID must be a valid UUID")
    .nullable()
    .optional(),

  programId: z
    .string()
    .uuid("Program ID must be a valid UUID")
    .nullable()
    .optional(),

  classId: z
    .string()
    .uuid("Class ID must be a valid UUID")
    .optional(),

  sectionId: z
    .string()
    .uuid("Section ID must be a valid UUID")
    .optional(),

  status: z
    .enum([
      "ACTIVE",
      "COMPLETED",
      "TRANSFERRED",
      "WITHDRAWN",
    ])
    .optional(),
});

// ============================================================
// ENROLLMENT LIST QUERY
// ============================================================

export const enrollmentListQuerySchema = z
  .object({
    studentId: z.string().uuid().optional(),

    academicSessionId: z.string().uuid().optional(),

    termId: z.string().uuid().optional(),

    programId: z.string().uuid().optional(),

    classId: z.string().uuid().optional(),

    sectionId: z.string().uuid().optional(),

    status: z
      .enum([
        "ACTIVE",
        "COMPLETED",
        "TRANSFERRED",
        "WITHDRAWN",
      ])
      .optional(),

    page: z.coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(20),
  })
  .superRefine((data, ctx) => {
    if (data.termId && !data.academicSessionId) {
      ctx.addIssue({
        code: "custom",
        path: ["academicSessionId"],
        message:
          "Academic session ID is required when selecting a term",
      });
    }
  });

// ============================================================
// CHANGE ENROLLMENT / PLACEMENT
// ============================================================

export const changeEnrollmentSchema = z.object({
  academicSessionId: z
    .string()
    .uuid("Academic session ID must be a valid UUID"),

  termId: z
    .string()
    .uuid("Term ID must be a valid UUID"),

  programId: z
    .string()
    .uuid("Program ID must be a valid UUID")
    .nullable()
    .optional(),

  classId: z.string().uuid(
    "Class ID must be a valid UUID",
  ),

  sectionId: z.string().uuid(
    "Section ID must be a valid UUID",
  ),
}).strict();

// ============================================================
// TYPES
// ============================================================

export type ChangeEnrollmentInput =
  z.infer<typeof changeEnrollmentSchema>;

export type CreateEnrollmentInput =
  z.infer<typeof createEnrollmentSchema>;

export type UpdateEnrollmentInput =
  z.infer<typeof updateEnrollmentSchema>;

export type EnrollmentListQuery =
  z.infer<typeof enrollmentListQuerySchema>;