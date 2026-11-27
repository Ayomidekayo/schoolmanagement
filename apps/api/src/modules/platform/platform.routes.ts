import { Router } from "express";

import dashboardRoutes from "./platform.dashboard.routes.js";
import schoolRoutes from "./schools/platform-school.routes.js";

const router = Router();

router.use("/dashboard", dashboardRoutes);
router.use("/schools", schoolRoutes);

export default router;