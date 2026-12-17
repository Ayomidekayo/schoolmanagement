import { z } from "zod";

const idSchema = z.string().trim().uuid("Invalid identifier.");

const academicPeriodShape = {
  campusId: idSchema.optional(),
  // Omitted IDs resolve to the current session and current term.
  // Historical calculations are read-only; these IDs are accepted only to
  // identify the exact period and then rejected by the writable-context rule.
  academicSessionId: idSchema.optional(),
  termId: idSchema.optional(),
};

function validateAcademicPeriod(
  value: { academicSessionId?: string; termId?: string },
  ctx: z.RefinementCtx,
) {
  if (value.termId && !value.academicSessionId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["academicSessionId"],
      message: "Academic session ID is required when a term is selected.",
    });
  }
}

export const calculateSubjectResultsSchema = z
  .object({
    ...academicPeriodShape,
    classSubjectId: idSchema,
  })
  .strict()
  .superRefine(validateAcademicPeriod);

export const calculateTermResultsSchema = z
  .object({
    ...academicPeriodShape,
    classId: idSchema,
  })
  .strict()
  .superRefine(validateAcademicPeriod);

/**
 * Shared class/session/term scope for grading-configuration migration preview
 * and execution. Both endpoints use the same validated academic period.
 */
export const classGradingConfigurationMigrationSchema = z
  .object({
    ...academicPeriodShape,
    classId: idSchema,
  })
  .strict()
  .superRefine(validateAcademicPeriod);

export type CalculateSubjectResultsInput = z.infer<
  typeof calculateSubjectResultsSchema
>;

export type CalculateTermResultsInput = z.infer<
  typeof calculateTermResultsSchema
>;

export type ClassGradingConfigurationMigrationInput = z.infer<
  typeof classGradingConfigurationMigrationSchema
>;
