
import type { NextFunction, Request, Response } from "express";

import {
  applicableGradingConfigurationQuerySchema,
  createGradingConfigurationSchema,
  gradingConfigurationIdParamsSchema,
  listGradingConfigurationsQuerySchema,
  updateGradingConfigurationSchema,
  repairActiveGradingConfigurationPassFailSchema,
} from "./grading-configurations.schema.js";

import * as service from "./grading-configurations.service.js";

import {
  GradingConfigurationError,
  revertActiveGradingConfigurationToDraft,
} from "./grading-configurations.repository.js";

import type {
  VerifiedAcademicScope,
} from "./grading-configurations.types.js";

import {
  AcademicContextError,
} from "../academics/academic-context/academic-context.service.js";

/**
 * Verified academic scope resolver contract.
 *
 * The resolver receives the authenticated request and an optional
 * campus ID requested by the clientááááá.
 */
export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

/**
 * Resolve the authenticated user's verified school scope.
 *
 * SchoolOS authentication provides:
 * - userId
 * - membershipId
 * - schoolId
 *
 * Campus-specific access is not enabled here because the current
 * authentication context does not contain verified campus assignments.
 */
export const resolveVerifiedGradingScope: VerifiedAcademicScopeResolver =
  async (req, requestedCampusId) => {
    const auth = req.auth;

    if (
      !auth?.userId ||
      !auth.membershipId ||
      !auth.schoolId
    ) {
      throw new GradingConfigurationError(
        "A verified school membership is required.",
        401,
      );
    }

    if (requestedCampusId) {
      throw new GradingConfigurationError(
        "Campus-specific grading configuration access is not currently enabled.",
        403,
      );
    }

    return {
      schoolId: auth.schoolId,
    };
  };

/**
 * Standard unauthenticated response.
 */
function unauthenticated(res: Response) {
  return res.status(401).json({
    success: false,
    message: "Authentication required.",
  });
}

/**
 * Handle known module errors.
 * Forward unexpected errors to the global Express error handler.
 */
function handleKnownError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (
    error instanceof GradingConfigurationError ||
    error instanceof AcademicContextError
  ) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

/**
 * Grading configuration controller factory.
 */
export function createGradingConfigurationsController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    /**
     * GET /
     * List grading configurations.
     */
    async list(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const parsed =
          listGradingConfigurationsQuerySchema.safeParse(req.query);

        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid grading-configuration filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(
          req,
          parsed.data.campusId,
        );

        const data = await service.listGradingConfigurations(
          scope,
          parsed.data,
        );

        return res.status(200).json({
          success: true,
          message: "Grading configurations retrieved successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * GET /:configurationId
     * Retrieve one grading configuration.
     * Includes saved components and grade bands.
     */
    async getById(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const params =
          gradingConfigurationIdParamsSchema.safeParse(req.params);

        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req);

        const data = await service.getGradingConfiguration(
          scope,
          params.data.configurationId,
        );

        return res.status(200).json({
          success: true,
          message: "Grading configuration retrieved successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * GET /applicable
     * Retrieve the active grading configuration for an academic period.
     */
    async getApplicable(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const parsed =
          applicableGradingConfigurationQuerySchema.safeParse(req.query);

        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid academic-context filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(
          req,
          parsed.data.campusId,
        );

        const data = await service.getApplicableGradingConfiguration(
          scope,
          parsed.data,
        );

        return res.status(200).json({
          success: true,
          message: data
            ? "Applicable grading configuration retrieved successfully."
            : "No active grading configuration was found for the selected academic period.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * POST /
     * Create a grading configuration as a draft.
     */
    async create(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const parsed =
          createGradingConfigurationSchema.safeParse(req.body);

        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid grading configuration.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(
          req,
          parsed.data.campusId,
        );

        const data = await service.createGradingConfiguration(
          scope,
          parsed.data,
        );

        return res.status(201).json({
          success: true,
          message: "Grading configuration created as a draft.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * PATCH /:configurationId
     * Update an existing draft.
     */
    async update(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const params =
          gradingConfigurationIdParamsSchema.safeParse(req.params);

        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }

        const body =
          updateGradingConfigurationSchema.safeParse(req.body);

        if (!body.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid grading-configuration update.",
            errors: body.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req);

        const data = await service.updateGradingConfiguration(
          scope,
          params.data.configurationId,
          body.data,
        );

        return res.status(200).json({
          success: true,
          message: "Grading configuration updated successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * PATCH /:configurationId/pass-fail-repair
     * Fill previously NULL pass/fail metadata without changing grading rules.
     */
    async repairPassFail(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        const actorUserId = req.auth?.userId;
        if (!actorUserId) {
          return unauthenticated(res);
        }

        const params =
          gradingConfigurationIdParamsSchema.safeParse(req.params);
        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }

        const body =
          repairActiveGradingConfigurationPassFailSchema.safeParse(req.body);
        if (!body.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid pass/fail metadata repair request.",
            errors: body.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req);
        const data = await service.repairActiveGradingConfigurationPassFail(
          scope,
          params.data.configurationId,
          body.data,
          actorUserId,
        );

        return res.status(200).json({
          success: true,
          message: "Missing pass/fail metadata repaired successfully. No grading boundaries, grades, remarks or subject scores were changed.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * POST /:configurationId/activate
     * Validate and activate a draft.
     */
    async activate(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const params =
          gradingConfigurationIdParamsSchema.safeParse(req.params);

        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req);

        const data = await service.activateGradingConfiguration(
          scope,
          params.data.configurationId,
        );

        return res.status(200).json({
          success: true,
          message: "Grading configuration activated successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * POST /:configurationId/revert-to-draft
     * Safely return an unused ACTIVE configuration to DRAFT.
     */
    async revertToDraft(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const params =
          gradingConfigurationIdParamsSchema.safeParse(req.params);

        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req);
        const data = await revertActiveGradingConfigurationToDraft(
          scope,
          params.data.configurationId,
        );

        return res.status(200).json({
          success: true,
          message: "Grading configuration returned to Draft successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    /**
     * POST /:configurationId/archive
     * Archive a grading configuration.
     */
    async archive(
      req: Request,
      res: Response,
      next: NextFunction,
    ) {
      try {
        if (!req.auth) {
          return unauthenticated(res);
        }

        const params =
          gradingConfigurationIdParamsSchema.safeParse(req.params);

        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req);

        const data = await service.archiveGradingConfiguration(
          scope,
          params.data.configurationId,
        );

        return res.status(200).json({
          success: true,
          message: "Grading configuration archived successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },
  };
}
