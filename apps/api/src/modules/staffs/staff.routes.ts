import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../middleware/requirePermission.js";

import {
  createStaff,
  listStaff,
  getStaff,
  updateStaff,
  deleteStaff,
  lookupStaff,
} from "./staff.controller.js";

const router = Router();

router.use(authenticate);

/**
 * GET /api/v1/staff/lookup
 * Staff lookup for invitations and selection flows.
 */
router.get(
  "/lookup",
  requirePermission("SCHOOL.STAFF.VIEW"),
  lookupStaff,
);

/**
 * GET /api/v1/staff
 * List school staff.
 */
router.get(
  "/",
  requirePermission("SCHOOL.STAFF.VIEW"),
  listStaff,
);

/**
 * POST /api/v1/staff
 * Create a staff profile.
 */
router.post(
  "/",
  requirePermission("SCHOOL.STAFF.CREATE"),
  createStaff,
);

/**
 * GET /api/v1/staff/:id
 * Retrieve an individual staff profile.
 */
router.get(
  "/:id",
  requirePermission("SCHOOL.STAFF.VIEW"),
  getStaff,
);

/**
 * PATCH /api/v1/staff/:id
 * Update a staff profile.
 */
router.patch(
  "/:id",
  requirePermission("SCHOOL.STAFF.UPDATE"),
  updateStaff,
);

/**
 * DELETE /api/v1/staff/:id
 * Archive a staff profile.
 *
 * Preserve historical references to staff records.
 */
router.delete(
  "/:id",
  requirePermission("SCHOOL.STAFF.ARCHIVE"),
  deleteStaff,
);

export default router;