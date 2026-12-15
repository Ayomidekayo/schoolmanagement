export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface StudentResultsSubject {
  id: string;
  classSubjectId: string;
  subject: {
    id: string;
    name: string;
    code: string;
  };
  class: {
    id: string;
    name: string;
    code: string;
  };
  assessmentPercentage: number;
  assessmentContribution: number;
  examPercentage: number;
  examContribution: number;
  finalPercentage: number;
  grade: string;
  remark: string;
  position: number | null;
  publishedAt: string | null;
}

export interface StudentTermResult {
  id: string;
  totalScore: number;
  averageScore: number;
  totalSubjects: number;
  passedSubjects: number;
  failedSubjects: number;
  grade: string;
  remark: string;
  position: number | null;
  publishedAt: string | null;
  class: { id: string; name: string; code: string };
  section: { id: string; name: string; code: string } | null;
}

export interface StudentResultPeriod {
  id: string;
  academicSession: {
    id: string;
    name: string;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
  };
  term: {
    id: string;
    name: string;
    sequence: number;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
  };
  isCurrent: boolean;
  latestPublishedAt: string | null;
  termResult: StudentTermResult | null;
  subjects: StudentResultsSubject[];
}

export interface StudentResultsResponse {
  student: {
    id: string;
    fullName: string;
    admissionNumber: string;
  };
  periods: StudentResultPeriod[];
  summary: {
    publishedPeriods: number;
    publishedSubjectResults: number;
    publishedTermResults: number;
  };
}
