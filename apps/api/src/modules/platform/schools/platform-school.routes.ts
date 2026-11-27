import { Router } from "express";
import { authenticatePlatform } from "../../../middleware/platform-authenticate.js";
import { requirePlatformRole } from "../../../middleware/platform-role.js";
import {
  getPlatformSchoolController,
  listPlatformSchoolsController,
} from "./platform-school.controller.js";

const router = Router();

router.use(authenticatePlatform);

router.get(
  "/",
  requirePlatformRole("PLATFORM_SUPPORT"),
  listPlatformSchoolsController,
);

router.get(
  "/:id",
  requirePlatformRole("PLATFORM_SUPPORT"),
  getPlatformSchoolController,
);

export default router;
