import { Router } from "express";

import { getDashboardOverviewController } from "./dashboard.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/overview",
  authenticate,
  getDashboardOverviewController,
);

export default router;