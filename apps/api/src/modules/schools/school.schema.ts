import { z } from "zod";

export const updateSchoolSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "School name must be at least 2 characters")
    .max(150)
    .optional(),

  email: z
    .string()
    .trim()
    .email("Please provide a valid school email")
    .optional(),

  phone: z
    .string()
    .trim()
    .max(30)
    .optional(),

  address: z
    .string()
    .trim()
    .max(255)
    .optional(),

  city: z
    .string()
    .trim()
    .max(100)
    .optional(),

  state: z
    .string()
    .trim()
    .max(100)
    .optional(),

  logoUrl: z
    .string()
    .trim()
    .url("Please provide a valid logo URL")
    .optional(),

  primaryColor: z
    .string()
    .trim()
    .max(20)
    .optional(),

  secondaryColor: z
    .string()
    .trim()
    .max(20)
    .optional(),
});

export type UpdateSchoolInput = z.infer<
  typeof updateSchoolSchema
>;