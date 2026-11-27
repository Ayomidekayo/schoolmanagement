import { api } from "../../../lib/api";

export async function getSubscriptionPlans(token: string) {
  return api<{ success: boolean; data: unknown[] }>(
    "/platform/subscription-plans",
    {
      method: "GET",
      auth: token,
    },
  );
}
