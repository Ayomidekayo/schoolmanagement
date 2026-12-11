import { Router, type RequestHandler } from "express";
import * as controller from "./grading-configurations.controller.js";

/**
 * Pass the existing SchoolOS permission middleware into this router.
 * The application should also apply its normal authentication middleware.
 * Do not mount these endpoints without the appropriate school permission checks.
 */
export function createGradingConfigurationsRouter(
  requireViewPermission: RequestHandler,
  requireManagePermission: RequestHandler,
) {
  const router = Router();

  router.get("/", requireViewPermission, controller.listGradingConfigurationsController);
  router.get("/applicable", requireViewPermission, controller.getApplicableGradingConfigurationController);
  router.get("/:configurationId", requireViewPermission, controller.getGradingConfigurationController);

  router.post("/", requireManagePermission, controller.createGradingConfigurationController);
  router.patch("/:configurationId", requireManagePermission, controller.updateGradingConfigurationController);
  router.post("/:configurationId/activate", requireManagePermission, controller.activateGradingConfigurationController);
  router.post("/:configurationId/archive", requireManagePermission, controller.archiveGradingConfigurationController);

  return router;
}
