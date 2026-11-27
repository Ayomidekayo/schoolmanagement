import * as repository from "./student-exams.repository.js";
import { StudentExamError } from "./student-exams.repository.js";
import { createQuestionImageReadUrl } from "../examsquestions/question-image.storage.js";
import { applySavedQuestionOrder } from "../exam-attempts/question-order.js";
import { getAttemptDeadline, getRemainingSeconds } from "./student-exams.utils.js";
import type {
  StudentAnswerDto,
  StudentAnswerInput,
  StudentAttemptDto,
} from "./student-exams.types.js";

export async function listAvailableStudentExams(schoolId: string, userId: string) {
  return repository.listAvailableStudentExams(schoolId, userId);
}

async function presentAttempt(
  schoolId: string,
  userId: string,
  attemptId: string,
): Promise<StudentAttemptDto> {
  let raw = await repository.getStudentAttempt(schoolId, userId, attemptId);

  // Use the immutable deadline saved when the attempt was created. The utility
  // falls back to the legacy calculation for attempts without expiresAt.
  let deadlineAt = getAttemptDeadline({
    startedAt: raw.startedAt,
    expiresAt: raw.expiresAt,
    exam: raw.examSubject.exam,
  });

  const isPastDeadline = deadlineAt !== null && new Date() >= deadlineAt;

  // Withdrawal or a later exam-status change must not terminate an attempt
  // that the student has already started. Only the attempt deadline does that.
  if (raw.status === "IN_PROGRESS" && isPastDeadline) {
    await repository.submitStudentAttempt(schoolId, userId, attemptId, true);
    raw = await repository.getStudentAttempt(schoolId, userId, attemptId);

    // Re-read the persisted deadline and attempt state after finalization.
    deadlineAt = getAttemptDeadline({
      startedAt: raw.startedAt,
      expiresAt: raw.expiresAt,
      exam: raw.examSubject.exam,
    });
  }

  const now = new Date();
  const remainingSeconds = raw.status === "IN_PROGRESS"
    ? getRemainingSeconds(deadlineAt, now)
    : 0;
  const isSubmitted = raw.status !== "IN_PROGRESS";

  const hasPendingManualReview = raw.answers.some(
    (answer) => answer.marksAwarded === null && Boolean(answer.answerText?.trim()),
  );

  // The saved question sequence belongs to this attempt and must be reused on
  // every refresh/resume. Correct answers and explanations are never exposed.
  const orderedQuestions = isSubmitted
    ? []
    : applySavedQuestionOrder(raw.examSubject.questions, raw.questionOrderIds);

  const questions = await Promise.all(orderedQuestions.map(async (question) => ({
    id: question.id,
    order: question.order,
    questionType: question.questionType,
    questionText: question.questionText,
    marks: Number(question.marks),
    imageUrl: question.imageKey && question.imageFormat
      ? createQuestionImageReadUrl(question.imageKey, question.imageFormat)
      : null,
    imageAltText: question.imageAltText,
    options: question.options.map((option) => ({
      id: option.id,
      option: option.option,
      text: option.text,
    })),
  })));

  const answers: Record<string, StudentAnswerDto> = isSubmitted
    ? {}
    : Object.fromEntries(raw.answers.map((answer) => [answer.questionId, {
        questionId: answer.questionId,
        selectedOption: answer.selectedOption,
        answerText: answer.answerText,
        updatedAt: answer.updatedAt.toISOString(),
        version: answer.version,
      } satisfies StudentAnswerDto]));

  return {
    attempt: {
      id: raw.id,
      examId: raw.examId ?? raw.examSubject.exam.id,
      examSubjectId: raw.examSubjectId,
      examName: raw.examSubject.exam.name,
      subjectName: raw.examSubject.classSubject.subject.name,
      status: raw.status,
      startedAt: raw.startedAt.toISOString(),
      submittedAt: raw.submittedAt?.toISOString() ?? null,
      totalMarks: Number(raw.examSubject.totalMarks),
      questionCount: raw.examSubject.questions.length,
      deadlineAt: deadlineAt?.toISOString() ?? null,
      remainingSeconds,
      serverTime: now.toISOString(),
      isSubmitted,
      hasPendingManualReview,
    },
    questions,
    answers,
  };
}

export async function startStudentAttempt(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
) {
  let result: { id: string; resumed: boolean };

  try {
    result = await repository.startStudentAttempt(schoolId, userId, examId, examSubjectId);
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

    if (code !== "P2002") throw error;

    // The unique student/paper constraint may be hit when two start requests
    // arrive together. Resume only an existing in-progress attempt.
    const existing = await repository.findExistingStudentAttempt(
      schoolId,
      userId,
      examSubjectId,
    );

    if (!existing || existing.status !== "IN_PROGRESS") {
      throw new StudentExamError(
        "You have already submitted this examination and cannot start another attempt.",
        409,
      );
    }

    result = { id: existing.id, resumed: true };
  }

  return presentAttempt(schoolId, userId, result.id);
}

export async function getStudentAttempt(
  schoolId: string,
  userId: string,
  attemptId: string,
) {
  return presentAttempt(schoolId, userId, attemptId);
}

export async function saveStudentAnswer(
  schoolId: string,
  userId: string,
  attemptId: string,
  questionId: string,
  input: StudentAnswerInput,
) {
  const result = await repository.saveStudentAnswer(
    schoolId,
    userId,
    attemptId,
    questionId,
    input,
  );

  if (result.expired) {
    return presentAttempt(schoolId, userId, attemptId);
  }

  // Preserve version in the response. The frontend must use it as
  // expectedVersion on the next save for this question.
  return {
    answer: result.answer,
    savedAt: new Date().toISOString(),
  };
}

export async function submitStudentAttempt(
  schoolId: string,
  userId: string,
  attemptId: string,
) {
  await repository.submitStudentAttempt(schoolId, userId, attemptId, false);
  return presentAttempt(schoolId, userId, attemptId);
}
