import { z } from "zod";

/* =========================================
   PARAMS
========================================= */

export const academicClassSubjectIdParamSchema =
  z.object({
    id: z.string().uuid("Invalid class subject ID"),
  });

/* =========================================
   LIST QUERY
========================================= */

export const academicClassSubjectListQuerySchema =
  z
    .object({
      search: z
        .string()
        .trim()
        .max(100)
        .optional(),

      classId: z.string().uuid().optional(),

      subjectId: z.string().uuid().optional(),

      isActive: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),

      isCompulsory: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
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
    .strict();

/* =========================================
   CREATE
========================================= */

export const createAcademicClassSubjectSchema = z
  .object({
    classId: z.string().uuid(),

    subjectId: z.string().uuid(),

    isCompulsory: z.boolean().default(true),
  })
  .strict();

/* =========================================
   UPDATE
========================================= */

/**
 * Class and subject are immutable after creation.
 *
 * Teacher assignment is managed separately through
 * StaffSubjectAssignment.
 *
 * Activation/deactivation uses dedicated endpoints.
 */

export const updateAcademicClassSubjectSchema = z
  .object({
    isCompulsory: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => data.isCompulsory !== undefined,
    {
      message: "At least one field must be provided.",
    },
  );

/* =========================================
   TYPES
========================================= */

export type AcademicClassSubjectListQuery = z.infer<
  typeof academicClassSubjectListQuerySchema
>;

export type CreateAcademicClassSubjectInput = z.infer<
  typeof createAcademicClassSubjectSchema
>;

export type UpdateAcademicClassSubjectInput = z.infer<
  typeof updateAcademicClassSubjectSchema
>;

export type AcademicClassSubjectIdParam = z.infer<
  typeof academicClassSubjectIdParamSchema
>;