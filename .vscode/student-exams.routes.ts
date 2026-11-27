import { Router } from "express";
import * as controller from "./student-exams.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

/** Mount behind the authenticated /api/v1 route tree. */
const router = Router();
router.use(authenticate);
router.get("/", controller.listAvailableStudentExamsController);
router.post("/:examId/subjects/:examSubjectId/start", controller.startStudentAttemptController);
router.get("/attempts/:attemptId", controller.getStudentAttemptController);
router.patch("/attempts/:attemptId/answers/:questionId", controller.saveStudentAnswerController);
router.post("/attempts/:attemptId/submit", controller.submitStudentAttemptController);

export default router;
