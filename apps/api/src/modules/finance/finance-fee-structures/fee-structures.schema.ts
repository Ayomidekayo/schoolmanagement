import { z } from "zod";

const uuidSchema = z.string().uuid("Invalid ID");

const feeStructureCodeSchema = z
  .string()
  .trim()
  .min(2, "Fee structure code must contain at least 2 characters")
  .max(40, "Fee structure code cannot exceed 40 characters")
  .transform((value) => value.toUpperCase())
  .pipe(
    z.string().regex(
      /^[A-Z0-9_-]+$/,
      "Use only letters, numbers, underscores and hyphens",
    ),
  );

/**
 * Money is accepted as a string to avoid JavaScript floating-point rounding.
 * Matches Decimal(18, 2).
 */
export const feeStructureMoneySchema = z
  .string()
  .trim()
  .regex(
    /^(?:0|[1-9]\d{0,15})(?:\.\d{1,2})?$/,
    "Enter a non-negative amount with up to 2 decimal places",
  );

/**
 * Quantities match Decimal(12, 3). Number conversion is used only to reject
 * zero; calculations are performed with integer arithmetic in the service.
 */
const feeStructureQuantitySchema = z
  .string()
  .trim()
  .regex(
    /^(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/,
    "Enter a quantity with up to 3 decimal places",
  )
  .refine((value) => Number(value) > 0, "Quantity must be greater than zero");

const isoDateTimeSchema = z.string().datetime({ offset: true });

export const feeStructureTargetSchema = z.discriminatedUnion("targetType", [
  z
    .object({
      targetType: z.literal("LEVEL"),
      levelId: uuidSchema,
    })
    .strict(),
  z
    .object({
      targetType: z.literal("CLASS"),
      classId: uuidSchema,
    })
    .strict(),
  z
    .object({
      targetType: z.literal("SECTION"),
      classId: uuidSchema,
      sectionId: uuidSchema,
    })
    .strict(),
  z
    .object({
      targetType: z.literal("PROGRAM"),
      programId: uuidSchema,
    })
    .strict(),
]);

export const feeStructureLineSchema = z
  .object({
    feeItemId: uuidSchema,
    amount: feeStructureMoneySchema,
    quantity: feeStructureQuantitySchema.default("1.000"),
    isMandatory: z.boolean().nullable().optional(),
    dueDateOffsetDays: z.number().int().min(0).max(3650).nullable().optional(),
    description: z.string().trim().max(500).nullable().optional(),
  })
  .strict();

export const createFeeStructureSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    code: feeStructureCodeSchema,
    description: z.string().trim().max(1000).nullable().optional(),
    campusId: uuidSchema.nullable().optional(),
    academicSessionId: uuidSchema,
    termId: uuidSchema.nullable().optional(),
    effectiveFrom: isoDateTimeSchema.nullable().optional(),
    effectiveUntil: isoDateTimeSchema.nullable().optional(),
    targets: z.array(feeStructureTargetSchema).max(200).default([]),
    lines: z.array(feeStructureLineSchema).min(1).max(100),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.effectiveFrom && value.effectiveUntil) {
      if (new Date(value.effectiveUntil).getTime() < new Date(value.effectiveFrom).getTime()) {
        context.addIssue({
          code: "custom",
          path: ["effectiveUntil"],
          message: "Effective-until date cannot be before effective-from date",
        });
      }
    }
  });

export const updateFeeStructureSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    code: feeStructureCodeSchema.optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    effectiveFrom: isoDateTimeSchema.nullable().optional(),
    effectiveUntil: isoDateTimeSchema.nullable().optional(),
    targets: z.array(feeStructureTargetSchema).max(200).optional(),
    lines: z.array(feeStructureLineSchema).min(1).max(100).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Provide at least one field to update",
      });
    }

    if (value.effectiveFrom && value.effectiveUntil) {
      if (new Date(value.effectiveUntil).getTime() < new Date(value.effectiveFrom).getTime()) {
        context.addIssue({
          code: "custom",
          path: ["effectiveUntil"],
          message: "Effective-until date cannot be before effective-from date",
        });
      }
    }
  });

export const listFeeStructuresQuerySchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    status: z.enum(["DRAFT", "ACTIVE", "SUPERSEDED", "ARCHIVED"]).optional(),
    campusId: uuidSchema.optional(),
    academicSessionId: uuidSchema.optional(),
    termId: uuidSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const feeStructureIdSchema = z
  .object({
    id: uuidSchema,
  })
  .strict();

export type CreateFeeStructureSchemaInput = z.infer<typeof createFeeStructureSchema>;
export type UpdateFeeStructureSchemaInput = z.infer<typeof updateFeeStructureSchema>;
export type ListFeeStructuresQuerySchemaInput = z.infer<typeof listFeeStructuresQuerySchema>;
export type FeeStructureTargetSchemaInput = z.infer<typeof feeStructureTargetSchema>;
export type FeeStructureLineSchemaInput = z.infer<typeof feeStructureLineSchema>;
