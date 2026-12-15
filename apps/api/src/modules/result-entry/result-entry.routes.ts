import { Router, type RequestHandler } from "express";
import { VerifiedAcademicScopeResolver } from "../grading-configurations/grading-configurations.controller.js";
import { createResultEntryController } from "./result-entry.controller.js";


/**
 * Mount behind normal authentication. The supplied resolver must derive the
 * school and campus scope from the authenticated membership, not trust the
 * requested campus ID from the browser.
 */
export function createResultEntryRouter(
  requireViewPermission: RequestHandler,
  requireManagePermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createResultEntryController(resolveVerifiedScope);

  router.get("/entry-sheet", requireViewPermission, controller.getEntrySheet);
  router.put("/entry-sheet", requireManagePermission, controller.saveEntrySheet);
  router.post("/entry-sheet/synchronize", requireManagePermission, controller.synchronize);

  return router;
}
