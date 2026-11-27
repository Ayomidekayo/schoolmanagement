import { z } from "zod";

export const createSectionSchema = z.object({
  classId: z.string().min(1, "Class is required"),

  name: z
    .string()
    .trim()
    .min(1, "Section name is required")
    .max(100),

  code: z
    .string()
    .trim()
    .min(1, "Section code is required")
    .max(50),

  sequence: z
    .number()
    .int()
    .min(1)
    .optional(),

  capacity: z
    .number()
    .int()
    .min(1)
    .optional(),

  isActive: z
    .boolean()
    .optional()
    .default(true),
});

export const updateSectionSchema = z
  .object({
    classId: z
      .string()
      .min(1)
      .optional(),

    name: z
      .string()
      .trim()
      .min(1)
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

    capacity: z
      .number()
      .int()
      .min(1)
      .nullable()
      .optional(),

    isActive: z
      .boolean()
      .optional(),
  })
  .refine(
    (data) =>
      data.classId !== undefined ||
      data.name !== undefined ||
      data.code !== undefined ||
      data.sequence !== undefined ||
      data.capacity !== undefined ||
      data.isActive !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const sectionListQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    

    classId: z.string().uuid().optional(),

    levelId: z.string().uuid().optional(),

    academicSessionId: z.string().uuid().optional(),

    termId: z.string().uuid().optional(),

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
  .strict()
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

export const sectionIdParamSchema = z.object({
  id: z.string().min(1, "Section ID is required"),
});

export type CreateSectionInput = z.infer<
  typeof createSectionSchema
>;

export type UpdateSectionInput = z.infer<
  typeof updateSectionSchema
>;

export type SectionListQuery = z.infer<
  typeof sectionListQuerySchema
>;







