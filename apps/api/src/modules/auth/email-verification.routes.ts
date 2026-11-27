import { Router } from "express";
import {
  resendVerificationController,
  verifyEmailController,
} from "./email-verification.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.get("/verify", verifyEmailController);
router.post("/resend", authenticate, resendVerificationController);

export default router;
