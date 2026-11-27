import { z } from "zod";

const id = z.string().uuid();
const questionType = z.enum(["MULTIPLE_CHOICE", "TRUE_FALSE", "SHORT_ANSWER", "ESSAY"]);
const optionValue = z.enum(["A", "B", "C", "D", "E"]);
const optionSchema = z.object({
  option: optionValue,
  text: z.string().trim().min(1, "Enter text for every supplied option.").max(1000),
}).strict();

function validateQuestion(
  value: {
    questionType: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY";
    options?: Array<{ option: "A" | "B" | "C" | "D" | "E"; text: string }>;
    correctOption?: "A" | "B" | "C" | "D" | "E" | null;
  },
  ctx: z.RefinementCtx,
) {
  const options = value.options ?? [];
  const unique = new Set(options.map((item) => item.option));
  if (unique.size !== options.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["options"], message: "Option labels must be unique." });
  }

  if (value.questionType === "MULTIPLE_CHOICE") {
    if (options.length < 2 || options.length > 5) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["options"], message: "Multiple-choice questions need between 2 and 5 options." });
    }
    if (!value.correctOption || !options.some((item) => item.option === value.correctOption)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["correctOption"], message: "Select a correct answer from the supplied options." });
    }
  } else if (value.questionType === "TRUE_FALSE") {
    const validTrueFalse = options.length === 2
      && options.some((item) => item.option === "A" && item.text.toLowerCase() === "true")
      && options.some((item) => item.option === "B" && item.text.toLowerCase() === "false");
    if (!validTrueFalse) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["options"], message: "True/False questions must use A: True and B: False." });
    }
    if (value.correctOption !== "A" && value.correctOption !== "B") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["correctOption"], message: "Select True or False as the correct answer." });
    }
  } else if (options.length > 0 || value.correctOption) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["options"], message: "Short-answer and essay questions are marked manually and do not use objective options." });
  }
}

export const examQuestionParamsSchema = z.object({
  examId: id,
  examSubjectId: id,
}).strict();

export const examQuestionItemParamsSchema = z.object({
  examId: id,
  examSubjectId: id,
  questionId: id,
}).strict();

export const createExamQuestionSchema = z.object({
  questionType,
  questionText: z.string().trim().min(3, "Enter the question. ").max(15000),
  marks: z.number().positive().max(10000),
  explanation: z.string().trim().max(5000).nullable().optional(),
  correctOption: optionValue.nullable().optional(),
  options: z.array(optionSchema).max(5).optional().default([]),
  imageKey: z.string().min(1).max(1000).nullable().optional(),
  imageFormat: z.enum(["jpg", "jpeg", "png", "webp", "gif"]).nullable().optional(),
  imageAltText: z.string().trim().max(200).nullable().optional(),
}).strict().superRefine(validateQuestion);

// Updates intentionally accept the complete editor state. This keeps the
// effective question type, options and correct answer validated together.
export const updateExamQuestionSchema = createExamQuestionSchema;

export const questionImageUploadSchema = z.object({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
  sizeBytes: z.number().int().positive().max(5 * 1024 * 1024),
}).strict();
