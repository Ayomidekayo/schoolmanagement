import { Router, type RequestHandler } from "express";
import type { ZodType } from "zod";

import {
  createFeeStructureSchema,
  listFeeStructuresQuerySchema,
  updateFeeStructureSchema,
} from "./fee-structures.schema.js";
import {
  archiveFeeStructure,
  createFeeStructure,
  createFeeStructureRevision,
  getFeeStructureHistory,
  getFeeStructure,
  listFeeStructures,
  previewFeeStructure,
  publishFeeStructure,
  updateFeeStructure,
} from "./fee-structures.controller.js";

/**
 * Inject the project's existing middleware. This avoids hard-coding local
 * middleware paths and ensures finance routes use the same auth stack.
 */
export interface FeeStructureRouterMiddleware {
  authenticate: RequestHandler;
  requirePermission: (permissionName: string) => RequestHandler;
  validateBody: (schema: ZodType) => RequestHandler;
  validateQuery: (schema: ZodType) => RequestHandler;
}

export function createFeeStructuresRouter(
  middleware: FeeStructureRouterMiddleware,
): Router {
  const router = Router();

  router.get(
    "/",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    middleware.validateQuery(listFeeStructuresQuerySchema),
    listFeeStructures,
  );

  router.get(
    "/:id/preview",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    previewFeeStructure,
  );

  router.get(
    "/:id/history",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    getFeeStructureHistory,
  );

  router.post(
    "/:id/revisions",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    createFeeStructureRevision,
  );

  router.get(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.VIEW"),
    getFeeStructure,
  );

  router.post(
    "/",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    middleware.validateBody(createFeeStructureSchema),
    createFeeStructure,
  );

  router.patch(
    "/:id",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    middleware.validateBody(updateFeeStructureSchema),
    updateFeeStructure,
  );

  router.post(
    "/:id/publish",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    publishFeeStructure,
  );

  router.post(
    "/:id/archive",
    middleware.authenticate,
    middleware.requirePermission("SCHOOL.FINANCE.FEES.MANAGE"),
    archiveFeeStructure,
  );

  return router;
}
