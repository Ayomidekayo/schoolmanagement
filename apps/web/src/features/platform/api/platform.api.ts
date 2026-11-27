
import { api } from "../../../lib/api";
import type {
  PlatformDashboardSummary,
  PlatformLoginResponse,
  PlatformSchoolsResponse,
} from "./platform.types";

export async function platformLogin(input: {
  email: string;
  password: string;
}) {
  return api<{ success: boolean; data: PlatformLoginResponse }>(
    "/platform/auth/login",
    {
      method: "POST",
      body: input,
    },
  );
}

export async function getPlatformDashboardSummary(token: string) {
  return api<{ success: boolean; data: PlatformDashboardSummary }>(
    "/platform/dashboard/summary",
    {
      method: "GET",
      auth: token,
    },
  );
}

export async function getPlatformSchools(
  token: string,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  },
) {
  const query = new URLSearchParams();

  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.status) query.set("status", params.status);

  const suffix = query.toString() ? `?${query.toString()}` : "";

  return api<{ success: boolean; data: PlatformSchoolsResponse }>(
    `/platform/schools${suffix}`,
    {
      method: "GET",
      auth: token,
    },
  );
}
