import { z } from "zod";

export const parentRelationshipSchema = z.enum([
  "FATHER",
  "MOTHER",
  "GUARDIAN",
  "GRANDFATHER",
  "GRANDMOTHER",
  "UNCLE",
  "AUNT",
  "SIBLING",
  "OTHER",
]);

export const createParentSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(100),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(100),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .trim()
    .min(7, "Phone number is too short")
    .max(30),

  address: z
    .string()
    .trim()
    .max(255)
    .optional(),

  occupation: z
    .string()
    .trim()
    .max(100)
    .optional(),
});

export const updateParentSchema = createParentSchema.partial();

export const linkParentToStudentSchema = z.object({
  studentId: z.string().uuid(),

  relationship: parentRelationshipSchema,

  isPrimary: z.boolean().default(false),

  isEmergency: z.boolean().default(false),

  canPickup: z.boolean().default(true),

  receivesAlerts: z.boolean().default(true),
});
export const parentLookupQuerySchema = z.object({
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

export type ParentLookupQuery = z.infer<
  typeof parentLookupQuerySchema
>;
export type CreateParentInput = z.infer<typeof createParentSchema>;
export type UpdateParentInput = z.infer<typeof updateParentSchema>;
export type LinkParentToStudentInput = z.infer<
  typeof linkParentToStudentSchema
>;




export const parentRelationshipSettingsSchema = z.object({
  relationship: parentRelationshipSchema,
  isPrimary: z.boolean().default(false),
  isEmergency: z.boolean().default(false),
  canPickup: z.boolean().default(true),
  receivesAlerts: z.boolean().default(true),
});

export const studentParentLinkSchema = parentRelationshipSettingsSchema.extend({
  parentId: z.string().uuid(),
});

export const studentParentSearchSchema = z.object({
  search: z.string().trim().min(2).max(100),
  limit: z.coerce.number().int().min(1).max(20).default(20),
});

export const createAndLinkParentSchema = z.object({
  parent: createParentSchema,
  relationship: parentRelationshipSettingsSchema,
});

export type StudentParentRelationshipSettings = z.infer<
  typeof parentRelationshipSettingsSchema
>;
export type StudentParentLinkInput = z.infer<
  typeof studentParentLinkSchema
>;
export type StudentParentSearchQuery = z.infer<
  typeof studentParentSearchSchema
>;
export type CreateAndLinkParentInput = z.infer<
  typeof createAndLinkParentSchema
>;
