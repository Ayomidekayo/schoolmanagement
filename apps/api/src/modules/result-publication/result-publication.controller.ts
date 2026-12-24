import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import * as service from "./result-publication.service.js";
import { ResultPublicationServiceError } from "./result-publication.service.js";
import {
  listPublicationBatchesSchema,
  publishPublicationBatchSchema,
  rejectPublicationBatchSchema,
  reviewPublicationBatchSchema,
  submitSubjectResultsSchema,
  submitTermResultsSchema,
  updatePublicationSettingsSchema,
} from "./result-publication.schema.js";
import type { VerifiedAcademicScope } from "./result-publication.types.js";

export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

type AuthenticatedRequest = Request & {
  auth?: { userId?: string };
};

function getActorUserId(req: AuthenticatedRequest): string | null {
  return req.auth?.userId?.trim() || null;
}

/**
 * Express route parameter typings may allow string[] (depending on the
 * installed Express/@types versions). Publication batch IDs must be a single
 * non-empty path segment, so narrow and validate the value before passing it
 * to service methods.
 */
function getBatchId(req: Request): string {
  const value = req.params.batchId;

  if (typeof value !== "string" || !value.trim()) {
    throw new ResultPublicationServiceError(
      "A valid publication batch ID is required.",
      400,
    );
  }

  return value.trim();
}

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof ZodError || error instanceof ResultPublicationServiceError) {
    const statusCode = error instanceof ZodError ? 400 : error.statusCode;
    return res.status(statusCode).json({
      success: false,
      message: error instanceof ZodError ? "Validation failed." : error.message,
      ...(error instanceof ZodError ? { errors: error.flatten() } : {}),
    });
  }
  return next(error);
}

export function createResultPublicationController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    async getSettings(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const scope = await resolveVerifiedScope(req);
        const data = await service.getPublicationSettings(scope);
        return res.status(200).json({ success: true, data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async updateSettings(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = updatePublicationSettingsSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid publication settings.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.updatePublicationSettings(scope, actorUserId, parsed.data);
        return res.status(200).json({ success: true, message: "Result publication settings updated.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async list(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const parsed = listPublicationBatchesSchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid publication-batch filters.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.listPublicationBatches(scope, parsed.data);
        return res.status(200).json({ success: true, data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async getById(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const batchId = getBatchId(req);
        const scope = await resolveVerifiedScope(req);
        const data = await service.getPublicationBatch(scope, batchId);
        return res.status(200).json({ success: true, data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async submitSubject(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = submitSubjectResultsSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid subject publication request.", errors: parsed.error.flatten() });
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.submitSubjectResults(scope, actorUserId, parsed.data);
        return res.status(201).json({ success: true, message: "Subject results submitted for approval.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async submitTerm(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = submitTermResultsSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid term publication request.", errors: parsed.error.flatten() });
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.submitTermResults(scope, actorUserId, parsed.data);
        return res.status(201).json({ success: true, message: "Term results submitted for approval.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async approve(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = reviewPublicationBatchSchema.safeParse(req.body ?? {});
        if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid approval request.", errors: parsed.error.flatten() });
        const scope = await resolveVerifiedScope(req);
        const data = await service.approvePublicationBatch(scope, actorUserId, getBatchId(req), parsed.data.note);
        return res.status(200).json({ success: true, message: "Result publication batch approved.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async reject(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = rejectPublicationBatchSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid rejection request.", errors: parsed.error.flatten() });
        const scope = await resolveVerifiedScope(req);
        const data = await service.rejectPublicationBatch(scope, actorUserId, getBatchId(req), parsed.data.reason);
        return res.status(200).json({ success: true, message: "Result publication batch rejected.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async publish(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const actorUserId = getActorUserId(req as AuthenticatedRequest);
        if (!actorUserId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = publishPublicationBatchSchema.safeParse(req.body ?? {});
        if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid publication request.", errors: parsed.error.flatten() });
        const scope = await resolveVerifiedScope(req);
        const data = await service.publishPublicationBatch(scope, actorUserId, getBatchId(req), parsed.data.note);
        return res.status(200).json({ success: true, message: "Approved results published successfully.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },
  };
}
