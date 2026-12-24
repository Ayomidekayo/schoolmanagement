import { Router, type RequestHandler } from "express";
import {
  createResultPublicationController,
  type VerifiedAcademicScopeResolver,
} from "./result-publication.controller.js";

/**
 * Mount behind authentication. Inject the application's actual school-level
 * permission guards and verified campus-scope resolver.
 */
export function createResultPublicationRouter(
  requireViewPermission: RequestHandler,
  requireSubmitPermission: RequestHandler,
  requireApprovePermission: RequestHandler,
  requirePublishPermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createResultPublicationController(resolveVerifiedScope);

  router.get("/", requireViewPermission, controller.list);
  router.get("/settings", requireViewPermission, controller.getSettings);
  router.patch("/settings", requirePublishPermission, controller.updateSettings);
  router.get("/:batchId", requireViewPermission, controller.getById);
  // New publication batches are class-and-term scoped. Subject-level submission
  // is intentionally no longer exposed; historical subject batches remain reviewable.
  router.post("/terms/submit", requireSubmitPermission, controller.submitTerm);
  router.post("/:batchId/approve", requireApprovePermission, controller.approve);
  router.post("/:batchId/reject", requireApprovePermission, controller.reject);
  router.post("/:batchId/publish", requirePublishPermission, controller.publish);

  return router;
}
