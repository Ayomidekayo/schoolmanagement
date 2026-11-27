import { Router } from "express";

import {
  createClassSubjectController,
  deactivateClassSubjectController,
  getClassSubjectByIdController,
  getClassSubjectsController,
  reactivateClassSubjectController,
  updateClassSubjectController,
} from "./class-subject.controller.js";

import { authenticate } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../middleware/requirePermission.js";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  requirePermission("SCHOOL.CLASSES.VIEW"),
  getClassSubjectsController,
);

router.post(
  "/",
  requirePermission("SCHOOL.CLASSES.MANAGE"),
  createClassSubjectController,
);

router.get(
  "/:id",
  requirePermission("SCHOOL.CLASSES.VIEW"),
  getClassSubjectByIdController,
);

router.patch(
  "/:id",
  requirePermission("SCHOOL.CLASSES.MANAGE"),
  updateClassSubjectController,
);

router.patch(
  "/:id/deactivate",
  requirePermission("SCHOOL.CLASSES.MANAGE"),
  deactivateClassSubjectController,
);

router.patch(
  "/:id/reactivate",
  requirePermission("SCHOOL.CLASSES.MANAGE"),
  reactivateClassSubjectController,
);

export default router;