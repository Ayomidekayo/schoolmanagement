import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./academic-level.service.js";

import {
  createLevelSchema,
  levelIdParamSchema,
  levelListQuerySchema,
  updateLevelSchema,
} from "./academic-level.schema.js";

/**
 * ============================================================
 * LEVELS
 * ============================================================
 */

/**
 * ============================================================
 * LIST LEVELS
 * ============================================================
 */

export async function getLevelsController(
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

    const result =
      levelListQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: result.error.flatten(),
      });
    }

    const data =
      await service.listLevels(
        req.auth.schoolId,
        result.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Levels retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * CREATE LEVEL
 * ============================================================
 */

export async function createLevelController(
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

    const result =
      createLevelSchema.safeParse(
        req.body,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid level data",
        errors: result.error.flatten(),
      });
    }

    const data =
      await service.createLevel(
        req.auth.schoolId,
        result.data,
      );

    return res.status(201).json({
      success: true,
      message:
        "Level created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * GET LEVEL
 * ============================================================
 */

export async function getLevelByIdController(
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
      levelIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid level ID",
        errors: params.error.flatten(),
      });
    }

    const data =
      await service.getLevelById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Level retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * UPDATE LEVEL
 * ============================================================
 */

export async function updateLevelController(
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
      levelIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid level ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateLevelSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid level data",
        errors: body.error.flatten(),
      });
    }

    const data =
      await service.updateLevel(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Level updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * DEACTIVATE LEVEL
 * ============================================================
 */

export async function deactivateLevelController(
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
      levelIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid level ID",
        errors: params.error.flatten(),
      });
    }

    const data =
      await service.deactivateLevel(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Level deactivated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * REACTIVATE LEVEL
 * ============================================================
 */

export async function reactivateLevelController(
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
      levelIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid level ID",
        errors: params.error.flatten(),
      });
    }

    const data =
      await service.reactivateLevel(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Level reactivated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}