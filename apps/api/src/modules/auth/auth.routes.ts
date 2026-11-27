import { Router } from "express";

import {
  loginController,
  meController,
  registerSchoolController,
  verifyEmailController,
} from "./auth.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { resendEmailVerificationController } from "./email-verification.controller.js";

const router = Router();

router.post("/register", registerSchoolController);
router.post("/verify-email", verifyEmailController);
router.post("/login", loginController);
router.get(
  "/me",
  authenticate,
  meController,
);
router.post(
  "/resend-verification",
  resendEmailVerificationController,
);

export default router;
