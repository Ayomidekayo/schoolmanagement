import { z } from "zod";

/**
 * ============================================================
 * SESSION
 * ============================================================
 */

export const academicSessionIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const createAcademicSessionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Academic session name is required")
      .max(100),

    campusId: z.string().uuid().optional(),

    startDate: z.string().optional(),

    endDate: z.string().optional(),

    isCurrent: z.boolean().default(false),

    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.endDate > data.startDate;
    },
    {
      message:
        "Session end date must be after the start date",
      path: ["endDate"],
    },
  );

export const updateAcademicSessionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    campusId: z
      .string()
      .uuid()
      .nullable()
      .optional(),

    startDate: z
      .string()
      .nullable()
      .optional(),

    endDate: z
      .string()
      .nullable()
      .optional(),

    isCurrent: z.boolean().optional(),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.endDate > data.startDate;
    },
    {
      message:
        "Session end date must be after the start date",
      path: ["endDate"],
    },
  );

export const academicSessionListQuerySchema =
  z.object({
    search: z
      .string()
      .trim()
      .max(100)
      .optional(),

    campusId: z
      .string()
      .uuid()
      .optional(),

    isCurrent: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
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
  });

/**
 * ============================================================
 * TERMS
 * ============================================================
 */

export const academicSessionTermParamSchema =
  z.object({
    id: z.string().uuid(),
    termId: z.string().uuid(),
  });

export const createTermSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Term name is required")
      .max(100),

    startDate: z.string().optional(),

    endDate: z.string().optional(),

    sequence: z
      .number()
      .int()
      .min(1),

    isCurrent: z.boolean().default(false),

    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.endDate > data.startDate;
    },
    {
      message:
        "Term end date must be after the start date",
      path: ["endDate"],
    },
  );

export const updateTermSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    startDate: z
      .string()
      .nullable()
      .optional(),

    endDate: z
      .string()
      .nullable()
      .optional(),

    sequence: z
      .number()
      .int()
      .min(1)
      .optional(),

    isCurrent: z.boolean().optional(),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.endDate > data.startDate;
    },
    {
      message:
        "Term end date must be after the start date",
      path: ["endDate"],
    },
  );

export type CreateAcademicSessionInput =
  z.infer<
    typeof createAcademicSessionSchema
  >;

export type UpdateAcademicSessionInput =
  z.infer<
    typeof updateAcademicSessionSchema
  >;

export type AcademicSessionListQuery =
  z.infer<
    typeof academicSessionListQuerySchema
  >;

export type CreateTermInput =
  z.infer<typeof createTermSchema>;

export type UpdateTermInput =
  z.infer<typeof updateTermSchema>;