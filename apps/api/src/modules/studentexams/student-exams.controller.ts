import type { Request, Response, NextFunction } from "express";

import {
  saveStudentAnswerParamsSchema,
  saveStudentAnswerSchema,
  startStudentAttemptParamsSchema,
  studentAttemptParamsSchema,
} from "./student-exams.schema.js";

import * as service from "./student-exams.service.js";
import { StudentExamError } from "./student-exams.repository.js";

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

function handleKnownError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof StudentExamError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

function isStudent(req: Request): boolean {
  return Boolean(req.auth?.roles?.includes("STUDENT"));
}

/**
 * List available examinations and individual subject papers.
 */
export async function listAvailableStudentExamsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return unauthenticated(res);
    }

    if (!isStudent(req)) {
      return studentAccessDenied(res);
    }

    const data = await service.listAvailableStudentExams(
      req.auth.schoolId,
      req.auth.userId,
    );

    return res.status(200).json({
      success: true,
      message: "Your examinations were retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}

/**
 * Start or resume an individual subject paper.
 */
export async function startStudentAttemptController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return unauthenticated(res);
    }

    if (!isStudent(req)) {
      return studentAccessDenied(res);
    }

    const params = startStudentAttemptParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid examination details.",
        errors: params.error.flatten(),
      });
    }

    const data = await service.startStudentAttempt(
      req.auth.schoolId,
      req.auth.userId,
      params.data.examId,
      params.data.examSubjectId,
    );

    return res.status(201).json({
      success: true,
      message: "Your examination is ready.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}

/**
 * Retrieve an existing student attempt.
 */
export async function getStudentAttemptController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return unauthenticated(res);
    }

    if (!isStudent(req)) {
      return studentAccessDenied(res);
    }

    const params = studentAttemptParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt identifier.",
        errors: params.error.flatten(),
      });
    }

    const data = await service.getStudentAttempt(
      req.auth.schoolId,
      req.auth.userId,
      params.data.attemptId,
    );

    return res.status(200).json({
      success: true,
      message: "Examination attempt retrieved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}

/**
 * Save an answer for an individual question.
 */
export async function saveStudentAnswerController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return unauthenticated(res);
    }

    if (!isStudent(req)) {
      return studentAccessDenied(res);
    }

    const params = saveStudentAnswerParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid answer route parameters.",
        errors: params.error.flatten(),
      });
    }

    const body = saveStudentAnswerSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid answer details.",
        errors: body.error.flatten(),
      });
    }

    const data = await service.saveStudentAnswer(
      req.auth.schoolId,
      req.auth.userId,
      params.data.attemptId,
      params.data.questionId,
      body.data,
    );

    return res.status(200).json({
      success: true,
      message: "Answer saved successfully.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}

/**
 * Submit an individual subject paper.
 */
export async function submitStudentAttemptController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return unauthenticated(res);
    }

    if (!isStudent(req)) {
      return studentAccessDenied(res);
    }

    const params = studentAttemptParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt identifier.",
        errors: params.error.flatten(),
      });
    }

    const data = await service.submitStudentAttempt(
      req.auth.schoolId,
      req.auth.userId,
      params.data.attemptId,
    );

    return res.status(200).json({
      success: true,
      message: "Your examination has been submitted.",
      data,
    });
  } catch (error) {
    return handleKnownError(error, res, next);
  }
}