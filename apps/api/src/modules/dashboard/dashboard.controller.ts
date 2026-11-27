import type { Request, Response } from "express";
import { getDashboardOverview } from "./dashboard.service.js";


export async function getDashboardOverviewController(
  req: Request,
  res: Response,
) {
  if (!req.auth) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const data = await getDashboardOverview(
      req.auth.schoolId,
    );

    return res.status(200).json({
      success: true,
      message:
        "Dashboard overview retrieved successfully",
      data,
    });
  } catch (error) {
    console.error(
      "Dashboard overview error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve dashboard overview",
    });
  }
}