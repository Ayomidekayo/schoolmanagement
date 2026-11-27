import { Router } from "express";
import { authenticatePlatform } from "../../../middleware/platform-authenticate.js";
import { requirePlatformRole } from "../../../middleware/platform-role.js";
import { listSubscriptionPlansController } from "./platform-plan.controller.js";

const router = Router();

router.use(authenticatePlatform);

router.get(
  "/",
  requirePlatformRole("PLATFORM_SUPPORT"),
  listSubscriptionPlansController,
);

export default router;
