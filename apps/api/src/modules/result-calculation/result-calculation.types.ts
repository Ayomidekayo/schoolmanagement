import type {
  CalculateSubjectResultsInput,
  CalculateTermResultsInput,
} from "./result-calculation.schema.js";

export type { CalculateSubjectResultsInput, CalculateTermResultsInput };

export type TermRankingScope = "CLASS" | "SECTION";
export type SubjectRankingScope = "CLASS" | "SECTION";

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Must come from the authenticated membership's verified campus grants. */
  campusId?: string;
}

export interface IncompleteStudentResult {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  missingComponents?: string[];
  missingSubjects?: string[];
}

export interface CalculatedSubjectRow {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  subjectResultId: string;
  total: number;
  assessmentPercentage: number;
  assessmentContribution: number;
  examPercentage: number;
  examContribution: number;
  finalPercentage: number;
  grade: string;
  remark: string;
  position: number | null;
  programId: string | null;
  sectionId: string | null;
}

export interface SubjectCalculationResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  subject: { id: string; name: string; code: string };
  gradingConfiguration: { id: string; name: string };
  /** Calculation dimension, retained for backwards compatibility. */
  rankingScope: "CLASS_SUBJECT";
  /** Independent policy used to calculate positions for this subject. */
  subjectRankingScope: SubjectRankingScope;
  rankingMethod: "COMPETITION";
  calculatedCount: number;
  incompleteCount: number;
  incompleteStudents: IncompleteStudentResult[];
  results: CalculatedSubjectRow[];
}

export interface CalculatedTermRow {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  termResultId: string;
  totalScore: number;
  averageScore: number;
  totalSubjects: number;
  passedSubjects: number;
  failedSubjects: number;
  grade: string;
  remark: string;
  position: number | null;
  programId: string | null;
  sectionId: string;
}

export interface TermCalculationResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  gradingConfiguration: { id: string; name: string };
  rankingScope: TermRankingScope;
  rankingMethod: "COMPETITION";
  calculatedCount: number;
  incompleteCount: number;
  incompleteStudents: IncompleteStudentResult[];
  results: CalculatedTermRow[];
}
