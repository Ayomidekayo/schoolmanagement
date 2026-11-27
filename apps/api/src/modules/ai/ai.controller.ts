import type { Request, Response } from "express";

import {
  getAtRiskStudents,
} from "../attendance/attendance.service.js";

import {
  generateAttendanceInsight,
} from "./ai.service.js";
import { getAIUsageAnalytics } from "./ai.analytics.service.js";

export async function getStudentAttendanceInsightController(
  req: Request,
  res: Response,
) {
  const studentId = req.params.studentId;

  if (typeof studentId !== "string") {
    return res.status(400).json({
      message: "Invalid student ID",
    });
  }

  const academicSessionId =
    typeof req.query.academicSessionId === "string"
      ? req.query.academicSessionId
      : undefined;

  const termId =
    typeof req.query.termId === "string"
      ? req.query.termId
      : undefined;

  const result = await getAtRiskStudents(
    req.auth!.schoolId,
    req.auth!.userId,
    req.auth!.roles,
    academicSessionId,
    termId,
  );

 const student = result.students.find(
  (item) => item.student.id === studentId,
);

if (!student) {
  return res.status(404).json({
    message:
      "No attendance risk data found for this student",
  });
}

const insight =
  await generateAttendanceInsight(
    student,
    {
      schoolId: req.auth!.schoolId,
      userId: req.auth!.userId,
    },
  );

return res.status(200).json({
  student: student.student,
  attendance: student.attendance,
  riskLevel: student.riskLevel,
  reasons: student.reasons,
  insight,
});
}


export async function getAIUsageAnalyticsController(
  req: Request,
  res: Response,
) {
  const startDate =
    typeof req.query.startDate === "string"
      ? new Date(req.query.startDate)
      : undefined;

  const endDate =
    typeof req.query.endDate === "string"
      ? new Date(req.query.endDate)
      : undefined;

  if (
    startDate &&
    Number.isNaN(startDate.getTime())
  ) {
    return res.status(400).json({
      message: "Invalid startDate",
    });
  }

  if (
    endDate &&
    Number.isNaN(endDate.getTime())
  ) {
    return res.status(400).json({
      message: "Invalid endDate",
    });
  }

  const result = await getAIUsageAnalytics(
    req.auth!.schoolId,
    req.auth!.userId,
    req.auth!.roles,
    startDate,
    endDate,
  );

  return res.status(200).json(result);
}