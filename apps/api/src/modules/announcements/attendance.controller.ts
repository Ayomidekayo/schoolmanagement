import type { Request, Response } from "express";
import { getClassAttendanceSummary, getStudentAttendanceSummary } from "./attendance.service";

declare const getAuth: (req: Request, res: Response) => any;

export async function getStudentAttendanceSummaryController(
  req: Request,
  res: Response,
) {
  try {
    const auth = getAuth(req, res);

    if (!auth) return;

    const studentId = req.params.id;

    if (Array.isArray(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const academicSessionId =
      req.query.academicSessionId;

    const termId = req.query.termId;

    if (
      academicSessionId !== undefined &&
      typeof academicSessionId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
      });
    }

    if (
      termId !== undefined &&
      typeof termId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid term ID",
      });
    }

    const summary =
      await getStudentAttendanceSummary(
        auth.schoolId,
        studentId,
        {
          academicSessionId,
          termId,
        },
      );

    return (res as any).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to get student attendance summary",
    });
  }
}

export async function getClassAttendanceSummaryController(
  req: Request,
  res: Response,
) {
  try {
    const auth = getAuth(req, res);

    if (!auth) return;

    const sectionId = req.params.id;

    if (Array.isArray(sectionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid section ID",
      });
    }

    const academicSessionId =
      req.query.academicSessionId;

    const termId = req.query.termId;

    if (
      academicSessionId !== undefined &&
      typeof academicSessionId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
      });
    }

    if (
      termId !== undefined &&
      typeof termId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid term ID",
      });
    }

    const summary =
      await getClassAttendanceSummary(
        auth.schoolId,
        sectionId,
        {
          academicSessionId,
          termId,
        },
      );

    return res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to get class attendance summary",
    });
  }
}