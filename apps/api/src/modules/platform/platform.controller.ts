import type { Request, Response } from "express";
import { getPlatformDashboardSummary } from "./platform.service.js";

export async function getPlatformDashboardController(
  req: Request,
  res: Response,
) {
  const summary = await getPlatformDashboardSummary();

  return res.status(200).json({
    success: true,
    data: summary,
  });
}
