import type { NextFunction, Request, Response } from "express";
import {
  applicableGradingConfigurationQuerySchema,
  createGradingConfigurationSchema,
  gradingConfigurationIdParamsSchema,
  listGradingConfigurationsQuerySchema,
  updateGradingConfigurationSchema,
} from "./grading-configurations.schema.js";
import * as service from "./grading-configurations.service.js";
import { GradingConfigurationError } from "./grading-configurations.repository.js";

import type { VerifiedAcademicScope } from "./grading-configurations.types.js";
import { AcademicContextError } from "../academics/academic-context/academic-context.service.js";

export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

function unauthenticated(res: Response) {
  return res.status(401).json({ success: false, message: "Authentication required." });
}

function handleKnownError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof GradingConfigurationError || error instanceof AcademicContextError) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }
  return next(error);
}

export function createGradingConfigurationsController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    async list(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const parsed = listGradingConfigurationsQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid grading-configuration filters.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.listGradingConfigurations(scope, parsed.data);
        return res.status(200).json({
          success: true,
          message: "Grading configurations retrieved successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    async getById(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const params = gradingConfigurationIdParamsSchema.safeParse(req.params);
        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.getGradingConfiguration(scope, params.data.configurationId);
        return res.status(200).json({
          success: true,
          message: "Grading configuration retrieved successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    async getApplicable(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const parsed = applicableGradingConfigurationQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid academic-context filters.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.getApplicableGradingConfiguration(scope, parsed.data);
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

    async create(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const parsed = createGradingConfigurationSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid grading configuration.",
            errors: parsed.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.createGradingConfiguration(scope, parsed.data);
        return res.status(201).json({
          success: true,
          message: "Grading configuration created as a draft.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const params = gradingConfigurationIdParamsSchema.safeParse(req.params);
        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }
        const body = updateGradingConfigurationSchema.safeParse(req.body);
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

    async activate(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const params = gradingConfigurationIdParamsSchema.safeParse(req.params);
        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.activateGradingConfiguration(scope, params.data.configurationId);
        return res.status(200).json({
          success: true,
          message: "Grading configuration activated successfully.",
          data,
        });
      } catch (error) {
        return handleKnownError(error, res, next);
      }
    },

    async archive(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return unauthenticated(res);
        const params = gradingConfigurationIdParamsSchema.safeParse(req.params);
        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid configuration identifier.",
            errors: params.error.flatten(),
          });
        }
        const scope = await resolveVerifiedScope(req);
        const data = await service.archiveGradingConfiguration(scope, params.data.configurationId);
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
