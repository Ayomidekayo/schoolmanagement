import { z } from 'zod'

/* =========================================
   CREATE LEVEL
========================================= */

// export const createLevelSchema = z
//   .object({
//     name: z
//       .string()
//       .trim()
//       .min(2, 'Level name must be at least 2 characters')
//       .max(100, 'Level name must not exceed 100 characters'),

//     // Generated automatically by the backend.
//     code: z
//       .string()
//       .trim()
//       .min(1, 'Level code is required')
//       .max(50, 'Level code must not exceed 50 characters')
//       .optional(),

//     // Generated automatically by the backend.
//     sequence: z.number().int().min(1, 'Sequence must be at least 1').optional(),

//     isActive: z.boolean().optional().default(true),
//   })
//   .strict()


export const createLevelSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Level name must be at least 2 characters")
      .max(100, "Level name must not exceed 100 characters"),

    // Backend generates this.
    code: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .optional(),

    // Backend generates this.
    sequence: z
      .number()
      .int()
      .min(1)
      .optional(),

    isActive: z
      .boolean()
      .optional()
      .default(true),
  })
  .strict();

/* =========================================
   UPDATE LEVEL
========================================= */

export const updateLevelSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Level name must be at least 2 characters')
      .max(100, 'Level name must not exceed 100 characters')
      .optional(),

    code: z
      .string()
      .trim()
      .min(1, 'Level code must not be empty')
      .max(50, 'Level code must not exceed 50 characters')
      .optional(),

    sequence: z.number().int().min(1, 'Sequence must be at least 1').optional(),

    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.code !== undefined ||
      data.sequence !== undefined ||
      data.isActive !== undefined,
    {
      message: 'At least one field must be provided.',
    },
  )

/* =========================================
   LIST LEVELS
========================================= */

export const levelListQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),

    isActive: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()

/* =========================================
   PARAMS
========================================= */

export const levelIdParamSchema = z.object({
  id: z.string().uuid('Invalid level ID'),
})

/* =========================================
   TYPES
========================================= */

export type CreateLevelInput = z.infer<typeof createLevelSchema>

export type UpdateLevelInput = z.infer<typeof updateLevelSchema>

export type LevelListQuery = z.infer<typeof levelListQuerySchema>
