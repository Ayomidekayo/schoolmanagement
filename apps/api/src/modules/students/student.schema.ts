import { z } from "zod";

// ============================================================
// CREATE STUDENT
// ============================================================

export const createStudentSchema = z.object({
  admissionNumber: z
    .string()
    .trim()
    .min(1, "Admission number is required")
    .max(50, "Admission number must not exceed 50 characters"),

  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(100, "First name must not exceed 100 characters"),

  middleName: z
    .string()
    .trim()
    .max(100, "Middle name must not exceed 100 characters")
    .optional(),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(100, "Last name must not exceed 100 characters"),

  dateOfBirth: z.coerce
    .date({
      message: "Date of birth must be a valid date",
    })
    .optional(),

  gender: z
    .enum(["MALE", "FEMALE", "OTHER"])
    .optional(),

  email: z
    .string()
    .trim()
    .email("Email must be valid")
    .optional(),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number must not exceed 30 characters")
    .optional(),

  address: z
    .string()
    .trim()
    .max(500, "Address must not exceed 500 characters")
    .optional(),
});

// ============================================================
// UPDATE STUDENT
// ============================================================

export const updateStudentSchema = z.object({
  admissionNumber: z
    .string()
    .trim()
    .min(1, "Admission number cannot be empty")
    .max(50, "Admission number must not exceed 50 characters")
    .optional(),

  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(100, "First name must not exceed 100 characters")
    .optional(),

  middleName: z
    .string()
    .trim()
    .max(100, "Middle name must not exceed 100 characters")
    .nullable()
    .optional(),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(100, "Last name must not exceed 100 characters")
    .optional(),

  dateOfBirth: z.coerce
    .date({
      message: "Date of birth must be a valid date",
    })
    .nullable()
    .optional(),

  gender: z
    .enum(["MALE", "FEMALE", "OTHER"])
    .nullable()
    .optional(),

  email: z
    .string()
    .trim()
    .email("Email must be valid")
    .nullable()
    .optional(),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number must not exceed 30 characters")
    .nullable()
    .optional(),

  address: z
    .string()
    .trim()
    .max(500, "Address must not exceed 500 characters")
    .nullable()
    .optional(),
});

// ============================================================
// STUDENT LIST QUERY
// ============================================================

export const studentListQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),

    status: z
      .enum([
        "ACTIVE",
        "INACTIVE",
        "GRADUATED",
        "TRANSFERRED",
        "WITHDRAWN",
      ])
      .optional(),

    // Academic placement filters
    classId: z.string().uuid().optional(),

    programId: z.string().uuid().optional(),

    sectionId: z.string().uuid().optional(),

    // Academic period filters
    academicSessionId: z.string().uuid().optional(),

    termId: z.string().uuid().optional(),

    // Pagination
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
          "Academic session ID is required when selecting a historical term",
      });
    }

    if (data.programId && !data.classId) {
      ctx.addIssue({
        code: "custom",
        path: ["classId"],
        message:
          "Class ID is required when filtering students by department",
      });
    }

    if (data.sectionId && !data.classId) {
      ctx.addIssue({
        code: "custom",
        path: ["classId"],
        message:
          "Class ID is required when filtering students by section",
      });
    }
  });

// ============================================================
// STUDENT LOOKUP QUERY
// ============================================================

// ============================================================
// STUDENT LOOKUP QUERY
// ============================================================

export const studentLookupQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),

    // Academic period
    academicSessionId: z.string().uuid().optional(),
    termId: z.string().uuid().optional(),

    // Academic structure
    levelId: z.string().uuid().optional(),
    classId: z.string().uuid().optional(),
    sectionId: z.string().uuid().optional(),
    programId: z.string().uuid().optional(),

    // Pagination
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .superRefine((data, ctx) => {
    if (data.termId && !data.academicSessionId) {
      ctx.addIssue({
        code: "custom",
        path: ["academicSessionId"],
        message: "Academic session ID is required when selecting a term",
      });
    }

    if (data.sectionId && !data.classId) {
      ctx.addIssue({
        code: "custom",
        path: ["classId"],
        message: "Class ID is required when filtering students by section",
      });
    }

    if (data.programId && !data.classId) {
      ctx.addIssue({
        code: "custom",
        path: ["classId"],
        message: "Class ID is required when filtering students by programme",
      });
    }
  });

// ============================================================
// TYPES
// ============================================================

export type CreateStudentInput =
  z.infer<typeof createStudentSchema>;

export type UpdateStudentInput =
  z.infer<typeof updateStudentSchema>;

export type StudentListQuery =
  z.infer<typeof studentListQuerySchema>;

export type StudentLookupQuery =
  z.infer<typeof studentLookupQuerySchema>;