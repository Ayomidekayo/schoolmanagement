import { z } from "zod";

const feeItemCodeSchema = z
  .string()
  .trim()
  .min(2, "Fee item code must contain at least 2 characters")
  .max(40, "Fee item code cannot exceed 40 characters")
  .transform((value) => value.toUpperCase())
  .pipe(
    z.string().regex(
      /^[A-Z0-9_-]+$/,
      "Use only letters, numbers, underscores and hyphens",
    ),
  );

/**
 * Accept money as a decimal string to avoid JavaScript floating-point loss.
 * Decimal(18, 2) supports up to 16 integer digits and 2 decimal places.
 */
export const moneyAmountSchema = z
  .string()
  .trim()
  .regex(
    /^(?:0|[1-9]\d{0,15})(?:\.\d{1,2})?$/,
    "Enter a valid non-negative amount with up to 2 decimal places",
  );

export const feeBillingFrequencyValues = [
  "ONE_TIME",
  "PER_TERM",
  "PER_SESSION",
  "MONTHLY",
  "ANNUAL",
  "CUSTOM",
] as const;

export const feeBillingPartyValues = ["STUDENT", "PARENT"] as const;

export const createFeeItemSchema = z
  .object({
    categoryId: z.string().uuid("Invalid fee category ID"),
    name: z.string().trim().min(2).max(100),
    code: feeItemCodeSchema,
    description: z.string().trim().max(1000).nullable().optional(),
    defaultAmount: moneyAmountSchema,
    billingFrequency: z.enum(feeBillingFrequencyValues).default("PER_TERM"),
    billingParty: z.enum(feeBillingPartyValues).default("STUDENT"),
    isMandatory: z.boolean().default(true),
    isRefundable: z.boolean().default(false),
    allowDiscount: z.boolean().default(true),
  })
  .strict();

export const updateFeeItemSchema = z
  .object({
    categoryId: z.string().uuid("Invalid fee category ID").optional(),
    name: z.string().trim().min(2).max(100).optional(),
    code: feeItemCodeSchema.optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    defaultAmount: moneyAmountSchema.optional(),
    billingFrequency: z.enum(feeBillingFrequencyValues).optional(),
    billingParty: z.enum(feeBillingPartyValues).optional(),
    isMandatory: z.boolean().optional(),
    isRefundable: z.boolean().optional(),
    allowDiscount: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Provide at least one field to update",
      });
    }
  });

export const listFeeItemsQuerySchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    categoryId: z.string().uuid().optional(),
    billingFrequency: z.enum(feeBillingFrequencyValues).optional(),
    billingParty: z.enum(feeBillingPartyValues).optional(),
    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const feeItemIdSchema = z
  .object({
    id: z.string().uuid("Invalid fee item ID"),
  })
  .strict();

export type CreateFeeItemSchemaInput = z.infer<typeof createFeeItemSchema>;
export type UpdateFeeItemSchemaInput = z.infer<typeof updateFeeItemSchema>;
export type ListFeeItemsQuerySchemaInput = z.infer<typeof listFeeItemsQuerySchema>;
