import { z } from "zod";

const idSchema = z.string().trim().uuid("Invalid identifier.");

export const reportCardStudentPathSchema = z.object({ studentId: idSchema });
export const reportCardClassPathSchema = z.object({ classId: idSchema });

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
      message: "Academic session ID is required when selecting a term.",
    });
  }
  if (value.academicSessionId && !value.termId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["termId"],
      message: "Select a term when requesting a specific academic session.",
    });
  }
}

export const reportCardQuerySchema = z
  .object(academicPeriodShape)
  .strict()
  .superRefine(validateAcademicPeriod);

export const classReportExportQuerySchema = z
  .object({
    ...academicPeriodShape,
    sectionId: idSchema.optional(),
    programId: idSchema.optional(),
  })
  .strict()
  .superRefine(validateAcademicPeriod);

const ratingMapSchema = z.record(
  z.string().trim().min(1).max(80),
  z.number().int().min(1).max(5),
);

export const updateReportCardDetailsSchema = z
  .object({
    teacherRemark: z.string().trim().max(1500).nullable().optional(),
    principalRemark: z.string().trim().max(1500).nullable().optional(),
    affectiveRatings: ratingMapSchema.nullable().optional(),
    psychomotorRatings: ratingMapSchema.nullable().optional(),
    nextTermBegins: z.string().datetime().nullable().optional(),
  })
  .strict()
  .refine((value) => Object.values(value).some((item) => item !== undefined), {
    message: "At least one report-card detail must be supplied.",
  });

export type ReportCardQueryInput = z.infer<typeof reportCardQuerySchema>;
export type ClassReportExportQueryInput = z.infer<typeof classReportExportQuerySchema>;
export type UpdateReportCardDetailsInput = z.infer<typeof updateReportCardDetailsSchema>;
