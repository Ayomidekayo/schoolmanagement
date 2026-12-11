import type {
  ResultEntrySheetQueryInput,
  SaveResultEntrySheetInput,
} from "./result-entry.schema.js";

export type { ResultEntrySheetQueryInput, SaveResultEntrySheetInput };

export type ResultEntryComponent = {
  id: string;
  name: string;
  type: "ASSESSMENT" | "EXAM";
  maximumMarks: number;
  weight: number;
  sequence: number;
  entrySource: "MANUAL" | "AUTOMATIC";
  mappedSourceCount: number;
};

export type ResultEntryGradeBand = {
  id: string;
  minimumScore: number;
  maximumScore: number;
  grade: string;
  remark: string;
  sequence: number;
};

export type ResultEntrySheetRow = {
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
    source: "MANUAL" | "AUTOMATIC" | null;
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
};

export type ResultEntrySheet = {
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
    entryMode: "AUTOMATIC" | "MANUAL" | "HYBRID";
    components: ResultEntryComponent[];
    gradeBands: ResultEntryGradeBand[];
  };
  isWritable: boolean;
  rows: ResultEntrySheetRow[];
  summary: {
    totalStudents: number;
    completeEntries: number;
    incompleteEntries: number;
    publishedResults: number;
  };
};

export type ResultEntryContextInput = ResultEntrySheetQueryInput;
export type ResultEntrySaveInput = SaveResultEntrySheetInput;

export type AutomaticSyncResult = {
  configurationId: string;
  mode: "AUTOMATIC" | "HYBRID";
  synchronizedComponents: string[];
  synchronizedScores: number;
  incompleteStudentsByComponent: Array<{
    gradingComponentId: string;
    componentName: string;
    studentIds: string[];
  }>;
};

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Must be resolved from the authenticated membership's campus grants. */
  campusId?: string;
}
