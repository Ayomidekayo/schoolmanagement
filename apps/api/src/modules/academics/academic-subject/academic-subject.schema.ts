import { z } from "zod";

export const createAcademicSubjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Subject name is required")
    .max(150),

  code: z
    .string()
    .trim()
    .min(1, "Subject code is required")
    .max(50),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional(),

  isCompulsory: z
    .boolean()
    .optional()
    .default(true),

  isActive: z
    .boolean()
    .optional()
    .default(true),
});

export const updateAcademicSubjectSchema =
  z
    .object({
      name: z
        .string()
        .trim()
        .min(2)
        .max(150)
        .optional(),

      code: z
        .string()
        .trim()
        .min(1)
        .max(50)
        .optional(),

      description: z
        .string()
        .trim()
        .max(1000)
        .nullable()
        .optional(),

      isCompulsory: z
        .boolean()
        .optional(),

      isActive: z
        .boolean()
        .optional(),
    })
    .refine(
      (data) =>
        Object.keys(data).length > 0,
      {
        message:
          "At least one field must be provided",
      },
    );

export const academicSubjectListQuerySchema =
  z.object({
    search: z
      .string()
      .trim()
      .max(100)
      .optional(),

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
  });

export const academicSubjectIdParamSchema =
  z.object({
    id: z.string().uuid(),
  });

export type CreateAcademicSubjectInput =
  z.infer<
    typeof createAcademicSubjectSchema
  >;

export type UpdateAcademicSubjectInput =
  z.infer<
    typeof updateAcademicSubjectSchema
  >;

export type AcademicSubjectListQuery =
  z.infer<
    typeof academicSubjectListQuerySchema
  >;