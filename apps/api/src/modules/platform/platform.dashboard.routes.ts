import { Router } from "express";
import { authenticatePlatform } from "../../middleware/platform-authenticate.js";
import { requirePlatformRole } from "../../middleware/platform-role.js";
import { getPlatformDashboardController } from "./platform.controller.js";

const router = Router();

router.use(authenticatePlatform);

router.get(
  "/summary",
  requirePlatformRole("PLATFORM_SUPPORT"),
  getPlatformDashboardController,
);

export default router;
