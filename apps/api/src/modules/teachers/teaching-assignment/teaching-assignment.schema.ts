import { z } from "zod";

export const teachingAssignmentType = {
  CLASS_TEACHER: "CLASS_TEACHER",
  SUBJECT_TEACHER: "SUBJECT_TEACHER",
} as const;

export const teachingAssignmentTypeSchema = z.enum([
  teachingAssignmentType.CLASS_TEACHER,
  teachingAssignmentType.SUBJECT_TEACHER,
]);

/* ============================================================
   CREATE
============================================================ */

export const createTeachingAssignmentSchema = z
  .object({
    assignmentType: teachingAssignmentTypeSchema,

    teacherId: z.string().uuid(),

    // Required for both assignment types.
    classId: z.string().uuid(),

    // Identifies the exact class-subject allocation.
    // Required only for SUBJECT_TEACHER.
    classSubjectId: z.string().uuid().optional(),

    // Optional: defaults to the current academic session.
    academicSessionId: z.string().uuid().optional(),

    validFrom: z.coerce.date().optional(),

    validUntil: z.coerce.date().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.assignmentType === "SUBJECT_TEACHER" &&
      !data.classSubjectId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["classSubjectId"],
        message:
          "A class-subject allocation is required for a subject teacher assignment.",
      });
    }

    if (
      data.assignmentType === "CLASS_TEACHER" &&
      data.classSubjectId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["classSubjectId"],
        message:
          "A class teacher assignment must not include a class-subject allocation.",
      });
    }

    if (
      data.validFrom &&
      data.validUntil &&
      data.validUntil < data.validFrom
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["validUntil"],
        message:
          "The end date cannot be earlier than the start date.",
      });
    }
  });

/* ============================================================
   UPDATE
============================================================ */

export const updateTeachingAssignmentSchema = z
  .object({
    validUntil: z.coerce.date().nullable().optional(),
  })
  .strict();

/* ============================================================
   LIST
============================================================ */

export const teachingAssignmentListQuerySchema = z
  .object({
    assignmentType: teachingAssignmentTypeSchema.optional(),

    teacherId: z.string().uuid().optional(),

    classId: z.string().uuid().optional(),

    // Filter by an exact class-subject allocation.
    classSubjectId: z.string().uuid().optional(),

    // Retained as a useful list filter across allocations
    // belonging to the same subject.
    subjectId: z.string().uuid().optional(),

    academicSessionId: z.string().uuid().optional(),

    search: z.string().trim().max(120).optional(),

    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.assignmentType === "CLASS_TEACHER" &&
      data.subjectId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["subjectId"],
        message:
          "Subject filtering is not valid for class teacher assignments.",
      });
    }

    if (
      data.assignmentType === "CLASS_TEACHER" &&
      data.classSubjectId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["classSubjectId"],
        message:
          "Class-subject allocation filtering is not valid for class teacher assignments.",
      });
    }
  });

/* ============================================================
   ROUTE PARAMS
============================================================ */

export const teachingAssignmentIdParamSchema = z
  .object({
    id: z.string().uuid("Invalid teaching assignment ID."),
  })
  .strict();

export type TeachingAssignmentIdParam = z.infer<
  typeof teachingAssignmentIdParamSchema
>;

export type TeachingAssignmentType = z.infer<
  typeof teachingAssignmentTypeSchema
>;

export type CreateTeachingAssignmentInput = z.infer<
  typeof createTeachingAssignmentSchema
>;

export type ResolvedCreateTeachingAssignmentInput =
  Omit<CreateTeachingAssignmentInput, "academicSessionId"> & {
    academicSessionId: string;
  };

export type UpdateTeachingAssignmentInput = z.infer<
  typeof updateTeachingAssignmentSchema
>;

export type TeachingAssignmentListQuery = z.infer<
  typeof teachingAssignmentListQuerySchema
>;