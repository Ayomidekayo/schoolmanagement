export type ResultEntryMode = "MANUAL" | "AUTOMATIC" | "HYBRID";
export type ResultEntrySource = "MANUAL" | "AUTOMATIC";

export interface ResultEntryComponent {
  id: string;
  name: string;
  type: "ASSESSMENT" | "EXAM";
  maximumMarks: number;
  weight: number;
  sequence: number;
  entrySource: ResultEntrySource;
  mappedSourceCount: number;
}

export interface ResultEntryStudentRow {
  student: {
    id: string;
    admissionNumber: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    status: string;
  };
  section: { id: string; name: string } | null;
  enrollmentStatus: string;
  components: Array<{
    gradingComponentId: string;
    score: number | null;
    maximumMarks: number;
    weight: number;
    percentage: number | null;
    contribution: number | null;
    source: ResultEntrySource | null;
  }>;
  existingResult: {
    assessmentPercentage: number;
    assessmentContribution: number;
    examPercentage: number;
    examContribution: number;
    finalPercentage: number;
    grade: string;
    remark: string;
    position: number | null;
    publishedAt: string | null;
    gradingConfigurationId: string | null;
  } | null;
  resultStatus: "DRAFT" | "PUBLISHED" | null;
  isComplete: boolean;
  canEdit: boolean;
}

export interface ResultEntrySheet {
  classSubject: {
    id: string;
    classId: string;
    programId: string | null;
    subject: { id: string; name: string; code: string | null };
    class: { id: string; name: string };
  };
  academicSession: { id: string; name: string; isActive: boolean };
  term: { id: string; name: string; sequence: number; isActive: boolean };
  gradingConfiguration: {
    id: string;
    name: string;
    status: "ACTIVE" | "ARCHIVED";
    entryMode: ResultEntryMode;
    components: ResultEntryComponent[];
    gradeBands: Array<{
      id: string;
      minimumScore: number;
      maximumScore: number;
      grade: string;
      remark: string;
      sequence: number;
    }>;
  };
  isWritable: boolean;
  rows: ResultEntryStudentRow[];
  summary: {
    totalStudents: number;
    completeEntries: number;
    incompleteEntries: number;
    publishedResults: number;
  };
}

export interface AutomaticSyncResult {
  configurationId: string;
  mode: "AUTOMATIC" | "HYBRID";
  synchronizedComponents: string[];
  synchronizedScores: number;
  incompleteStudentsByComponent: Array<{
    gradingComponentId: string;
    componentName: string;
    studentIds: string[];
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ClassSubjectOption {
  id: string;
  classId: string;
  programId?: string | null;
  isActive: boolean;
  isCompulsory?: boolean;
  class: { id: string; name: string };
  subject: { id: string; name: string; code?: string | null };
}
