import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";

import { lookupRoles } from "./role.controller.js";
import { requirePermission } from "../../middleware/requirePermission.js";

const router = Router();

router.get(
  "/lookup",
  authenticate,
  requirePermission("SCHOOL.STAFF.VIEW"),
  lookupRoles,
);

export default router;