import type { NextFunction, Request, Response } from "express";
import {
  currentAcademicContextQuerySchema,
  listAcademicSessionsQuerySchema,
  listAcademicTermsParamsSchema,
  listAcademicTermsQuerySchema,
} from "./academic-context.schema.js";
import {
  AcademicContextError,
  listAccessibleAcademicSessions,
  listTermsForAcademicSession,
  resolveAcademicContext,
} from "./academic-context.service.js";

/**
 * Implement this adapter using the application's real authentication and
 * membership-campus-assignment logic. requestedCampusId is untrusted input.
 */
export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<{ schoolId: string; campusId?: string }>;

function respondWithError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof AcademicContextError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
  return next(error);
}

export function createAcademicContextController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  return {
    async listSessions(req: Request, res: Response, next: NextFunction) {
      try {
        const parsed = listAcademicSessionsQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid academic-session filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await listAccessibleAcademicSessions({
          schoolId: scope.schoolId,
          campusId: scope.campusId,
          search: parsed.data.search,
          page: parsed.data.page,
          pageSize: parsed.data.pageSize,
        });

        return res.status(200).json({
          success: true,
          message: "Academic sessions retrieved successfully.",
          data,
        });
      } catch (error) {
        return respondWithError(error, res, next);
      }
    },

    async listTerms(req: Request, res: Response, next: NextFunction) {
      try {
        const params = listAcademicTermsParamsSchema.safeParse(req.params);
        if (!params.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid academic-session identifier.",
            errors: params.error.flatten(),
          });
        }

        const query = listAcademicTermsQuerySchema.safeParse(req.query);
        if (!query.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid campus filter.",
            errors: query.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, query.data.campusId);
        const data = await listTermsForAcademicSession({
          schoolId: scope.schoolId,
          campusId: scope.campusId,
          academicSessionId: params.data.academicSessionId,
        });

        return res.status(200).json({
          success: true,
          message: "Academic terms retrieved successfully.",
          data,
        });
      } catch (error) {
        return respondWithError(error, res, next);
      }
    },

    async getCurrent(req: Request, res: Response, next: NextFunction) {
      try {
        const query = currentAcademicContextQuerySchema.safeParse(req.query);
        if (!query.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid current academic-context filters.",
            errors: query.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, query.data.campusId);
        const data = await resolveAcademicContext({
          schoolId: scope.schoolId,
          campusId: scope.campusId,
          requireTerm: query.data.requireTerm,
        });

        return res.status(200).json({
          success: true,
          message: "Current academic context retrieved successfully.",
          data,
        });
      } catch (error) {
        return respondWithError(error, res, next);
      }
    },
  };
}
