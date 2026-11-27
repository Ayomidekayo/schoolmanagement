import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { verifyEmailController } from "./auth.controller.js";
import { resendEmailVerificationController } from "./email-verification.controller.js";

const router = Router();

router.get("/verify", verifyEmailController);
router.post("/resend", authenticate, resendEmailVerificationController);

export default router;
