export type StudentAnswerInput = {
  selectedOption?: "A" | "B" | "C" | "D" | "E" | null;
  answerText?: string | null;
  /** 0 for a not-yet-saved answer; otherwise the version last returned by the API. */
  expectedVersion: number;
};

export type StudentQuestionDto = {
  id: string;
  order: number;
  questionType: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY";
  questionText: string;
  marks: number;
  imageUrl: string | null;
  imageAltText: string | null;
  options: Array<{ id: string; option: "A" | "B" | "C" | "D" | "E"; text: string }>;
};

export type StudentAnswerDto = {
  questionId: string;
  selectedOption: "A" | "B" | "C" | "D" | "E" | null;
  answerText: string | null;
  updatedAt: string;
  version: number;
};

export type StudentAttemptDto = {
  attempt: {
    id: string;
    examId: string;
    examSubjectId: string;
    examName: string;
    subjectName: string;
    status: string;
    startedAt: string;
    submittedAt: string | null;
    totalMarks: number;
    questionCount: number;
    deadlineAt: string | null;
    remainingSeconds: number | null;
    serverTime: string;
    isSubmitted: boolean;
    hasPendingManualReview: boolean;
  };
  questions: StudentQuestionDto[];
  answers: Record<string, StudentAnswerDto>;
};
