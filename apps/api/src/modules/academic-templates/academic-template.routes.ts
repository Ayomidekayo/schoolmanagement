
import { Router } from "express";

import {
  getAcademicTemplatesController,
  getAcademicTemplateByCodeController,
  createAcademicTemplateController,
} from "./academic-template.controller.js";

import { validateBody } from "../../middleware/validate.js";

// Use dedicated Platform authentication.


import {
  requirePlatformRole,
} from "../../types/rbac.middleware.js";

import {
  createAcademicTemplateSchema,
} from "./academic-template.schema.js";
import { authenticatePlatform } from "../../middleware/platform-authenticate.js";

const router = Router();

/**
 * PUBLIC ROUTES
 *
 * School registration and onboarding need to retrieve
 * available academic templates without school login.
 */

// GET /api/v1/academic-templates
router.get(
  "/",
  getAcademicTemplatesController,
);

// GET /api/v1/academic-templates/:code
router.get(
  "/:code",
  getAcademicTemplateByCodeController,
);

/**
 * PLATFORM ADMINISTRATION
 *
 * Academic templates are global SchoolOS configuration.
 * Only authorized platform administrators can create them.
 */

// POST /api/v1/academic-templates
router.post(
  "/",
  authenticatePlatform,
  requirePlatformRole("PLATFORM_ADMIN"),
  validateBody(createAcademicTemplateSchema),
  createAcademicTemplateController,
);

export default router;