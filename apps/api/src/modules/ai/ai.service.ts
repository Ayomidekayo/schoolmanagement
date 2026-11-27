// apps/api/src/modules/ai/ai.service.ts

import { createAIProvider } from "./ai.container.js";



import type {
    AttendanceInsight,
  AttendanceInsightInput,
  AttendanceStudentInsightInput,
} from "./ai.types.js";

import {
  createAIRequestLog,
} from "./ai.log.service.js";

const provider = createAIProvider();

export async function generateAttendanceInsight(
  input: AttendanceStudentInsightInput,
  context: {
    schoolId: string;
    userId?: string;
  },
): Promise<AttendanceInsight> {
  const studentName =
    `${input.student.firstName} ${input.student.lastName}`.trim();

  const providerInput: AttendanceInsightInput = {
    studentName,

    attendanceRate:
      input.attendance.attendanceRate,

    totalSessions:
      input.attendance.totalSessions,

    present:
      input.attendance.present,

    absent:
      input.attendance.absent,

    late:
      input.attendance.late,

    excused:
      input.attendance.excused,

    riskLevel:
      input.riskLevel,

    reasons:
      input.reasons,
  };

  const startedAt = Date.now();

  try {
    const providerResponse =
      await provider.generateAttendanceInsight(
        providerInput,
      );

    await createAIRequestLog({
      schoolId: context.schoolId,
      userId: context.userId,

      feature: "ATTENDANCE_INSIGHT",

      provider:
        providerResponse.metadata.provider,

      model:
        providerResponse.metadata.model,

      promptVersion:
        process.env.AI_ATTENDANCE_PROMPT_VERSION ??
        "v1",

      status: "SUCCESS",

      latencyMs: Date.now() - startedAt,

      inputTokens:
        providerResponse.metadata.usage
          ?.inputTokens,

      outputTokens:
        providerResponse.metadata.usage
          ?.outputTokens,

      totalTokens:
        providerResponse.metadata.usage
          ?.totalTokens,
    });

    return providerResponse.result;
  } catch (error) {
    await createAIRequestLog({
      schoolId: context.schoolId,
      userId: context.userId,

      feature: "ATTENDANCE_INSIGHT",

      provider:
        process.env.AI_PROVIDER ?? "unknown",

      model:
        process.env.OPENAI_MODEL ?? "unknown",

      promptVersion:
        process.env.AI_ATTENDANCE_PROMPT_VERSION ??
        "v1",

      status: "ERROR",

      latencyMs: Date.now() - startedAt,

      errorMessage:
        error instanceof Error
          ? error.message
          : "Unknown AI error",
    });

    throw error;
  }
}