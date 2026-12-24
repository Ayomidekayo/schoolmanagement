import { Router, type RequestHandler } from "express";
import {
  createGradingConfigurationsController,
  type VerifiedAcademicScopeResolver,
} from "./grading-configurations.controller.js";

/**
 * Permission middleware, authentication and verified campus-scope resolution
 * are injected from the existing SchoolOS authorization system.
 */
export function createGradingConfigurationsRouter(
  requireViewPermission: RequestHandler,
  requireManagePermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createGradingConfigurationsController(resolveVerifiedScope);

  router.get("/", requireViewPermission, controller.list);
  router.get("/applicable", requireViewPermission, controller.getApplicable);
  router.get("/:configurationId", requireViewPermission, controller.getById);

  router.post("/", requireManagePermission, controller.create);
  router.patch("/:configurationId", requireManagePermission, controller.update);
  router.patch("/:configurationId/pass-fail-repair", requireManagePermission, controller.repairPassFail);
  router.post("/:configurationId/activate", requireManagePermission, controller.activate);
  router.post("/:configurationId/archive", requireManagePermission, controller.archive);

  return router;
}
