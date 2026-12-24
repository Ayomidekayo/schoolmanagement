import { Router, type RequestHandler } from "express";
import type { ZodType } from "zod";

import {
  createFeeItemSchema,
  listFeeItemsQuerySchema,
  updateFeeItemSchema,
} from "./fee-items.schema.js";
import {
  createFeeItem,
  getFeeItem,
  listFeeItems,
  removeFeeItem,
  updateFeeItem,
} from "./fee-items.controller.js";

/**
 * Middleware is injected so this feature uses the project's existing
 * authentication, permission and Zod validation middleware.
 */
export interface FeeItemRouterMiddleware {
  authenticate: RequestHandler;
  requirePermission: (permissionName: string) => RequestHandler;
  validateBody: (schema: ZodType) => RequestHandler;
  validateQuery: (schema: ZodType) => RequestHandler;
}

export function createFeeItemsRouter(
  middleware: FeeItemRouterMiddleware,
): Router {
  const router = Router();

  router.get(
    "/",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    middleware.validateQuery(listFeeItemsQuerySchema),
    listFeeItems,
  );

  router.get(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    getFeeItem,
  );

  router.post(
    "/",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    middleware.validateBody(createFeeItemSchema),
    createFeeItem,
  );

  router.patch(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    middleware.validateBody(updateFeeItemSchema),
    updateFeeItem,
  );

  router.delete(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    removeFeeItem,
  );

  return router;
}
