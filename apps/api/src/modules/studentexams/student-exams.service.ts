// import * as repository from "./student-exams.repository.js";
// import { StudentExamError } from "./student-exams.repository.js";
// import { createQuestionImageReadUrl } from "../examsquestions/question-image.storage.js";
// import { applySavedQuestionOrder } from "../exam-attempts/question-order.js";
// import { getAttemptDeadline, getRemainingSeconds } from "./student-exams.utils.js";
// import type {
//   StudentAnswerDto,
//   StudentAnswerInput,
//   StudentAttemptDto,
// } from "./student-exams.types.js";

// export async function listAvailableStudentExams(schoolId: string, userId: string) {
//   return repository.listAvailableStudentExams(schoolId, userId);
// }

// /**
//  * Builds the legacy-compatible deadline shape expected by student-exams.utils.
//  * A persisted expiresAt always wins; the effective subject settings are used
//  * only for attempts created before expiresAt was stored.
//  */
// function deadlineSource(raw: Awaited<ReturnType<typeof repository.getStudentAttempt>>) {
//   return {
//     startedAt: raw.startedAt,
//     expiresAt: raw.expiresAt,
//     exam: {
//       ...raw.examSubject.exam,
//       durationMinutes:
//         raw.examSubject.durationMinutes ?? raw.examSubject.exam.durationMinutes,
//       endDate:
//         raw.examSubject.scheduledEndAt ?? raw.examSubject.exam.endDate,
//     },
//   };
// }

// async function presentAttempt(
//   schoolId: string,
//   userId: string,
//   attemptId: string,
// ): Promise<StudentAttemptDto> {
//   let raw = await repository.getStudentAttempt(schoolId, userId, attemptId);

//   // Use the immutable deadline saved when the attempt was created.
//   // The effective subject settings are a fallback for legacy attempts.
//   let deadlineAt = getAttemptDeadline(deadlineSource(raw));

//   const isPastDeadline = deadlineAt !== null && new Date() >= deadlineAt;

//   // Withdrawal or a later exam-status change must not terminate an attempt
//   // that the student has already started. Only the persisted attempt deadline
//   // determines when the attempt ends.
//   if (raw.status === "IN_PROGRESS" && isPastDeadline) {
//     await repository.submitStudentAttempt(schoolId, userId, attemptId, true);
//     raw = await repository.getStudentAttempt(schoolId, userId, attemptId);
//     deadlineAt = getAttemptDeadline(deadlineSource(raw));
//   }

//   const now = new Date();
//   const remainingSeconds = raw.status === "IN_PROGRESS"
//     ? getRemainingSeconds(deadlineAt, now)
//     : 0;
//   const isSubmitted = raw.status !== "IN_PROGRESS";

//   const hasPendingManualReview = raw.answers.some(
//     (answer) => answer.marksAwarded === null && Boolean(answer.answerText?.trim()),
//   );

//   // Reuse the saved question order on every refresh/resume. Correct answers
//   // and explanations are never exposed to the student.
//   const orderedQuestions = isSubmitted
//     ? []
//     : applySavedQuestionOrder(raw.examSubject.questions, raw.questionOrderIds);

//   const questions = await Promise.all(orderedQuestions.map(async (question) => ({
//     id: question.id,
//     order: question.order,
//     questionType: question.questionType,
//     questionText: question.questionText,
//     marks: Number(question.marks),
//     imageUrl: question.imageKey && question.imageFormat
//       ? createQuestionImageReadUrl(question.imageKey, question.imageFormat)
//       : null,
//     imageAltText: question.imageAltText,
//     options: question.options.map((option) => ({
//       id: option.id,
//       option: option.option,
//       text: option.text,
//     })),
//   })));

//   const answers: Record<string, StudentAnswerDto> = isSubmitted
//     ? {}
//     : Object.fromEntries(raw.answers.map((answer) => [answer.questionId, {
//         questionId: answer.questionId,
//         selectedOption: answer.selectedOption,
//         answerText: answer.answerText,
//         updatedAt: answer.updatedAt.toISOString(),
//         version: answer.version,
//       } satisfies StudentAnswerDto]));

//   return {
//     attempt: {
//       id: raw.id,
//       examId: raw.examId ?? raw.examSubject.exam.id,
//       examSubjectId: raw.examSubjectId,
//       examName: raw.examSubject.exam.name,
//       subjectName: raw.examSubject.classSubject.subject.name,
//       status: raw.status,
//       startedAt: raw.startedAt.toISOString(),
//       submittedAt: raw.submittedAt?.toISOString() ?? null,
//       totalMarks: Number(raw.examSubject.totalMarks),
//       questionCount: raw.examSubject.questions.length,
//       deadlineAt: deadlineAt?.toISOString() ?? null,
//       remainingSeconds,
//       serverTime: now.toISOString(),
//       isSubmitted,
//       hasPendingManualReview,
//     },
//     questions,
//     answers,
//   };
// }

// export async function startStudentAttempt(
//   schoolId: string,
//   userId: string,
//   examId: string,
//   examSubjectId: string,
// ) {
//   let result: { id: string; resumed: boolean };

//   try {
//     result = await repository.startStudentAttempt(schoolId, userId, examId, examSubjectId);
//   } catch (error) {
//     const code = typeof error === "object" && error !== null && "code" in error
//       ? String((error as { code?: unknown }).code)
//       : "";

//     if (code !== "P2002") throw error;

//     // A simultaneous start request can hit the unique student/paper index.
//     // Resume only an existing in-progress attempt; never create a second one.
//     const existing = await repository.findExistingStudentAttempt(
//       schoolId,
//       userId,
//       examSubjectId,
//     );

//     if (!existing || existing.status !== "IN_PROGRESS") {
//       throw new StudentExamError(
//         "You have already submitted this examination and cannot start another attempt.",
//         409,
//       );
//     }

//     result = { id: existing.id, resumed: true };
//   }

//   return presentAttempt(schoolId, userId, result.id);
// }

// export async function getStudentAttempt(
//   schoolId: string,
//   userId: string,
//   attemptId: string,
// ) {
//   return presentAttempt(schoolId, userId, attemptId);
// }

// export async function saveStudentAnswer(
//   schoolId: string,
//   userId: string,
//   attemptId: string,
//   questionId: string,
//   input: StudentAnswerInput,
// ) {
//   const result = await repository.saveStudentAnswer(
//     schoolId,
//     userId,
//     attemptId,
//     questionId,
//     input,
//   );

//   if (result.expired) {
//     return presentAttempt(schoolId, userId, attemptId);
//   }

//   return {
//     answer: result.answer,
//     savedAt: new Date().toISOString(),
//   };
// }

// export async function submitStudentAttempt(
//   schoolId: string,
//   userId: string,
//   attemptId: string,
// ) {
//   await repository.submitStudentAttempt(schoolId, userId, attemptId, false);
//   return presentAttempt(schoolId, userId, attemptId);
// }
import * as repository from "./student-exams.repository.js";
import { StudentExamError } from "./student-exams.repository.js";

import { applySavedQuestionOrder } from "../exam-attempts/question-order.js";
import { getAttemptDeadline, getRemainingSeconds } from "./student-exams.utils.js";
import type {
  StudentAnswerDto,
  StudentAnswerInput,
  StudentAttemptDto,
} from "./student-exams.types.js";
import { createQuestionImageReadUrl } from "../examsquestions/question-image.storage.js";

export async function listAvailableStudentExams(schoolId: string, userId: string) {
  return repository.listAvailableStudentExams(schoolId, userId);
}

/**
 * Builds the legacy-compatible deadline shape expected by student-exams.utils.
 * A persisted expiresAt always wins; the effective subject settings are used
 * only for attempts created before expiresAt was stored.
 */
function deadlineSource(raw: Awaited<ReturnType<typeof repository.getStudentAttempt>>) {
  return {
    startedAt: raw.startedAt,
    expiresAt: raw.expiresAt,
    exam: {
      ...raw.examSubject.exam,
      durationMinutes:
        raw.examSubject.durationMinutes ?? raw.examSubject.exam.durationMinutes,
      endDate:
        raw.examSubject.scheduledEndAt ?? raw.examSubject.exam.endDate,
    },
  };
}

async function presentAttempt(
  schoolId: string,
  userId: string,
  attemptId: string,
): Promise<StudentAttemptDto> {
  let raw = await repository.getStudentAttempt(schoolId, userId, attemptId);

  // Use the immutable deadline saved when the attempt was created.
  // The effective subject settings are a fallback for legacy attempts.
  let deadlineAt = getAttemptDeadline(deadlineSource(raw));

  const isPastDeadline = deadlineAt !== null && new Date() >= deadlineAt;

  // Withdrawal or a later exam-status change must not terminate an attempt
  // that the student has already started. Only the persisted attempt deadline
  // determines when the attempt ends.
  if (raw.status === "IN_PROGRESS" && isPastDeadline) {
    await repository.submitStudentAttempt(schoolId, userId, attemptId, true);
    raw = await repository.getStudentAttempt(schoolId, userId, attemptId);
    deadlineAt = getAttemptDeadline(deadlineSource(raw));
  }

  const now = new Date();
  const remainingSeconds = raw.status === "IN_PROGRESS"
    ? getRemainingSeconds(deadlineAt, now)
    : 0;
  const isSubmitted = raw.status !== "IN_PROGRESS";

  const hasPendingManualReview = raw.answers.some(
    (answer) => answer.marksAwarded === null && Boolean(answer.answerText?.trim()),
  );

  // Reuse the saved question order on every refresh/resume. Correct answers
  // and explanations are never exposed to the student.
  const orderedQuestions = isSubmitted
    ? []
    : applySavedQuestionOrder(raw.examSubject.questions, raw.questionOrderIds);

  const questions = await Promise.all(orderedQuestions.map(async (question, index) => ({
    id: question.id,
    // This is the candidate-facing position in this saved attempt, not the
    // teacher's original authoring position. Answers remain keyed by questionId.
    order: index + 1,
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

    // A simultaneous start request can hit the unique student/paper index.
    // Resume only an existing in-progress attempt; never create a second one.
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
