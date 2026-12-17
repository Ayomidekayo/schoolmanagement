import { z } from "zod";

const idSchema = z.string().trim().uuid("Invalid identifier.");

const hasAtMostTwoDecimals = (value: number) =>
  Number.isFinite(value) && Math.abs(value * 100 - Math.round(value * 100)) < 1e-7;

export const gradingComponentSchema = z.object({
  name: z.string().trim().min(1, "Component name is required.").max(60),
  type: z.enum(["ASSESSMENT", "EXAM"]),
  maximumMarks: z
    .number()
    .positive("Maximum marks must be greater than zero.")
    .max(10000)
    .refine(hasAtMostTwoDecimals, "Maximum marks can have at most two decimal places."),
  weight: z
    .number()
    .positive("Weight must be greater than zero.")
    .max(100)
    .refine(hasAtMostTwoDecimals, "Weight can have at most two decimal places."),
  sequence: z.number().int().min(1).max(3),
}).strict();

export const gradeBandSchema = z.object({
  minimumScore: z
    .number()
    .min(0)
    .max(100)
    .refine(hasAtMostTwoDecimals, "Minimum score can have at most two decimal places."),
  maximumScore: z
    .number()
    .min(0)
    .max(100)
    .refine(hasAtMostTwoDecimals, "Maximum score can have at most two decimal places."),
  grade: z.string().trim().min(1, "Grade label is required.").max(10),
  remark: z.string().trim().min(1, "Grade remark is required.").max(100),
  // Required so no grade band reaches calculation with an undefined policy.
  isPassing: z.boolean(),
  sequence: z.number().int().min(1).max(30),
}).strict().superRefine((band, ctx) => {
  if (band.minimumScore > band.maximumScore) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["maximumScore"],
      message: "Maximum score must be greater than or equal to minimum score.",
    });
  }
});

const configurationDefinition = {
  name: z.string().trim().min(2).max(100),
  entryMode: z.enum(["AUTOMATIC", "MANUAL", "HYBRID"]),
  components: z.array(gradingComponentSchema).length(3),
  gradeBands: z.array(gradeBandSchema).min(2).max(30),
};

export const createGradingConfigurationSchema = z.object({
  ...configurationDefinition,
  campusId: idSchema.optional(),
  academicSessionId: idSchema,
  termId: idSchema.nullable().optional(),
}).strict().superRefine((input, ctx) => {
  const sequences = input.components.map((component) => component.sequence);
  if (new Set(sequences).size !== 3 || ![1, 2, 3].every((value) => sequences.includes(value))) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["components"],
      message: "Component sequence must contain exactly 1, 2 and 3.",
    });
  }
});

export const updateGradingConfigurationSchema = z.object({
  name: configurationDefinition.name.optional(),
  entryMode: configurationDefinition.entryMode.optional(),
  components: configurationDefinition.components.optional(),
  gradeBands: configurationDefinition.gradeBands.optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
  message: "Provide at least one field to update.",
});

const gradeBandPassFailRepairItemSchema = z.object({
  gradeBandId: idSchema,
  isPassing: z.boolean(),
}).strict();

/**
 * Repairs only missing pass/fail metadata on an existing ACTIVE configuration.
 * The caller must identify the target term because a session-wide configuration
 * can be applicable to multiple terms.
 */
export const repairActiveGradingConfigurationPassFailSchema = z.object({
  classId: idSchema,
  termId: idSchema,
  gradeBands: z.array(gradeBandPassFailRepairItemSchema).min(2).max(30),
}).strict().superRefine((input, ctx) => {
  const ids = input.gradeBands.map((band) => band.gradeBandId);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["gradeBands"],
      message: "Each grade band must be included exactly once.",
    });
  }
  if (!input.gradeBands.some((band) => band.isPassing)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["gradeBands"],
      message: "At least one grade band must be marked as Passing.",
    });
  }
  if (!input.gradeBands.some((band) => !band.isPassing)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["gradeBands"],
      message: "At least one grade band must be marked as Failing.",
    });
  }
});

export const gradingConfigurationIdParamsSchema = z.object({
  configurationId: idSchema,
});

export const listGradingConfigurationsQuerySchema = z.object({
  campusId: idSchema.optional(),
  academicSessionId: idSchema.optional(),
  termId: idSchema.optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
}).superRefine((query, ctx) => {
  if (query.termId && !query.academicSessionId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["academicSessionId"],
      message: "Academic session ID is required when filtering by term.",
    });
  }
});

export const applicableGradingConfigurationQuerySchema = z.object({
  campusId: idSchema.optional(),
  academicSessionId: idSchema.optional(),
  termId: idSchema.optional(),
}).superRefine((query, ctx) => {
  if (query.termId && !query.academicSessionId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["academicSessionId"],
      message: "Academic session ID is required when selecting a term.",
    });
  }
});
