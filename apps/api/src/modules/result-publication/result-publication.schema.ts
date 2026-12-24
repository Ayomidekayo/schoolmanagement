import { z } from "zod";

const idSchema = z.string().trim().uuid("Invalid identifier.");
const noteSchema = z.string().trim().max(2_000).optional();

const academicPeriodShape = {
  campusId: idSchema.optional(),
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

export const submitSubjectResultsSchema = z
  .object({
    ...academicPeriodShape,
    classSubjectId: idSchema,
    note: noteSchema,
  })
  .strict()
  .superRefine(validateAcademicPeriod);

export const reportCardVisibilitySchema = z.object({
  showSubjectPosition: z.boolean(),
  showClassPosition: z.boolean(),
  showSectionPosition: z.boolean(),
  showSubjectPassFail: z.boolean(),
  showPassedSubjectCount: z.boolean(),
  showFailedSubjectCount: z.boolean(),
  showOverallPassFail: z.boolean(),
}).strict();

export const submitTermResultsSchema = z
  .object({
    ...academicPeriodShape,
    classId: idSchema,
    note: noteSchema,
    reportCardVisibility: reportCardVisibilitySchema.optional(),
  })
  .strict()
  .superRefine(validateAcademicPeriod);

export const updatePublicationSettingsSchema = z.object({
  approvalRequired: z.boolean(),
}).strict();

export const reviewPublicationBatchSchema = z
  .object({ note: noteSchema })
  .strict();

export const rejectPublicationBatchSchema = z
  .object({
    reason: z.string().trim().min(5).max(2_000),
  })
  .strict();

export const publishPublicationBatchSchema = z
  .object({ note: noteSchema })
  .strict();

export const listPublicationBatchesSchema = z
  .object({
    campusId: idSchema.optional(),
    academicSessionId: idSchema.optional(),
    termId: idSchema.optional(),
    scope: z.enum(["SUBJECT", "TERM"]).optional(),
    status: z.enum(["SUBMITTED", "APPROVED", "REJECTED", "PUBLISHED"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .superRefine(validateAcademicPeriod);

export const publicationBatchIdSchema = z.object({
  batchId: idSchema,
});

export type SubmitSubjectResultsInput = z.infer<typeof submitSubjectResultsSchema>;
export type SubmitTermResultsInput = z.infer<typeof submitTermResultsSchema>;
export type ReviewPublicationBatchInput = z.infer<typeof reviewPublicationBatchSchema>;
export type RejectPublicationBatchInput = z.infer<typeof rejectPublicationBatchSchema>;
export type PublishPublicationBatchInput = z.infer<typeof publishPublicationBatchSchema>;
export type ListPublicationBatchesQuery = z.infer<typeof listPublicationBatchesSchema>;
export type ReportCardVisibilityInput = z.infer<typeof reportCardVisibilitySchema>;
export type UpdatePublicationSettingsInput = z.infer<typeof updatePublicationSettingsSchema>;
