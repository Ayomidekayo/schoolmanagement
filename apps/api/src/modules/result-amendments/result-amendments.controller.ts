import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import * as service from "./result-amendments.service.js";
import { ResultAmendmentServiceError } from "./result-amendments.service.js";
import {
  listResultAmendmentsSchema,
  rejectResultAmendmentSchema,
  requestSubjectResultAmendmentSchema,
  reviewResultAmendmentSchema,
} from "./result-amendments.schema.js";
import type { VerifiedAcademicScope } from "./result-amendments.types.js";

export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

type AuthenticatedRequest = Request & { auth?: { userId?: string } };

function actorId(req: AuthenticatedRequest): string | null {
  return req.auth?.userId?.trim() || null;
}

/**
 * Express route params can be typed as string | string[] across versions of
 * Express and its type definitions. Amendment routes must receive exactly one
 * non-empty path segment, so narrow the value before calling the service.
 */
function getSingleRouteParam(req: Request, name: string): string | null {
  const params = req.params as unknown as Record<string, unknown>;
  const value = params[name];
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof ZodError || error instanceof ResultAmendmentServiceError) {
    const statusCode = error instanceof ZodError ? 400 : error.statusCode;
    return res.status(statusCode).json({
      success: false,
      message: error instanceof ZodError ? "Validation failed." : error.message,
      ...(error instanceof ZodError ? { errors: error.flatten() } : {}),
    });
  }
  return next(error);
}

export function createResultAmendmentController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    async list(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const parsed = listResultAmendmentsSchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid amendment filters.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.listResultAmendments(scope, parsed.data);
        return res.status(200).json({ success: true, data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async getById(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const amendmentId = getSingleRouteParam(req, "amendmentId");
        if (!amendmentId) {
          return res.status(400).json({ success: false, message: "A valid amendment ID is required." });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.getResultAmendment(scope, amendmentId);
        return res.status(200).json({ success: true, data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async requestSubject(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const userId = actorId(req as AuthenticatedRequest);
        if (!userId) {
          return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        }
        const subjectResultId = getSingleRouteParam(req, "subjectResultId");
        if (!subjectResultId) {
          return res.status(400).json({ success: false, message: "A valid subject result ID is required." });
        }
        const parsed = requestSubjectResultAmendmentSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid subject-result amendment.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.requestSubjectResultAmendment(
          scope,
          userId,
          subjectResultId,
          parsed.data,
        );
        return res.status(201).json({
          success: true,
          message: "Result correction submitted for independent review.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async approve(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const userId = actorId(req as AuthenticatedRequest);
        if (!userId) {
          return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        }
        const amendmentId = getSingleRouteParam(req, "amendmentId");
        if (!amendmentId) {
          return res.status(400).json({ success: false, message: "A valid amendment ID is required." });
        }
        const parsed = reviewResultAmendmentSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid amendment approval.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.approveResultAmendment(scope, userId, amendmentId, parsed.data.note);
        return res.status(200).json({
          success: true,
          message: "Amendment approved and affected results recalculated.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async reject(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }
        const userId = actorId(req as AuthenticatedRequest);
        if (!userId) {
          return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        }
        const amendmentId = getSingleRouteParam(req, "amendmentId");
        if (!amendmentId) {
          return res.status(400).json({ success: false, message: "A valid amendment ID is required." });
        }
        const parsed = rejectResultAmendmentSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid amendment rejection.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.rejectResultAmendment(scope, userId, amendmentId, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Amendment rejected. The published result was not changed.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },
  };
}
