
import type {
  ClassReportExportQueryInput,
  ReportCardQueryInput,
  UpdateReportCardDetailsInput,
} from "./report-cards.schema.js";

export type {
  ClassReportExportQueryInput,
  ReportCardQueryInput,
  UpdateReportCardDetailsInput,
};

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Derived from the authenticated membership's verified campus grants. */
  campusId?: string;
}

export interface ReportCardStudent {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  dateOfBirth: Date | null;
  gender: string | null;
  profilePhotoUrl: string | null;
profilePhotoKey: string| null,
}

export interface ReportCardSubjectComponent {
  id: string;
  name: string;
  sequence: number;
  score: number;
  maximumMarks: number;
  weight: number;
  percentage: number;
  contribution: number;
  source: "MANUAL" | "AUTOMATIC";
}

export interface ReportCardSubject {
  classSubjectId: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  assessmentPercentage: number;
  assessmentContribution: number;
  examPercentage: number;
  examContribution: number;
  total: number;
  grade: string;
  remark: string;
  position: number | null;
  components: ReportCardSubjectComponent[];
  componentBreakdownAvailable: boolean;
}

export interface ReportCardAttendance {
  present: number;
  absent: number;
  late: number;
  excused: number;
  totalMarkedDays: number;
}

export interface ReportCardDetails {
  status: "DRAFT" | "FINALIZED";
  teacherRemark: string | null;
  principalRemark: string | null;
  affectiveRatings: Record<string, number> | null;
  psychomotorRatings: Record<string, number> | null;
  nextTermBegins: Date | null;
  finalizedAt: Date | null;
}

export interface StudentReportCard {
  school: {
    id: string;
    name: string;
    logoUrl: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    country: string;
    email: string | null;
    phone: string | null;
    primaryColor: string | null;
    secondaryColor: string | null;
    academicPeriodLabel: string;
  };
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  student: ReportCardStudent;
  class: { id: string; name: string; code: string };
  section: { id: string; name: string; code: string } | null;
  program: { id: string; name: string; code: string } | null;
  overall: {
    totalScore: number;
    averageScore: number;
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    grade: string;
    remark: string;
    position: number | null;
    publishedAt: Date | null;
  };
  subjects: ReportCardSubject[];
  attendance: ReportCardAttendance;
  details: ReportCardDetails | null;
  generatedAt: Date;
}

export interface ReportCardExportResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string; code: string };
  reports: StudentReportCard[];
}
