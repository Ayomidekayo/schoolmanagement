export type StudentQuestionOption = {
  id: string;
  option: "A" | "B" | "C" | "D" | "E";
  text: string;
};

export type StudentQuestion = {
  id: string;
  order: number;
  questionType: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY";
  questionText: string;
  marks: number;
  imageUrl: string | null;
  imageAltText: string | null;
  options: StudentQuestionOption[];
};

export type StudentAnswer = {
  questionId: string;
  selectedOption: "A" | "B" | "C" | "D" | "E" | null;
  answerText: string | null;
  updatedAt: string;
};

export type StudentAttempt = {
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
  questions: StudentQuestion[];
  answers: Record<string, StudentAnswer>;
};

export type StudentExamListItem = {
  id: string;
  examId: string;
  examName: string;
  examType: string;
  examStatus: string;
  subject: { id: string; name: string; code: string };
  className: string;
  sectionName: string | null;
  academicSessionName: string;
  termName: string | null;
  totalMarks: number;
  questionCount: number;
  startDate: string | null;
  endDate: string | null;
  durationMinutes: number | null;
  attempt: {
    id: string;
    status: string;
    startedAt: string;
    submittedAt: string | null;
  } | null;
  canStart: boolean;
  availabilityMessage: string | null;
};

export type StudentAnswerInput = {
  selectedOption?: "A" | "B" | "C" | "D" | "E" | null;
  answerText?: string | null;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};
