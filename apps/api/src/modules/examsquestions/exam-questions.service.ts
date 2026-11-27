import * as repository from "./exam-questions.repository.js";
import {
  createQuestionImageReadUrl,
  createQuestionImageUploadUrl,
  deleteQuestionImageAsset,
  verifyQuestionImageAsset,
} from "./question-image.storage.js";
import type {
  CreateExamQuestionInput,
  CreateQuestionImageUploadInput,
  UpdateExamQuestionInput,
} from "./exam-questions.types.js";

async function presentQuestion<T extends {
  marks: unknown;
  imageKey: string | null;
  imageFormat: string | null;
}>(question: T) {
  return {
    ...question,
    marks: Number(question.marks),
    imageUrl: question.imageKey && question.imageFormat
      ? createQuestionImageReadUrl(question.imageKey, question.imageFormat)
      : null,
  };
}

async function prepareImageInput<T extends CreateExamQuestionInput | UpdateExamQuestionInput>(
  schoolId: string,
  examId: string,
  examSubjectId: string,
  input: T,
): Promise<T> {
  if (!input.imageKey) {
    return { ...input, imageKey: null, imageFormat: null } as T;
  }

  // Never trust an image format sent by the browser. Read the actual asset
  // metadata from Cloudinary and persist the verified format.
  const asset = await verifyQuestionImageAsset(
    input.imageKey,
    schoolId,
    examId,
    examSubjectId,
  );

  return { ...input, imageFormat: asset.format } as T;
}

async function removeOldImageSafely(publicId: string | null | undefined) {
  if (!publicId) return;
  try {
    await deleteQuestionImageAsset(publicId);
  } catch (error) {
    // The database update has already succeeded. Do not report a failed save
    // because Cloudinary cleanup was temporarily unavailable; log for cleanup.
    console.error("Unable to remove replaced examination image from Cloudinary", {
      publicId,
      error,
    });
  }
}

export async function listExamQuestions(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
) {
  const result = await repository.listExamQuestions(schoolId, userId, examId, examSubjectId);
  const items = await Promise.all(result.items.map(presentQuestion));
  return { ...result, items };
}

export async function createExamQuestion(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  input: CreateExamQuestionInput,
) {
  await repository.assertQuestionManagementAccess(schoolId, userId, examId, examSubjectId);
  const safeInput = await prepareImageInput(schoolId, examId, examSubjectId, input);
  const question = await repository.createExamQuestion(
    schoolId,
    userId,
    examId,
    examSubjectId,
    safeInput,
  );
  return presentQuestion(question);
}

export async function updateExamQuestion(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  questionId: string,
  input: UpdateExamQuestionInput,
) {
  await repository.assertQuestionManagementAccess(schoolId, userId, examId, examSubjectId);
  const safeInput = await prepareImageInput(schoolId, examId, examSubjectId, input);
  const result = await repository.updateExamQuestion(
    schoolId,
    userId,
    examId,
    examSubjectId,
    questionId,
    safeInput,
  );

  if (result.previousImageKey && result.previousImageKey !== result.question.imageKey) {
    await removeOldImageSafely(result.previousImageKey);
  }

  return presentQuestion(result.question);
}

export async function deleteExamQuestion(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  questionId: string,
) {
  const result = await repository.deleteExamQuestion(
    schoolId,
    userId,
    examId,
    examSubjectId,
    questionId,
  );

  await removeOldImageSafely(result.imageKey);
  return { id: result.id, isDeleted: result.isDeleted };
}

export async function createImageUpload(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  input: CreateQuestionImageUploadInput,
) {
  await repository.assertQuestionManagementAccess(schoolId, userId, examId, examSubjectId);
  return createQuestionImageUploadUrl(
    schoolId,
    examId,
    examSubjectId,
    input.contentType,
    input.sizeBytes,
  );
}
