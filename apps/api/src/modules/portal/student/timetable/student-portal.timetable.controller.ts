import type { Request, Response, NextFunction } from "express";
import * as service from "./student-portal.timetable.service.js";
import { StudentPortalError } from "../../student-portal/student-portal.service.js";


export async function getMyStudentTimetableController(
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

    const data = await service.getMyStudentTimetable(
      req.auth.schoolId,
      req.auth.userId,
    );

    return res.status(200).json({
      success: true,
      message: "Your timetable was retrieved successfully.",
      data,
    });
  } catch (error) {
    if (error instanceof StudentPortalError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    return next(error);
  }
}
