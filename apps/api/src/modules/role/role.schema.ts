import { z } from "zod";

export const roleLookupQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(100)
    .optional(),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(20),
});

export type RoleLookupQuery = z.infer<
  typeof roleLookupQuerySchema
>;