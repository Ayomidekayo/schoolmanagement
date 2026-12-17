import { Router, type RequestHandler } from "express";
import {
  createResultCalculationController,
  type VerifiedAcademicScopeResolver,
} from "./result-calculation.controller.js";

export function createResultCalculationRouter(
  requireManagePermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createResultCalculationController(resolveVerifiedScope);

  router.post("/subjects/calculate", requireManagePermission, controller.calculateSubject);
  router.post("/terms/calculate", requireManagePermission, controller.calculateTerm);
  router.post(
    "/configuration-migration/preview",
    requireManagePermission,
    controller.previewConfigurationMigration,
  );
  router.post(
    "/configuration-migration/execute",
    requireManagePermission,
    controller.executeConfigurationMigration,
  );

  return router;
}
