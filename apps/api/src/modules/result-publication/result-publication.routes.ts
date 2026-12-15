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
  router.get("/:batchId", requireViewPermission, controller.getById);
  router.post("/subjects/submit", requireSubmitPermission, controller.submitSubject);
  router.post("/terms/submit", requireSubmitPermission, controller.submitTerm);
  router.post("/:batchId/approve", requireApprovePermission, controller.approve);
  router.post("/:batchId/reject", requireApprovePermission, controller.reject);
  router.post("/:batchId/publish", requirePublishPermission, controller.publish);

  return router;
}
