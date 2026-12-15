import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import { GradingConfigurationError } from "../grading-configurations/grading-configurations.repository.js";
import {
  resultEntrySheetQuerySchema,
  saveResultEntrySheetSchema,
} from "./result-entry.schema.js";
import * as service from "./result-entry.service.js";
import { ResultEntryServiceError } from "./result-entry.service.js";
import type { VerifiedAcademicScope } from "./result-entry.types.js";
import { AcademicContextError } from "../academics/academic-context/academic-context.service.js";

export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

type AuthenticatedRequest = Request & {
  auth?: { userId?: string };
};

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (
    error instanceof ZodError ||
    error instanceof ResultEntryServiceError ||
    error instanceof AcademicContextError ||
    error instanceof GradingConfigurationError
  ) {
    const statusCode = error instanceof ZodError ? 400 : error.statusCode;
    return res.status(statusCode).json({
      success: false,
      message: error instanceof ZodError ? "Validation failed." : error.message,
      ...(error instanceof ZodError ? { errors: error.flatten() } : {}),
    });
  }
  return next(error);
}

function actorUserId(req: AuthenticatedRequest): string | null {
  return req.auth?.userId?.trim() || null;
}

export function createResultEntryController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    async getEntrySheet(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const parsed = resultEntrySheetQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid result-entry filters.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.getResultEntrySheet(scope, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Result-entry sheet retrieved successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async saveEntrySheet(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const userId = actorUserId(req as AuthenticatedRequest);
        if (!userId) {
          return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        }
        const parsed = saveResultEntrySheetSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid result-entry submission.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.saveResultEntrySheet(scope, userId, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Manual result entries saved successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async synchronize(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const userId = actorUserId(req as AuthenticatedRequest);
        if (!userId) {
          return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        }
        const parsed = resultEntrySheetQuerySchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid automatic synchronization request.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.synchronizeAutomaticScores(scope, userId, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Automatic scores synchronized successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },
  };
}
