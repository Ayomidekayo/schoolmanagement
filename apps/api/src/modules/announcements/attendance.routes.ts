import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { getClassAttendanceSummaryController, getStudentAttendanceSummaryController } from "./attendance.controller";


const router = Router()

router.use(authenticate)
router.get(
  "/students/:id/summary",
  getStudentAttendanceSummaryController,
);

router.get(
  "/sections/:id/summary",
  getClassAttendanceSummaryController,
);