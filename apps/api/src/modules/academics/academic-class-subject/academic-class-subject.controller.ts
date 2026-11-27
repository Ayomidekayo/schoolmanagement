import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  academicClassSubjectIdParamSchema,
  academicClassSubjectListQuerySchema,
  createAcademicClassSubjectSchema,
  updateAcademicClassSubjectSchema,
} from "./academic-class-subject.schema.js";

import * as service from "./academic-class-subject.service.js";

/**
 * ============================================================
 * LIST
 * ============================================================
 */

export async function getAcademicClassSubjectsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const query =
      academicClassSubjectListQuerySchema.safeParse(
        req.query,
      );

    if (!query.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject query parameters",
        errors:
          query.error.flatten(),
      });
    }

    const result =
      await service.listAcademicClassSubjects(
        req.auth.schoolId,
        query.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic class subjects retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * GET BY ID
 * ============================================================
 */

export async function getAcademicClassSubjectByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params =
      academicClassSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject ID",
        errors:
          params.error.flatten(),
      });
    }

    const result =
      await service.getAcademicClassSubjectById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic class subject retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * CREATE
 * ============================================================
 */

export async function createAcademicClassSubjectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const body =
      createAcademicClassSubjectSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject data",
        errors:
          body.error.flatten(),
      });
    }

    const result =
      await service.createAcademicClassSubject(
        req.auth.schoolId,
        body.data,
      );

    return res.status(201).json({
      success: true,
      message:
        "Academic class subject created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * UPDATE
 * ============================================================
 */

export async function updateAcademicClassSubjectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params =
      academicClassSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject ID",
        errors:
          params.error.flatten(),
      });
    }

    const body =
      updateAcademicClassSubjectSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject data",
        errors:
          body.error.flatten(),
      });
    }

    const result =
      await service.updateAcademicClassSubject(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic class subject updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * DEACTIVATE
 * ============================================================
 */

export async function deactivateAcademicClassSubjectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params =
      academicClassSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject ID",
      });
    }

    const result =
      await service.deactivateAcademicClassSubject(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic class subject deactivated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * REACTIVATE
 * ============================================================
 */

export async function reactivateAcademicClassSubjectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params =
      academicClassSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid academic class subject ID",
      });
    }

    const result =
      await service.reactivateAcademicClassSubject(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic class subject reactivated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}