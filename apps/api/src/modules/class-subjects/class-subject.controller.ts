import type {
  NextFunction,
  Request,
  Response,
} from "express";

import {
  classSubjectIdParamSchema,
  classSubjectListQuerySchema,
  createClassSubjectSchema,
  updateClassSubjectSchema,
} from "./class-subject.schema.js";

import * as service from "./class-subject.service.js";

/**
 * ============================================================
 * CREATE
 * ============================================================
 */

export async function createClassSubjectController(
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
      createClassSubjectSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject data",
        errors: body.error.flatten(),
      });
    }

    const result =
      await service.createClassSubject(
        req.auth.schoolId,
        body.data,
      );

    return res.status(201).json({
      success: true,
      message:
        "Subject assigned to class successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * LIST
 * ============================================================
 */

export async function getClassSubjectsController(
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
      classSubjectListQuerySchema.safeParse(
        req.query,
      );

    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject query",
        errors: query.error.flatten(),
      });
    }

    const result =
      await service.listClassSubjects(
        req.auth.schoolId,
        query.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Class subjects retrieved successfully",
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

export async function getClassSubjectByIdController(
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
      classSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject ID",
        errors: params.error.flatten(),
      });
    }

    const result =
      await service.getClassSubjectById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Class subject retrieved successfully",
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

export async function updateClassSubjectController(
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
      classSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateClassSubjectSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject data",
        errors: body.error.flatten(),
      });
    }

    const result =
      await service.updateClassSubject(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Class subject updated successfully",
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

export async function deactivateClassSubjectController(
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
      classSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject ID",
        errors: params.error.flatten(),
      });
    }

    const result =
      await service.deactivateClassSubject(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Class subject deactivated successfully",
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

export async function reactivateClassSubjectController(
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
      classSubjectIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class subject ID",
        errors: params.error.flatten(),
      });
    }

    const result =
      await service.reactivateClassSubject(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Class subject reactivated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}