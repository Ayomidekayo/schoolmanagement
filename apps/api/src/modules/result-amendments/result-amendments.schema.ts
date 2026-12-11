import { z } from "zod";

const idSchema = z.string().trim().uuid("Invalid identifier.");
const noteSchema = z.string().trim().max(2_000).optional();

/**
 * Published results are corrected by amending a MANUAL component score.
 * AUTOMATIC scores must be corrected in their source Assessment/Exam workflow
 * and then synchronized again; this avoids an amendment being overwritten.
 */
export const requestSubjectResultAmendmentSchema = z
  .object({
    academicSessionId: idSchema,
    termId: idSchema,
    gradingComponentId: idSchema,
    newScore: z.number().finite().min(0).max(10_000).multipleOf(0.01),
    reason: z.string().trim().min(10).max(2_000),
  })
  .strict();

export const reviewResultAmendmentSchema = z
  .object({ note: noteSchema })
  .strict();

export const rejectResultAmendmentSchema = z
  .object({ reason: z.string().trim().min(5).max(2_000) })
  .strict();

export const listResultAmendmentsSchema = z
  .object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
    studentId: idSchema.optional(),
    subjectResultId: idSchema.optional(),
    academicSessionId: idSchema.optional(),
    termId: idSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.termId && !value.academicSessionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["academicSessionId"],
        message: "Academic session ID is required when a term is selected.",
      });
    }
  });

export const resultAmendmentIdSchema = z.object({
  amendmentId: idSchema,
});

export const subjectResultIdSchema = z.object({
  subjectResultId: idSchema,
});

export type RequestSubjectResultAmendmentInput = z.infer<
  typeof requestSubjectResultAmendmentSchema
>;
export type ReviewResultAmendmentInput = z.infer<
  typeof reviewResultAmendmentSchema
>;
export type RejectResultAmendmentInput = z.infer<
  typeof rejectResultAmendmentSchema
>;
export type ListResultAmendmentsQuery = z.infer<
  typeof listResultAmendmentsSchema
>;
