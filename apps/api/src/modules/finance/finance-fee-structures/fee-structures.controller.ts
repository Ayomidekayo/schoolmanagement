import type { NextFunction, Request, Response } from "express";

import {
  createFeeStructureSchema,
  feeStructureIdSchema,
  listFeeStructuresQuerySchema,
  updateFeeStructureSchema,
} from "./fee-structures.schema.js";
import * as service from "./fee-structures.service.js";
import { FeeStructureError } from "./fee-structures.types.js";

function sendError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof FeeStructureError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

function getAuthContext(req: Request, res: Response) {
  if (!req.auth?.schoolId || !req.auth?.membershipId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return null;
  }

  return {
    schoolId: req.auth.schoolId,
    membershipId: req.auth.membershipId,
  };
}

function getFeeStructureId(req: Request, res: Response): string | null {
  const result = feeStructureIdSchema.safeParse({ id: req.params.id });
  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid fee structure ID",
      errors: result.error.flatten(),
    });
    return null;
  }
  return result.data.id;
}

export async function listFeeStructures(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const filters = listFeeStructuresQuerySchema.parse(req.validatedQuery ?? req.query);
    const result = await service.getFeeStructures(auth.schoolId, filters);

    return res.status(200).json({
      success: true,
      message: "Fee structures retrieved successfully",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function getFeeStructureHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const history = await service.getFeeStructureHistory(auth.schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee structure version history retrieved successfully",
      data: history,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function createFeeStructureRevision(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const draft = await service.createFeeStructureRevision(
      auth.schoolId,
      auth.membershipId,
      id,
    );
    return res.status(201).json({
      success: true,
      message: "A new draft revision has been created. The current published version remains active until this revision is published.",
      data: draft,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function getFeeStructure(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const structure = await service.getFeeStructureById(auth.schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee structure retrieved successfully",
      data: structure,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function createFeeStructure(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const input = createFeeStructureSchema.parse(req.body);
    const structure = await service.createFeeStructure(
      auth.schoolId,
      auth.membershipId,
      input,
    );

    return res.status(201).json({
      success: true,
      message: "Fee structure created as a draft",
      data: structure,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function updateFeeStructure(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const input = updateFeeStructureSchema.parse(req.body);
    const structure = await service.updateFeeStructure(auth.schoolId, id, input);

    return res.status(200).json({
      success: true,
      message: "Fee structure draft updated successfully",
      data: structure,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function publishFeeStructure(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const structure = await service.publishFeeStructure(auth.schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee structure published successfully",
      data: structure,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function archiveFeeStructure(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const structure = await service.archiveFeeStructure(auth.schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee structure archived successfully",
      data: structure,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}

export async function previewFeeStructure(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getAuthContext(req, res);
    if (!auth) return;

    const id = getFeeStructureId(req, res);
    if (!id) return;

    const preview = await service.previewFeeStructure(auth.schoolId, id);
    return res.status(200).json({
      success: true,
      message: "Fee structure preview generated successfully",
      data: preview,
    });
  } catch (error) {
    return sendError(error, res, next);
  }
}
