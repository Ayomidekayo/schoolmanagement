import type { Request, Response } from "express";

import {
  closeAssessment,
  createAssessment,
  getAssessmentById,
  getAssessments,
  openAssessment,
  publishAssessment,
  submitAssessmentScore,
} from "./assessment.service.js";

function getSchoolId(req: Request): string {
  if (!req.auth?.schoolId) {
    throw new Error("School context not found");
  }

  return req.auth.schoolId;
}

function getParamId(req: Request): string {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new Error("Invalid id");
  }

  return id;
}

export async function createAssessmentController(
  req: Request,
  res: Response,
) {
  try {
    const result = await createAssessment(
      getSchoolId(req),
      req.body,
    );

    return res.status(201).json({
      success: true,
      message: "Assessment created successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create assessment",
    });
  }
}

export async function getAssessmentsController(
  req: Request,
  res: Response,
) {
  try {
    const results = await getAssessments(
      getSchoolId(req),
      typeof req.query.academicSessionId === "string"
        ? req.query.academicSessionId
        : undefined,
      typeof req.query.termId === "string"
        ? req.query.termId
        : undefined,
    );

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch assessments",
    });
  }
}

export async function getAssessmentByIdController(
  req: Request,
  res: Response,
) {
  try {
    const result = await getAssessmentById(
      getSchoolId(req),
      getParamId(req),
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Assessment not found",
    });
  }
}

export async function openAssessmentController(
  req: Request,
  res: Response,
) {
  try {
    const result = await openAssessment(
      getSchoolId(req),
      getParamId(req),
    );

    return res.status(200).json({
      success: true,
      message: "Assessment opened successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to open assessment",
    });
  }
}

export async function closeAssessmentController(
  req: Request,
  res: Response,
) {
  try {
    const result = await closeAssessment(
      getSchoolId(req),
      getParamId(req),
    );

    return res.status(200).json({
      success: true,
      message: "Assessment closed successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to close assessment",
    });
  }
}

export async function submitAssessmentScoreController(
  req: Request,
  res: Response,
) {
  try {

    function getUserId(req: Request): string {
  if (!req.auth?.userId) {
    throw new Error("Authenticated user not found");
  }

  return req.auth.userId;
}
    const result = await submitAssessmentScore(
  getSchoolId(req),
  getUserId(req),
  getParamId(req),
  req.body.studentId,
  req.body.score,
  req.body.feedback,
);

    return res.status(200).json({
      success: true,
      message: "Assessment score saved successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to save assessment score",
    });
  }
}

export async function publishAssessmentController(
  req: Request,
  res: Response,
) {
  try {
    const result = await publishAssessment(
      getSchoolId(req),
      getParamId(req),
    );

    return res.status(200).json({
      success: true,
      message: "Assessment published successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to publish assessment",
    });
  }
}