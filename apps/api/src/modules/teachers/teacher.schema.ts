import { z } from "zod";

export const teacherIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const teacherListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  status: z
    .enum([
      "ACTIVE",
      "INACTIVE",
      "SUSPENDED",
      "LEFT",
    ])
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

export const teacherLookupQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(20),
});

export type TeacherListQuery = z.infer<
  typeof teacherListQuerySchema
>;

export type TeacherLookupQuery = z.infer<
  typeof teacherLookupQuerySchema
>;