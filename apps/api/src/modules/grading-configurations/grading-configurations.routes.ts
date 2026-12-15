import { Router, type RequestHandler } from "express";
import * as controller from "./grading-configurations.controller.js";

export function createGradingConfigurationsRouter(
  requireViewPermission: RequestHandler,
  requireManagePermission: RequestHandler,
  resolveVerifiedScope: Parameters<
    typeof controller.createGradingConfigurationsController
  >[0],
) {
  const router = Router();

  // Create the controller handlers using the existing verified-scope resolver.
  const handlers =
    controller.createGradingConfigurationsController(resolveVerifiedScope);

  // Read operations
  router.get("/", requireViewPermission, handlers.list);
  router.get("/applicable", requireViewPermission, handlers.getApplicable);
  router.get("/:configurationId", requireViewPermission, handlers.getById);

  // Write operations
  router.post("/", requireManagePermission, handlers.create);
  router.patch("/:configurationId", requireManagePermission, handlers.update);
  router.post(
    "/:configurationId/activate",
    requireManagePermission,
    handlers.activate,
  );
  router.post(
    "/:configurationId/archive",
    requireManagePermission,
    handlers.archive,
  );

  return router;
}