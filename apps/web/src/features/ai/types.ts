export interface AIUsageOverview {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  successRate: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  averageLatencyMs: number;
}

export interface AIUsageFeature {
  feature: string;
  requests: number;
  successful: number;
  failed: number;
  totalTokens: number;
}

export interface AIUsageProvider {
  provider: string;
  requests: number;
  totalTokens: number;
}

export interface AIDailyUsage {
  date: string;
  requests: number;
  successful: number;
  failed: number;
  totalTokens: number;
}

export interface AIRecentRequest {
  feature: string;
  provider: string;
  model: string;
  status: string;
  latencyMs: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  createdAt: string;
}

export interface AIUsageAnalytics {
  overview: AIUsageOverview;
  byFeature: AIUsageFeature[];
  byProvider: AIUsageProvider[];
  dailyUsage: AIDailyUsage[];
  recentRequests: AIRecentRequest[];
}