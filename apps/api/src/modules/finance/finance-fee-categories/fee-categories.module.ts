import { Router, type RequestHandler } from "express";
import type { ZodType } from "zod";

import {
  createFeeCategorySchema,
  listFeeCategoriesQuerySchema,
  updateFeeCategorySchema,
} from "./fee-categories.schema.js";
import {
  createFeeCategory,
  getFeeCategory,
  listFeeCategories,
  removeFeeCategory,
  updateFeeCategory,
} from "./fee-categories.controller.js";

/**
 * Middleware is injected so this feature does not assume filenames for the
 * project's existing auth/permission/validation middleware.
 *
 * Wire this factory using the existing authenticate, requirePermission,
 * validateBody and validateQuery functions from your middleware directory.
 */
export interface FeeCategoryRouterMiddleware {
  authenticate: RequestHandler;
  requirePermission: (permissionName: string) => RequestHandler;
  validateBody: (schema: ZodType) => RequestHandler;
  validateQuery: (schema: ZodType) => RequestHandler;
}

export function createFeeCategoriesRouter(
  middleware: FeeCategoryRouterMiddleware,
): Router {
  const router = Router();

  router.get(
    "/",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    middleware.validateQuery(listFeeCategoriesQuerySchema),
    listFeeCategories,
  );

  router.get(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    getFeeCategory,
  );

  router.post(
    "/",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    middleware.validateBody(createFeeCategorySchema),
    createFeeCategory,
  );

  router.patch(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    middleware.validateBody(updateFeeCategorySchema),
    updateFeeCategory,
  );

  router.delete(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    removeFeeCategory,
  );

  return router;
}
