import type { Request, Response } from "express";
import { listSubscriptionPlans } from "./platform-plan.repository.js";

export async function listSubscriptionPlansController(
  req: Request,
  res: Response,
) {
  const plans = await listSubscriptionPlans();

  return res.status(200).json({
    success: true,
    data: plans,
  });
}
