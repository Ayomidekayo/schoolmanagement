import { z } from "zod";

const idSchema = z.string().trim().min(1, "ID is required.");

export const listAcademicSessionsQuerySchema = z.object({
  campusId: idSchema.optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const listAcademicTermsParamsSchema = z.object({
  academicSessionId: idSchema,
});

export const listAcademicTermsQuerySchema = z.object({
  campusId: idSchema.optional(),
});

export const currentAcademicContextQuerySchema = z.object({
  campusId: idSchema.optional(),
  requireTerm: z.enum(["true", "false"]).optional().transform((value) => value === "true"),
});

