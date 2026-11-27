import type { QuestionImageFormat } from "./question-image.storage.js";

export type ExamQuestionTypeValue = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY";
export type ExamQuestionOptionValue = "A" | "B" | "C" | "D" | "E";

export interface ExamQuestionOptionInput {
  option: ExamQuestionOptionValue;
  text: string;
}

export interface CreateExamQuestionInput {
  questionType: ExamQuestionTypeValue;
  questionText: string;
  marks: number;
  explanation?: string | null;
  correctOption?: ExamQuestionOptionValue | null;
  options?: ExamQuestionOptionInput[];
  /** Cloudinary public_id; kept under the existing imageKey field name. */
  imageKey?: string | null;
  imageFormat?: QuestionImageFormat | null;
  imageAltText?: string | null;
}

export type UpdateExamQuestionInput = CreateExamQuestionInput;

export interface CreateQuestionImageUploadInput {
  contentType: string;
  sizeBytes: number;
}
