import { Router, type RequestHandler } from "express";
import {
  createResultAmendmentController,
  type VerifiedAcademicScopeResolver,
} from "./result-amendments.controller.js";

/**
 * Mount behind authentication. Inject real, school-scoped permission guards.
 * The review permission must be stronger than the request permission.
 */
export function createResultAmendmentRouter(
  requireViewPermission: RequestHandler,
  requireRequestPermission: RequestHandler,
  requireReviewPermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createResultAmendmentController(resolveVerifiedScope);

  router.get("/", requireViewPermission, controller.list);
  router.get("/:amendmentId", requireViewPermission, controller.getById);
  router.post("/subject-results/:subjectResultId", requireRequestPermission, controller.requestSubject);
  router.post("/:amendmentId/approve", requireReviewPermission, controller.approve);
  router.post("/:amendmentId/reject", requireReviewPermission, controller.reject);

  return router;
}
