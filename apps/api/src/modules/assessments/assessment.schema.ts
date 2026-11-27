import { z } from "zod";

export const createAssessmentSchema = z.object({
  academicSessionId: z.string().uuid(),
  termId: z.string().uuid().optional(),
  classSubjectId: z.string().uuid(),

  name: z.string().trim().min(2).max(150),

  type: z.enum([
    "TEST",
    "ASSIGNMENT",
    "QUIZ",
    "PROJECT",
    "CLASSWORK",
    "CONTINUOUS_ASSESSMENT",
    "OTHER",
  ]),

  totalMarks: z.number().positive().max(1000),
});

export const updateAssessmentSchema =
  createAssessmentSchema.partial();

export const submitAssessmentScoreSchema =
  z.object({
    studentId: z.string().uuid(),
    score: z.number().nonnegative().max(1000),
    feedback: z.string().trim().max(2000).optional(),
  });

export const updateAssessmentScoreSchema =
  z.object({
    score: z.number().nonnegative().max(1000),
    feedback: z.string().trim().max(2000).optional(),
  });