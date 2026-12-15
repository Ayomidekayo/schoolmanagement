import { Router, type RequestHandler } from "express";
import {
  createResultCalculationController,
  type VerifiedAcademicScopeResolver,
} from "./result-calculation.controller.js";

/**
 * Mount behind authentication. The permission guard must authorize result
 * calculation for the current school membership; campus scope is resolved by
 * the injected backend verifier and never trusted from the request body.
 */
export function createResultCalculationRouter(
  requireManagePermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
) {
  const router = Router();
  const controller = createResultCalculationController(resolveVerifiedScope);

  router.post("/subjects/calculate", requireManagePermission, controller.calculateSubject);
  router.post("/terms/calculate", requireManagePermission, controller.calculateTerm);

  return router;
}