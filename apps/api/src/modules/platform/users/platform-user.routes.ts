import { Router } from "express";
import { authenticatePlatform } from "../../../middleware/platform-authenticate.js";
import { requirePlatformRole } from "../../../middleware/platform-role.js";
import { listPlatformUsersController } from "./platform-user.controller.js";

const router = Router();

router.use(authenticatePlatform);

router.get(
  "/",
  requirePlatformRole("PLATFORM_ADMIN"),
  listPlatformUsersController,
);

export default router;
