import type { Request, Response, NextFunction } from "express";
import { attendanceTodayClassParamsSchema, attendanceTodayClassSectionParamsSchema, attendanceTodaySectionParamsSchema } from "./attendance.today.schema.js";
import * as service from "./attendance.today.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({
    success: false,
    message: "Authentication required",
  });
}

export async function getClassTodayAttendanceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params =
      attendanceTodayClassParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class ID",
        errors: params.error.flatten(),
      });
    }

    const result =
      await service.getClassTodayAttendance(
        req.auth.schoolId,
        req.auth.userId,
        req.auth.roles,
        params.data.classId,
      );

    return res.status(200).json({
      success: true,
      message: "Class attendance overview retrieved successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof service.AttendanceTodayAccessError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}

export async function openClassTodayAttendanceRegisterController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params =
      attendanceTodayClassSectionParamsSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class or section ID",
        errors: params.error.flatten(),
      });
    }

    const result =
      await service.openClassTodayAttendanceRegister(
        req.auth.schoolId,
        req.auth.userId,
        req.auth.roles,
        params.data.classId,
        params.data.sectionId,
      );

    return res.status(result.created ? 201 : 200).json({
      success: true,
      message: result.created
        ? "Today's attendance register created successfully"
        : "Today's attendance register retrieved successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof service.AttendanceTodayAccessError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}

export async function getTodayAttendanceSectionsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const result = await service.getTodayAttendanceSections(
      req.auth.schoolId,
      req.auth.userId,
    );

    return res.status(200).json({
      success: true,
      message: "Today's assigned attendance sections retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function openTodayAttendanceRegisterController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceTodaySectionParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section ID",
        errors: params.error.flatten(),
      });
    }

    const result = await service.openOrGetTodayAttendanceRegister(
      req.auth.schoolId,
      req.auth.userId,
      params.data.sectionId,
    );

    return res.status(result.created ? 201 : 200).json({
      success: true,
      message: result.created
        ? "Today's attendance register created successfully"
        : result.session.status === "CLOSED"
          ? "Today's attendance register is already completed"
          : "Today's attendance register retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
