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

export interface AIProviderResult {
  result: AttendanceInsight;

  metadata: {
    provider: string;
    model: string;

    usage?: {
      inputTokens?: number;
      outputTokens?: number;
      totalTokens?: number;
    };
  };
}

export interface AIProvider {
  generateAttendanceInsight(
    input: AttendanceInsightInput,
  ): Promise<AIProviderResult>;
}