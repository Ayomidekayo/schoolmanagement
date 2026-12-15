export type ExamQuestionTypeValue =
  | "MULTIPLE_CHOICE"
  | "TRUE_FALSE"
  | "SHORT_ANSWER"
  | "ESSAY";

export type ExamQuestionOptionValue = "A" | "B" | "C" | "D" | "E";
export type QuestionImageFormat = "jpg" | "jpeg" | "png" | "webp" | "gif";

export interface ExamQuestionOption {
  id: string;
  option: ExamQuestionOptionValue;
  text: string;
}

export interface ExamQuestion {
  id: string;
  examSubjectId: string;
  questionType: ExamQuestionTypeValue;
  questionText: string;
  marks: number | string;
  order: number;
  correctOption: ExamQuestionOptionValue | null;
  explanation: string | null;
  imageKey: string | null;
  imageFormat: QuestionImageFormat | null;
  imageAltText: string | null;
  imageUrl: string | null;
  options: ExamQuestionOption[];
  createdAt: string;
  updatedAt: string;
}

export interface ExamQuestionsResult {
  items: ExamQuestion[];
  summary: {
    questionCount: number;
    allocatedMarks: number;
    totalMarks: number;
    remainingMarks: number;
  };
}

export interface ExamQuestionOptionInput {
  option: ExamQuestionOptionValue;
  text: string;
}

export interface ExamQuestionInput {
  questionType: ExamQuestionTypeValue;
  questionText: string;
  marks: number;
  explanation?: string | null;
  correctOption?: ExamQuestionOptionValue | null;
  options: ExamQuestionOptionInput[];
  /** Cloudinary public_id, persisted in the existing imageKey column. */
  imageKey?: string | null;
  imageFormat?: QuestionImageFormat | null;
  imageAltText?: string | null;
}

export interface ExamQuestionsApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface QuestionImageUploadResult {
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  signature: string;
  timestamp: number;
  imageKey: string;
  imageFormat: QuestionImageFormat;
  assetFolder: string;
  deliveryType: "authenticated";
  allowedFormats: string;
  previewUrl: string;
  maxBytes: number;
}
