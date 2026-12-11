import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import {
  calculateSubjectResultsSchema,
  calculateTermResultsSchema,
} from "./result-calculation.schema.js";
import * as service from "./result-calculation.service.js";
import { ResultCalculationServiceError } from "./result-calculation.service.js";
import type { VerifiedAcademicScope } from "./result-calculation.types.js";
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
    error instanceof AcademicContextError ||
    error instanceof ResultCalculationServiceError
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

function getActorUserId(req: AuthenticatedRequest): string | null {
  return req.auth?.userId?.trim() || null;
}

export function createResultCalculationController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    async calculateSubject(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) {
          return res.status(401).json({
            success: false,
            message: "Authenticated user ID is missing.",
          });
        }

        const parsed = calculateSubjectResultsSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid subject-result calculation request.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.calculateSubjectResults(scope, actorUserId, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Subject results calculated and ranked successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async calculateTerm(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) {
          return res.status(401).json({
            success: false,
            message: "Authenticated user ID is missing.",
          });
        }

        const parsed = calculateTermResultsSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid term-result calculation request.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.calculateTermResults(scope, actorUserId, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Term results calculated and ranked successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },
  };
}
