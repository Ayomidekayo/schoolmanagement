import type {
  AIProvider,
  AttendanceInsightInput,
  AIProviderResult,
} from "../ai.provider.js";

export class RuleBasedAIProvider implements AIProvider {
  async generateAttendanceInsight(
    input: AttendanceInsightInput,
  ): Promise<AIProviderResult> {
    const {
      studentName,
      attendanceRate,
      absent,
      late,
      excused,
      riskLevel,
      reasons,
    } = input;

    const keyFindings: string[] = [];
    const recommendations: string[] = [];

    if (attendanceRate < 75) {
      keyFindings.push(
        `Attendance is critically low at ${attendanceRate}%.`,
      );

      recommendations.push(
        "Contact the parent or guardian to understand the cause of repeated absence.",
      );
    } else if (attendanceRate < 85) {
      keyFindings.push(
        `Attendance is below the 85% monitoring threshold at ${attendanceRate}%.`,
      );

      recommendations.push(
        "Monitor attendance closely and communicate with the parent or guardian.",
      );
    }

    if (absent >= 3) {
      keyFindings.push(
        `${absent} absences have been recorded.`,
      );

      recommendations.push(
        "Review the absence dates for a recurring pattern.",
      );
    }

    if (late >= 3) {
      keyFindings.push(
        `${late} late arrivals have been recorded.`,
      );

      recommendations.push(
        "Discuss punctuality with the student and parent or guardian.",
      );
    }

    if (excused > 0) {
      keyFindings.push(
        `${excused} attendance records are marked as excused.`,
      );
    }

    if (reasons.length > 0) {
      keyFindings.push(
        `Monitoring indicators: ${reasons.join(", ")}.`,
      );
    }

    const urgency: "LOW" | "MEDIUM" | "HIGH" =
      riskLevel === "CRITICAL"
        ? "HIGH"
        : riskLevel === "HIGH"
          ? "MEDIUM"
          : "LOW";

    let summary =
      `${studentName} currently has an attendance rate of ${attendanceRate}%.`;

    if (riskLevel === "CRITICAL") {
      summary +=
        " The attendance pattern requires prompt attention.";
    } else if (riskLevel === "HIGH") {
      summary +=
        " The attendance pattern should be monitored closely.";
    }

    return {
      result: {
        summary,
        keyFindings,
        recommendations,
        urgency,
      },

      metadata: {
        provider: "rules",
        model: "rules",
      },
    };
  }
}