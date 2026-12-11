import { z } from "zod";

const idSchema = z.string().trim().min(1, "ID is required.").max(128);

const academicPeriodShape = {
  campusId: idSchema.optional(),
  // Omitted values resolve to the current academic context. Historical access
  // must send the exact session and term IDs.
  academicSessionId: idSchema.optional(),
  termId: idSchema.optional(),
  classSubjectId: idSchema,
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

export const resultEntrySheetQuerySchema = z
  .object(academicPeriodShape)
  .strict()
  .superRefine(validateAcademicPeriod);

const componentScoreInputSchema = z
  .object({
    gradingComponentId: idSchema,
    // null clears a previously saved manual value; omitted components are untouched.
    score: z.number().finite().min(0).max(10000).nullable(),
  })
  .strict();

const studentEntryRowSchema = z
  .object({
    studentId: idSchema,
    components: z.array(componentScoreInputSchema).min(1).max(3),
  })
  .strict()
  .superRefine((row, ctx) => {
    const ids = row.components.map((item) => item.gradingComponentId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A grading component can only appear once per student row.",
        path: ["components"],
      });
    }
  });

export const saveResultEntrySheetSchema = z
  .object({
    ...academicPeriodShape,
    rows: z.array(studentEntryRowSchema).min(1).max(500),
  })
  .strict()
  .superRefine((payload, ctx) => {
    validateAcademicPeriod(payload, ctx);
    const studentIds = payload.rows.map((row) => row.studentId);
    if (new Set(studentIds).size !== studentIds.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A student can only appear once in a submission.",
        path: ["rows"],
      });
    }
  });

export type ResultEntrySheetQueryInput = z.infer<typeof resultEntrySheetQuerySchema>;
export type SaveResultEntrySheetInput = z.infer<typeof saveResultEntrySheetSchema>;
