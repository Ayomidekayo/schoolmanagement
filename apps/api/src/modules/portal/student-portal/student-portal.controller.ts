import type { Request, Response, NextFunction } from "express";
import * as service from "./student-portal.service.js";
import { StudentPortalError } from "./student-portal.service.js";

function unauthenticated(res: Response) {
  return res.status(401).json({
    success: false,
    message: "Authentication required.",
  });
}

function studentAccessDenied(res: Response) {
  return res.status(403).json({
    success: false,
    message: "Student portal access is required.",
  });
}

function handleKnownError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof StudentPortalError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
  return next(error);
}

function canAccessStudentPortal(req: Request, res: Response): boolean {
  if (!req.auth) {
    unauthenticated(res);
    return false;
  }

  if (!req.auth.roles?.includes("STUDENT")) {
    studentAccessDenied(res);
    return false;
  }

  return true;
}

export async function getMyStudentProfileController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!canAccessStudentPortal(req, res)) return;
    const data = await service.getMyStudentProfile(req.auth!.schoolId, req.auth!.userId);
    return res.status(200).json({
      success: true,
      message: "Your student profile was retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}

export async function getMyStudentDashboardController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!canAccessStudentPortal(req, res)) return;
    const data = await service.getMyDashboard(req.auth!.schoolId, req.auth!.userId);
    return res.status(200).json({
      success: true,
      message: "Your student dashboard was retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}

export async function listMyStudentEnrollmentsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!canAccessStudentPortal(req, res)) return;
    const data = await service.listMyEnrollments(req.auth!.schoolId, req.auth!.userId);
    return res.status(200).json({
      success: true,
      message: "Your academic enrolments were retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}


export async function getMyStudentAttendanceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!canAccessStudentPortal(req, res)) return;
    const data = await service.getMyStudentAttendance(req.auth!.schoolId, req.auth!.userId);
    return res.status(200).json({
      success: true,
      message: "Your attendance record was retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}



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

