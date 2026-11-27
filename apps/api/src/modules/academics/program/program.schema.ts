// import { z } from "zod";

import z from "zod";

// export const createProgramSchema = z.object({
//   name: z
//     .string()
//     .trim()
//     .min(2, "Program name must be at least 2 characters")
//     .max(100, "Program name must not exceed 100 characters"),

//   code: z
//     .string()
//     .trim()
//     .min(1, "Program code is required")
//     .max(50, "Program code must not exceed 50 characters"),

//   description: z
//     .string()
//     .trim()
//     .max(500, "Description must not exceed 500 characters")
//     .optional(),
// });

// export const updateProgramSchema = z.object({
//   name: z
//     .string()
//     .trim()
//     .min(2, "Program name must be at least 2 characters")
//     .max(100, "Program name must not exceed 100 characters")
//     .optional(),

//   code: z
//     .string()
//     .trim()
//     .min(1, "Program code is required")
//     .max(50, "Program code must not exceed 50 characters")
//     .optional(),

//   description: z
//     .string()
//     .trim()
//     .max(500, "Description must not exceed 500 characters")
//     .nullable()
//     .optional(),
// });

// export const programListQuerySchema = z.object({
//   search: z
//     .string()
//     .trim()
//     .max(100)
//     .optional(),

//   isActive: z
//     .enum(["true", "false"])
//     .transform((value) => value === "true")
//     .optional(),

//   page: z.coerce
//     .number()
//     .int()
//     .min(1)
//     .default(1),

//   limit: z.coerce
//     .number()
//     .int()
//     .min(1)
//     .max(100)
//     .default(20),
// });

// export type CreateProgramInput =
//   z.infer<typeof createProgramSchema>;

// export type UpdateProgramInput =
//   z.infer<typeof updateProgramSchema>;

// export type ProgramListQuery =
//   z.infer<typeof programListQuerySchema>;

export const createProgramSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Program name must be at least 2 characters")
    .max(100, "Program name must not exceed 100 characters"),
  code: z
    .string()
    .trim()
    .min(1, "Program code is required")
    .max(50, "Program code must not exceed 50 characters")
    .transform((value) => value.toUpperCase()),
  description: z
    .string()
    .trim()
    .max(500, "Description must not exceed 500 characters")
    .optional(),
});

export const updateProgramSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Program name must be at least 2 characters")
    .max(100, "Program name must not exceed 100 characters")
    .optional(),
  code: z
    .string()
    .trim()
    .min(1, "Program code is required")
    .max(50, "Program code must not exceed 50 characters")
    .transform((value) => value.toUpperCase())
    .optional(),
  description: z
    .string()
    .trim()
    .max(500, "Description must not exceed 500 characters")
    .nullable()
    .optional(),
  // Also allows a previously deactivated department to be reactivated.
  isActive: z.boolean().optional(),
});

export const replaceProgramClassesSchema = z.object({
  classIds: z.array(z.string().uuid("Each class ID must be a valid UUID")).max(100),
});

export const programListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateProgramInput = z.infer<typeof createProgramSchema>;
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;
export type ReplaceProgramClassesInput = z.infer<typeof replaceProgramClassesSchema>;
export type ProgramListQuery = z.infer<typeof programListQuerySchema>;
