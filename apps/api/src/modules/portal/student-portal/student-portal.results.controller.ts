import type { Request, Response, NextFunction } from "express";
import * as service from "./student-portal.results.service.js";
import { StudentPortalResultsError } from "./student-portal.results.service.js";

function handleKnownError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof StudentPortalResultsError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
  return next(error);
}

export async function getMyStudentResultsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!req.auth.roles?.includes("STUDENT")) {
      return res.status(403).json({
        success: false,
        message: "Student portal access is required.",
      });
    }

    const data = await service.getMyStudentResults(
      req.auth.schoolId,
      req.auth.userId,
    );

    return res.status(200).json({
      success: true,
      message: "Your published academic results were retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}
