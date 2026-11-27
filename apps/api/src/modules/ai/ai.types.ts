export interface AttendanceInsight {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  urgency: "LOW" | "MEDIUM" | "HIGH";
}

export interface AttendanceStudentInsightInput {
  student: {
    id: string;
    admissionNumber: string | null;
    firstName: string;
    lastName: string;
  };

  class: {
    id: string;
    name: string;
  } | null;

  section: {
    id: string;
    name: string;
  } | null;

  attendance: {
    totalSessions: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    attendanceRate: number;
    lastAttendanceDate: Date | null;
  };

  riskLevel: "MEDIUM" | "HIGH" | "CRITICAL";

  reasons: string[];
}

export interface AttendanceInsight {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  urgency: "LOW" | "MEDIUM" | "HIGH";
}




export interface AttendanceInsightInput {
  studentName: string;
  attendanceRate: number;
  totalSessions: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  riskLevel: "MEDIUM" | "HIGH" | "CRITICAL";
  reasons: string[];
}

export interface AttendanceInsight {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  urgency: "LOW" | "MEDIUM" | "HIGH";
}

export interface AIProvider {
  generateAttendanceInsight(
    input: AttendanceInsightInput,
  ): Promise<AttendanceInsight>;
}
export interface AIProvider {
  generateAttendanceInsight(
    input: AttendanceInsightInput,
  ): Promise<AttendanceInsight>;
}