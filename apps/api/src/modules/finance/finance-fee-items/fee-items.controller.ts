import type { NextFunction, Request, Response } from "express";

import {
  createFeeItemSchema,
  feeItemIdSchema,
  listFeeItemsQuerySchema,
  updateFeeItemSchema,
} from "./fee-items.schema.js";
import * as service from "./fee-items.service.js";
import { FeeItemError } from "./fee-items.types.js";

function sendError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof FeeItemError) {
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

function getFeeItemId(req: Request, res: Response): string | null {
  const result = feeItemIdSchema.safeParse({ id: req.params.id });

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid fee item ID",
      errors: result.error.flatten(),
    });
    return null;
  }

  return result.data.id;
}

export async function listFeeItems(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const filters = listFeeItemsQuerySchema.parse(
      req.validatedQuery ?? req.query,
    );
    const result = await service.getFeeItems(schoolId, filters);

    return res.status(200).json({
      success: true,
      message: "Fee items retrieved successfully",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function getFeeItem(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const id = getFeeItemId(req, res);
    if (!id) return;

    const item = await service.getFeeItemById(schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee item retrieved successfully",
      data: item,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function createFeeItem(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const input = createFeeItemSchema.parse(req.body);
    const item = await service.createFeeItem(schoolId, input);

    return res.status(201).json({
      success: true,
      message: "Fee item created successfully",
      data: item,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function updateFeeItem(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const id = getFeeItemId(req, res);
    if (!id) return;

    const input = updateFeeItemSchema.parse(req.body);
    const item = await service.updateFeeItem(schoolId, id, input);

    return res.status(200).json({
      success: true,
      message: "Fee item updated successfully",
      data: item,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function removeFeeItem(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;

    const id = getFeeItemId(req, res);
    if (!id) return;

    const result = await service.deleteFeeItem(schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee item deleted successfully",
      data: result,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}
