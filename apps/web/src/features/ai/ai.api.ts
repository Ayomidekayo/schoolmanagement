import type { AIUsageAnalytics } from "./types";

const API_URL =
  import.meta.env.VITE_API_URL ??
  "http://localhost:5000/api/v1";

export async function getAIUsageAnalytics(
  params?: {
    startDate?: string;
    endDate?: string;
  },
): Promise<AIUsageAnalytics> {
  const searchParams = new URLSearchParams();

  if (params?.startDate) {
    searchParams.set(
      "startDate",
      params.startDate,
    );
  }

  if (params?.endDate) {
    searchParams.set(
      "endDate",
      params.endDate,
    );
  }

  const query = searchParams.toString();

  const token = localStorage.getItem("accessToken");

  const response = await fetch(
    `${API_URL}/ai/usage${query ? `?${query}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message ??
        "Failed to load AI usage analytics",
    );
  }

  return response.json();
}