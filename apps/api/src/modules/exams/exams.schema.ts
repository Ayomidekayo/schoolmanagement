// import { z } from "zod";

// const id = z.string().uuid();

// const examType = z.enum([
//   "CONTINUOUS_ASSESSMENT",
//   "MIDTERM",
//   "FINAL",
//   "MOCK",
//   "ENTRANCE",
//   "CBT",
//   "OTHER",
// ]);

// const examStatus = z.enum([
//   "DRAFT",
//   "SCHEDULED",
//   "OPEN",
//   "CLOSED",
//   "PUBLISHED",
//   "CANCELLED",
// ]);

// const dateTime = z.string().datetime({ offset: true }).nullable().optional();

// function validateDateRange(
//   startDate: string | null | undefined,
//   endDate: string | null | undefined,
//   ctx: z.RefinementCtx,
//   endField: string,
//   message: string,
// ) {
//   if (
//     startDate &&
//     endDate &&
//     new Date(endDate).getTime() <= new Date(startDate).getTime()
//   ) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       path: [endField],
//       message,
//     });
//   }
// }

// export const examIdParamSchema = z.object({
//   examId: id,
// }).strict();

// export const examSubjectParamsSchema = z.object({
//   examId: id,
//   examSubjectId: id,
// }).strict();

// export const listExamsQuerySchema = z
//   .object({
//     search: z.string().trim().max(100).optional(),
//     academicSessionId: id.optional(),
//     termId: id.optional(),
//     classId: id.optional(),
//     sectionId: id.optional(),
//     status: examStatus.optional(),
//     page: z.coerce.number().int().min(1).default(1),
//     limit: z.coerce.number().int().min(1).max(100).default(20),
//   })
//   .strict()
//   .superRefine((value, ctx) => {
//     if (value.sectionId && !value.classId) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         path: ["classId"],
//         message: "Class ID is required when filtering by section.",
//       });
//     }
//   });

// export const examOptionsQuerySchema = z.object({
//   classId: id.optional(),
// }).strict();

// /**
//  * Creates the parent examination.
//  *
//  * durationMinutes is the default duration inherited by new subject papers.
//  * startDate and endDate define the overall examination period.
//  */
// export const createExamSchema = z
//   .object({
//     academicSessionId: id,
//     termId: id.nullable().optional(),
//     classId: id,
//     sectionId: id.nullable().optional(),
//     name: z.string().trim().min(2).max(120),
//     type: examType,
//     description: z.string().trim().max(2000).nullable().optional(),
//     startDate: dateTime,
//     endDate: dateTime,
//     durationMinutes: z.number().int().min(1).max(600).nullable().optional(),
//   })
//   .strict()
//   .superRefine((value, ctx) => {
//     validateDateRange(
//       value.startDate,
//       value.endDate,
//       ctx,
//       "endDate",
//       "End date/time must be after start date/time.",
//     );
//   });

// /**
//  * Updates the parent examination.
//  */
// export const updateExamSchema = z
//   .object({
//     termId: id.nullable().optional(),
//     sectionId: id.nullable().optional(),
//     name: z.string().trim().min(2).max(120).optional(),
//     type: examType.optional(),
//     description: z.string().trim().max(2000).nullable().optional(),
//     startDate: dateTime,
//     endDate: dateTime,
//     durationMinutes: z.number().int().min(1).max(600).nullable().optional(),
//   })
//   .strict()
//   .refine(
//     (value) => Object.keys(value).length > 0,
//     {
//       message: "Provide at least one field to update.",
//     },
//   )
//   .superRefine((value, ctx) => {
//     validateDateRange(
//       value.startDate,
//       value.endDate,
//       ctx,
//       "endDate",
//       "End date/time must be after start date/time.",
//     );
//   });

// /**
//  * Assigns a subject to a parent examination.
//  */
// export const assignExamSubjectSchema = z
//   .object({
//     classSubjectId: id,
//     totalMarks: z.number().positive().max(10000),
//     passMark: z.number().min(0).max(10000),
//   })
//   .strict()
//   .superRefine((value, ctx) => {
//     if (value.passMark > value.totalMarks) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         path: ["passMark"],
//         message: "Pass mark cannot exceed total marks.",
//       });
//     }
//   });

// /**
//  * Updates an individual subject paper.
//  *
//  * The start and end dates are optional independently because PATCH
//  * requests may update one field at a time. The repository must validate
//  * the merged values against the existing database record.
//  */
// export const updateExamSubjectSchema = z
//   .object({
//     totalMarks: z.number().positive().max(10000).optional(),
//     passMark: z.number().min(0).max(10000).optional(),

//     shuffleQuestions: z.boolean().optional(),

//     durationMinutes: z
//       .number()
//       .int()
//       .min(1)
//       .max(600)
//       .nullable()
//       .optional(),

//     scheduledStartAt: dateTime,
//     scheduledEndAt: dateTime,
//   })
//   .strict()
//   .refine(
//     (value) => Object.keys(value).length > 0,
//     {
//       message: "Provide at least one field to update.",
//     },
//   )
//   .superRefine((value, ctx) => {
//     if (
//       value.totalMarks !== undefined &&
//       value.passMark !== undefined &&
//       value.passMark > value.totalMarks
//     ) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         path: ["passMark"],
//         message: "Pass mark cannot exceed total marks.",
//       });
//     }

//     validateDateRange(
//       value.scheduledStartAt,
//       value.scheduledEndAt,
//       ctx,
//       "scheduledEndAt",
//       "The subject paper end time must be after its start time.",
//     );
//   });

import { z } from "zod";

const id = z.string().uuid();
const examType = z.enum([
  "CONTINUOUS_ASSESSMENT",
  "MIDTERM",
  "FINAL",
  "MOCK",
  "ENTRANCE",
  "CBT",
  "OTHER",
]);
const examStatus = z.enum(["DRAFT", "SCHEDULED", "OPEN", "CLOSED", "PUBLISHED", "CANCELLED"]);
const dateTime = z.string().datetime({ offset: true }).nullable().optional();

export const examIdParamSchema = z.object({ examId: id }).strict();
export const examSubjectParamsSchema = z.object({ examId: id, examSubjectId: id }).strict();

export const listExamsQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    academicSessionId: id.optional(),
    termId: id.optional(),
    classId: id.optional(),
    sectionId: id.optional(),
    status: examStatus.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.sectionId && !value.classId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["classId"],
        message: "Class ID is required when filtering by section.",
      });
    }
  });

export const examOptionsQuerySchema = z.object({ classId: id.optional() }).strict();

export const createExamSchema = z.object({
  academicSessionId: id,
  termId: id.nullable().optional(),
  classId: id,
  name: z.string().trim().min(2).max(120),
  type: examType,
  description: z.string().trim().max(2000).nullable().optional(),
  startDate: dateTime,
  endDate: dateTime,
  durationMinutes: z.number().int().min(1).max(600).nullable().optional(),
}).strict().superRefine((value, ctx) => {
  if (value.startDate && value.endDate && new Date(value.endDate) < new Date(value.startDate)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["endDate"], message: "End date/time must be after start date/time." });
  }
});

export const updateExamSchema = z.object({
  termId: id.nullable().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  type: examType.optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  startDate: dateTime,
  endDate: dateTime,
  durationMinutes: z.number().int().min(1).max(600).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, { message: "Provide at least one field to update." });

export const assignExamSubjectSchema = z.object({
  classSubjectId: id,
  /** Omit for a shared paper; supply one or more IDs for separate section papers. */
  sectionIds: z.array(id).min(1).max(100).optional(),
  totalMarks: z.number().positive().max(10000),
  passMark: z.number().min(0).max(10000),
  shuffleQuestions: z.boolean().optional().default(false),
}).strict().superRefine((value, ctx) => {
  if (value.passMark > value.totalMarks) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passMark"], message: "Pass mark cannot exceed total marks." });
  }
});

export const updateExamSubjectSchema = z.object({
  totalMarks: z.number().positive().max(10000).optional(),
  passMark: z.number().min(0).max(10000).optional(),
  durationMinutes: z.number().int().min(1).max(600).nullable().optional(),
  scheduledStartAt: dateTime,
  scheduledEndAt: dateTime,
  shuffleQuestions: z.boolean().optional(),
}).strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update.",
  })
  .superRefine((value, ctx) => {
    if (
      value.totalMarks !== undefined &&
      value.passMark !== undefined &&
      value.passMark > value.totalMarks
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["passMark"],
        message: "Pass mark cannot exceed total marks.",
      });
    }

    if (
      value.scheduledStartAt &&
      value.scheduledEndAt &&
      new Date(value.scheduledEndAt) <= new Date(value.scheduledStartAt)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledEndAt"],
        message: "The subject paper end time must be after its start time.",
      });
    }
  });
