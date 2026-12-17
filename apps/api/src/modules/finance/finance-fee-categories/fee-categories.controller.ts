import type { NextFunction, Request, Response } from "express";

import {
  createFeeCategorySchema,
  feeCategoryIdSchema,
  listFeeCategoriesQuerySchema,
  updateFeeCategorySchema,
} from "./fee-categories.schema.js";
import * as service from "./fee-categories.service.js";
import { FeeCategoryError } from "./fee-categories.types.js";

function sendError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof FeeCategoryError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

function getSchoolId(req: Request, res: Response): string | null {
  if (!req.auth?.schoolId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return null;
  }

  return req.auth.schoolId;
}

function getCategoryId(req: Request, res: Response): string | null {
  const result = feeCategoryIdSchema.safeParse({ id: req.params.id });

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid fee category ID",
      errors: result.error.flatten(),
    });
    return null;
  }

  return result.data.id;
}

export async function listFeeCategories(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const filters = listFeeCategoriesQuerySchema.parse(
      req.validatedQuery ?? req.query,
    );
    const result = await service.getFeeCategories(schoolId, filters);

    return res.status(200).json({
      success: true,
      message: "Fee categories retrieved successfully",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function getFeeCategory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const id = getCategoryId(req, res);
    if (!id) return;

    const category = await service.getFeeCategoryById(schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee category retrieved successfully",
      data: category,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function createFeeCategory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const input = createFeeCategorySchema.parse(req.body);
    const category = await service.createFeeCategory(schoolId, input);

    return res.status(201).json({
      success: true,
      message: "Fee category created successfully",
      data: category,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function updateFeeCategory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const id = getCategoryId(req, res);
    if (!id) return;

    const input = updateFeeCategorySchema.parse(req.body);
    const category = await service.updateFeeCategory(schoolId, id, input);

    return res.status(200).json({
      success: true,
      message: "Fee category updated successfully",
      data: category,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function removeFeeCategory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const id = getCategoryId(req, res);
    if (!id) return;

    const result = await service.deleteFeeCategory(schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee category deleted successfully",
      data: result,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}
