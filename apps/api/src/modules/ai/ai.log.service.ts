import { prisma } from "../../database/prisma.js";

export interface CreateAIRequestLogInput {
  schoolId: string;
  userId?: string;

  feature: string;
  provider: string;
  model: string;
  promptVersion: string;

  status: "SUCCESS" | "ERROR";

  latencyMs?: number;

  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;

  errorCode?: string;
  errorMessage?: string;
}

export async function createAIRequestLog(
  input: CreateAIRequestLogInput,
) {
  return prisma.aIRequestLog.create({
    data: {
      schoolId: input.schoolId,
      userId: input.userId,

      feature: input.feature,
      provider: input.provider,
      model: input.model,
      promptVersion: input.promptVersion,

      status: input.status,

      latencyMs: input.latencyMs,

      inputTokens: input.inputTokens,
      outputTokens: input.outputTokens,
      totalTokens: input.totalTokens,

      errorCode: input.errorCode,
      errorMessage: input.errorMessage,
    },
  });
}