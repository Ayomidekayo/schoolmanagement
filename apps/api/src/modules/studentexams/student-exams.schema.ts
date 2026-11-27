import { z } from "zod";

const idSchema = z.string().uuid("Invalid identifier.");

export const startStudentAttemptParamsSchema = z.object({
  examId: idSchema,
  examSubjectId: idSchema,
});

export const studentAttemptParamsSchema = z.object({
  attemptId: idSchema,
});

export const saveStudentAnswerParamsSchema = z.object({
  attemptId: idSchema,
  questionId: idSchema,
});

export const saveStudentAnswerSchema = z.object({
  selectedOption: z.enum(["A", "B", "C", "D", "E"]).nullable().optional(),
  answerText: z.string().max(20000, "Your answer is too long.").nullable().optional(),
  expectedVersion: z.number().int().min(0).max(2_147_483_646),
}).strict();
