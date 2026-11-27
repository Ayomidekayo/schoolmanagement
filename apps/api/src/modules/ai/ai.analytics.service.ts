import { prisma } from "../../database/prisma.js";

export async function getAIUsageAnalytics(
  schoolId: string,
  userId: string,
  roles: string[],
  startDate?: Date,
  endDate?: Date,
) {
  if (!roles.includes("SCHOOL_ADMIN")) {
    throw new Error(
      "Only school administrators can access AI usage analytics",
    );
  }

  const logs = await prisma.aIRequestLog.findMany({
    where: {
      schoolId,

      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate
                ? {
                    gte: startDate,
                  }
                : {}),

              ...(endDate
                ? {
                    lte: endDate,
                  }
                : {}),
            },
          }
        : {}),
    },

    select: {
      feature: true,
      provider: true,
      model: true,
      status: true,
      latencyMs: true,
      inputTokens: true,
      outputTokens: true,
      totalTokens: true,
      createdAt: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  let totalRequests = 0;
  let successfulRequests = 0;
  let failedRequests = 0;

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalTokens = 0;

  const featureMap = new Map<
    string,
    {
      requests: number;
      successful: number;
      failed: number;
      totalTokens: number;
    }
  >();

  const providerMap = new Map<
    string,
    {
      requests: number;
      totalTokens: number;
    }
  >();

  const dailyMap = new Map<
    string,
    {
      requests: number;
      successful: number;
      failed: number;
      totalTokens: number;
    }
  >();

  for (const log of logs) {
    totalRequests++;

    if (log.status === "SUCCESS") {
      successfulRequests++;
    }

    if (log.status === "ERROR") {
      failedRequests++;
    }

    totalInputTokens += log.inputTokens ?? 0;
    totalOutputTokens += log.outputTokens ?? 0;
    totalTokens += log.totalTokens ?? 0;

    // -----------------------------
    // By feature
    // -----------------------------
    const feature = featureMap.get(log.feature) ?? {
      requests: 0,
      successful: 0,
      failed: 0,
      totalTokens: 0,
    };

    feature.requests++;

    if (log.status === "SUCCESS") {
      feature.successful++;
    }

    if (log.status === "ERROR") {
      feature.failed++;
    }

    feature.totalTokens += log.totalTokens ?? 0;

    featureMap.set(log.feature, feature);

    // -----------------------------
    // By provider
    // -----------------------------
    const provider = providerMap.get(log.provider) ?? {
      requests: 0,
      totalTokens: 0,
    };

    provider.requests++;
    provider.totalTokens += log.totalTokens ?? 0;

    providerMap.set(log.provider, provider);

    // -----------------------------
    // Daily trend
    // -----------------------------
    const date = log.createdAt
      .toISOString()
      .split("T")[0];

    const daily = dailyMap.get(date) ?? {
      requests: 0,
      successful: 0,
      failed: 0,
      totalTokens: 0,
    };

    daily.requests++;

    if (log.status === "SUCCESS") {
      daily.successful++;
    }

    if (log.status === "ERROR") {
      daily.failed++;
    }

    daily.totalTokens += log.totalTokens ?? 0;

    dailyMap.set(date, daily);
  }

  const averageLatencyMs =
    logs.length === 0
      ? 0
      : Number(
          (
            logs.reduce(
              (sum, log) =>
                sum + (log.latencyMs ?? 0),
              0,
            ) / logs.length
          ).toFixed(2),
        );

  const successRate =
    totalRequests === 0
      ? 0
      : Number(
          (
            (successfulRequests / totalRequests) *
            100
          ).toFixed(2),
        );

  return {
    overview: {
      totalRequests,
      successfulRequests,
      failedRequests,
      successRate,
      totalInputTokens,
      totalOutputTokens,
      totalTokens,
      averageLatencyMs,
    },

    byFeature: Array.from(
      featureMap.entries(),
    ).map(([feature, value]) => ({
      feature,
      ...value,
    })),

    byProvider: Array.from(
      providerMap.entries(),
    ).map(([provider, value]) => ({
      provider,
      ...value,
    })),

    dailyUsage: Array.from(
      dailyMap.entries(),
    )
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({
        date,
        ...value,
      })),

    recentRequests: logs.slice(0, 20),
  };
}