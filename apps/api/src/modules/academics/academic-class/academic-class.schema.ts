import { z } from "zod";

/* =========================================
   CREATE ACADEMIC CLASS
========================================= */

export const createAcademicClassSchema = z.object({
  levelId: z.string().min(1, "Level is required"),

  name: z
    .string()
    .trim()
    .min(2, "Class name must be at least 2 characters")
    .max(100),

  code: z
    .string()
    .trim()
    .min(1, "Class code is required")
    .max(50),

  sequence: z
    .number()
    .int()
    .min(1)
    .optional(),

  isActive: z
    .boolean()
    .optional()
    .default(true),
});

/* =========================================
   UPDATE ACADEMIC CLASS
========================================= */

export const updateAcademicClassSchema = z
  .object({
    levelId: z.string().min(1).optional(),

    name: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    code: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .optional(),

    sequence: z
      .number()
      .int()
      .min(1)
      .optional(),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.levelId !== undefined ||
      data.name !== undefined ||
      data.code !== undefined ||
      data.sequence !== undefined ||
      data.isActive !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

/* =========================================
   ACADEMIC CLASS LIST QUERY
========================================= */

export const academicClassListQuerySchema = z
  .object({
    search: z
      .string()
      .trim()
      .max(100)
      .optional(),

    // Historical or current academic session.
    academicSessionId: z
      .string()
      .uuid("Invalid academic session ID")
      .optional(),

    // Term must belong to the selected academic session.
    termId: z
      .string()
      .uuid("Invalid academic term ID")
      .optional(),

    levelId: z
      .string()
      .trim()
      .optional(),

    isActive: z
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
  .superRefine((data, ctx) => {
    if (data.termId && !data.academicSessionId) {
      ctx.addIssue({
        code: "custom",
        path: ["academicSessionId"],
        message:
          "Academic session ID is required when a term ID is provided.",
      });
    }
  });

/* =========================================
   ACADEMIC CLASS PARAMS
========================================= */

export const academicClassIdParamSchema = z.object({
  id: z.string().uuid("Invalid academic class ID"),
});

/* =========================================
   TYPES
========================================= */

export type CreateAcademicClassSchemaInput = z.infer<
  typeof createAcademicClassSchema
>;

export type UpdateAcademicClassSchemaInput = z.infer<
  typeof updateAcademicClassSchema
>;

export type AcademicClassListQuerySchemaInput = z.infer<
  typeof academicClassListQuerySchema
>;

export type AcademicClassIdParam = z.infer<
  typeof academicClassIdParamSchema
>;