import { Router, type RequestHandler } from "express";
import {
  createAcademicContextController,
  type VerifiedAcademicScopeResolver,
} from "./academic-context.controller.js";

/**
 * Permission middleware and campus-scope resolution are injected so this
 * module does not invent permission names or assume an auth payload shape.
 */
export function createAcademicContextRouter(
  requireViewPermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createAcademicContextController(resolveVerifiedScope);

  router.get("/sessions", requireViewPermission, controller.listSessions);
  router.get("/sessions/:academicSessionId/terms", requireViewPermission, controller.listTerms);
  router.get("/current", requireViewPermission, controller.getCurrent);

  return router;
}
