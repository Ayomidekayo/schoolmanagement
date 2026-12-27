import { Router } from "express";

import {
  bulkEnrollStudentsController,
  changeEnrollmentController,
  createEnrollmentController,
  deactivateEnrollmentController,
  getEnrollmentByIdController,
  getEnrollmentsController,
  updateEnrollmentController,
} from "./enrollment.controller.js";

import {
  bulkEnrollStudentsSchema,
  changeEnrollmentSchema,
  createEnrollmentSchema,
  enrollmentListQuerySchema,
  updateEnrollmentSchema,
} from "./enrollment.schema.js";

import { authenticate } from "../../../middleware/auth.middleware.js";
import { validateBody, validateQuery } from "../../../middleware/validate.js";
import { requirePermission } from "../../../middleware/requirePermission.js";
import { getProgramsForClassController } from "../../academics/program/program.controller.js";

const router = Router();

router.use(authenticate);

// Existing program lookup route retained for compatibility.
router.get(
  "/by-class/:classId",
  requirePermission("SCHOOL.ACADEMICS.VIEW"),
  getProgramsForClassController,
);

router.get(
  "/",
  requirePermission("SCHOOL.ENROLLMENTS.VIEW"),
  validateQuery(enrollmentListQuerySchema),
  getEnrollmentsController,
);

router.post(
  "/",
  requirePermission("SCHOOL.ENROLLMENTS.CREATE"),
  validateBody(createEnrollmentSchema),
  createEnrollmentController,
);

/**
 * Carries selected students from the preceding period into the current period.
 * This route must remain above any broad POST parameter route if one is added.
 */
router.post(
  "/bulk",
  requirePermission("SCHOOL.ENROLLMENTS.CREATE"),
  validateBody(bulkEnrollStudentsSchema),
  bulkEnrollStudentsController,
);

router.get(
  "/:id",
  requirePermission("SCHOOL.ENROLLMENTS.VIEW"),
  getEnrollmentByIdController,
);

router.patch(
  "/:id",
  requirePermission("SCHOOL.ENROLLMENTS.UPDATE"),
  validateBody(updateEnrollmentSchema),
  updateEnrollmentController,
);

router.patch(
  "/:id/deactivate",
  requirePermission("SCHOOL.ENROLLMENTS.WITHDRAW"),
  deactivateEnrollmentController,
);

router.patch(
  "/:id/change-placement",
  requirePermission("SCHOOL.ENROLLMENTS.TRANSFER"),
  validateBody(changeEnrollmentSchema),
  changeEnrollmentController,
);

export default router;
