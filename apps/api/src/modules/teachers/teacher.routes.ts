import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../middleware/requirePermission.js";

import {
  listTeachers,
  getTeacher,
  lookupTeachers,
} from "./teacher.controller.js";

const router = Router();

router.use(authenticate);

/**
 * Teacher lookup
 *
 * Used by assignment/person-selection
 * workflows.
 */
router.get(
  "/lookup",
  requirePermission("SCHOOL.STAFF.VIEW"),
  lookupTeachers,
);

/**
 * Teacher directory
 */
router.get(
  "/",
  requirePermission("SCHOOL.STAFF.VIEW"),
  listTeachers,
);

/**
 * Teacher profile
 */
router.get(
  "/:id",
  requirePermission("SCHOOL.STAFF.VIEW"),
  getTeacher,
);

export default router;