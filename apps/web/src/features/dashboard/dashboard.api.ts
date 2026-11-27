import { api } from "../../lib/api";
import type { DashboardResponse } from "./dashboard.types";

export async function getDashboardOverview(): Promise<DashboardResponse> {
  return api<DashboardResponse>("/dashboard/overview");
}