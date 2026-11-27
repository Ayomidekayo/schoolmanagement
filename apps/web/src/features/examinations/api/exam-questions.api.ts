import { api } from "../../../lib/api";
import type {
  ExamQuestion,
  ExamQuestionInput,
  ExamQuestionsApiResponse,
  ExamQuestionsResult,
  QuestionImageUploadResult,
} from "../types/exam-questions.types";

function questionsPath(examId: string, examSubjectId: string) {
  return `/exams/${encodeURIComponent(examId)}/subjects/${encodeURIComponent(examSubjectId)}/questions`;
}

export function getExamQuestions(examId: string, examSubjectId: string) {
  return api<ExamQuestionsApiResponse<ExamQuestionsResult>>(questionsPath(examId, examSubjectId));
}

export function createExamQuestion(examId: string, examSubjectId: string, input: ExamQuestionInput) {
  return api<ExamQuestionsApiResponse<ExamQuestion>>(questionsPath(examId, examSubjectId), {
    method: "POST",
    body: input,
  });
}

export function updateExamQuestion(examId: string, examSubjectId: string, questionId: string, input: ExamQuestionInput) {
  return api<ExamQuestionsApiResponse<ExamQuestion>>(`${questionsPath(examId, examSubjectId)}/${encodeURIComponent(questionId)}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteExamQuestion(examId: string, examSubjectId: string, questionId: string) {
  return api<ExamQuestionsApiResponse<{ id: string; isDeleted: boolean }>>(`${questionsPath(examId, examSubjectId)}/${encodeURIComponent(questionId)}`, {
    method: "DELETE",
  });
}

interface CloudinaryUploadResponse {
  public_id?: string;
  format?: string;
  bytes?: number;
  resource_type?: string;
  type?: string;
  error?: { message?: string };
}

export async function uploadExamQuestionImage(examId: string, examSubjectId: string, file: File) {
  const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  const maxBytes = 5 * 1024 * 1024;

  if (!allowedMimeTypes.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, WebP or GIF image.");
  }
  if (file.size < 1 || file.size > maxBytes) {
    throw new Error("Question images must be 5 MB or smaller.");
  }

  const response = await api<ExamQuestionsApiResponse<QuestionImageUploadResult>>(
    `${questionsPath(examId, examSubjectId)}/image-upload-url`,
    {
      method: "POST",
      body: { contentType: file.type, sizeBytes: file.size },
    },
  );

  const upload = response.data;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", upload.apiKey);
  formData.append("timestamp", String(upload.timestamp));
  formData.append("signature", upload.signature);
  formData.append("public_id", upload.imageKey);
  formData.append("asset_folder", upload.assetFolder);
  formData.append("type", upload.deliveryType);
  formData.append("overwrite", "false");
  formData.append("allowed_formats", upload.allowedFormats);

  // Signed direct browser upload: the Cloudinary API secret never reaches the browser.
  const cloudinaryResponse = await fetch(upload.uploadUrl, {
    method: "POST",
    body: formData,
  });

  const result = await cloudinaryResponse.json().catch(() => null) as CloudinaryUploadResponse | null;

  if (!cloudinaryResponse.ok) {
    throw new Error(result?.error?.message || "Cloudinary could not upload this image. Please try again.");
  }

  if (
    !result?.public_id ||
    result.public_id !== upload.imageKey ||
    result.resource_type !== "image" ||
    result.type !== "authenticated" ||
    result.format !== upload.imageFormat ||
    typeof result.bytes !== "number" ||
    result.bytes > upload.maxBytes
  ) {
    throw new Error("Cloudinary returned an unexpected image asset. Please retry the upload.");
  }

  return {
    imageKey: result.public_id,
    imageFormat: upload.imageFormat,
    imageUrl: upload.previewUrl,
  };
}
