import { z } from "zod";

export const staffTypeSchema = z.enum([
  "TEACHER",
  "ADMINISTRATIVE",
  "ACCOUNTING",
  "SUPPORT",
  "OTHER",
]);

export const staffStatusSchema = z.enum([
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
  "LEFT",
]);

export const staffIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const createStaffSchema = z.object({
  staffNumber: z
    .string()
    .trim()
    .min(1, "Staff number is required")
    .max(50),

  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(100),

  middleName: z
    .string()
    .trim()
    .max(100)
    .optional()
    .nullable(),

  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .max(100),

  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(255)
    .optional()
    .nullable(),

  phone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .nullable(),

  staffType: staffTypeSchema.default("TEACHER"),

  status: staffStatusSchema.default("ACTIVE"),

  employmentDate: z
    .coerce
    .date()
    .optional()
    .nullable(),
});

export const updateStaffSchema = createStaffSchema.partial();

export const staffListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  staffType: staffTypeSchema.optional(),

  status: staffStatusSchema.optional(),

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

export const staffLookupQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  staffType: staffTypeSchema.optional(),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(20),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type StaffListQuery = z.infer<typeof staffListQuerySchema>;
export type StaffLookupQuery = z.infer<typeof staffLookupQuerySchema>;