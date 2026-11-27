import { z } from "zod";

export const createCampusSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100),

  code: z
    .string()
    .trim()
    .min(2)
    .max(20)
    .transform((value) => value.toUpperCase()),

  address: z.string().trim().max(255).optional(),

  city: z.string().trim().max(100).optional(),

  state: z.string().trim().max(100).optional(),

  isMain: z.boolean().optional(),
});

export const updateCampusSchema =
  createCampusSchema.partial();

export type CreateCampusInput =
  z.infer<typeof createCampusSchema>;

export type UpdateCampusInput =
  z.infer<typeof updateCampusSchema>;