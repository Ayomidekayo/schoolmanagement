import { z } from "zod";

const feeCategoryCodeSchema = z
  .string()
  .trim()
  .min(2, "Category code must contain at least 2 characters")
  .max(30, "Category code cannot exceed 30 characters")
  .transform((value) => value.toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9_-]+$/, "Use only letters, numbers, underscores and hyphens"));

export const createFeeCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    code: feeCategoryCodeSchema,
    description: z.string().trim().max(500).nullable().optional(),
    sortOrder: z.number().int().min(0).max(10000).default(0),
  })
  .strict();

export const updateFeeCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    code: feeCategoryCodeSchema.optional(),
    description: z.string().trim().max(500).nullable().optional(),
    sortOrder: z.number().int().min(0).max(10000).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Provide at least one field to update",
      });
    }
  });

export const listFeeCategoriesQuerySchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const feeCategoryIdSchema = z
  .object({
    id: z.string().uuid("Invalid fee category ID"),
  })
  .strict();

export type CreateFeeCategorySchemaInput = z.infer<typeof createFeeCategorySchema>;
export type UpdateFeeCategorySchemaInput = z.infer<typeof updateFeeCategorySchema>;
export type ListFeeCategoriesQuerySchemaInput = z.infer<typeof listFeeCategoriesQuerySchema>;
