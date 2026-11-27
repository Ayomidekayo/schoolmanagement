import { Router } from "express";

import {
  getProfilePhotoUploadSignatureController,
  removeProfilePhotoController,
  updateProfilePhotoController,
} from "./profile.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post(
  "/me/profile-photo/signature",
  getProfilePhotoUploadSignatureController,
);

router.patch(
  "/me/profile-photo",
  updateProfilePhotoController,
);

router.delete(
  "/me/profile-photo",
  removeProfilePhotoController,
);

export default router;