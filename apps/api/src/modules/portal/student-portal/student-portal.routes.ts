import { Router } from "express";

import * as controller from "./student-portal.controller.js";
import { authenticate } from "../../../middleware/auth.middleware.js";
import { getMyStudentResultsController } from "./result/student-portal.results.controller.js";
import { getMyStudentTimetableController } from "./student-portal.controller.js";

const router = Router();

// The router is also mounted below /api/v1, but authentication is enforced here
// so every student self-service endpoint is protected independently.
router.use(authenticate);

router.get("/me", controller.getMyStudentProfileController);
router.get("/dashboard", controller.getMyStudentDashboardController);
router.get("/enrollments", controller.listMyStudentEnrollmentsController);
router.get("/attendance", controller.getMyStudentAttendanceController);
router.get("/timetable", controller.getMyStudentTimetableController);
router.get("/timetable", getMyStudentTimetableController);
router.get("/results", getMyStudentResultsController);
export default router;
