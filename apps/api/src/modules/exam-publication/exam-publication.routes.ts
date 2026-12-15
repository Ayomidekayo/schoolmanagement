
import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";

import * as controller from "./exam-publication.controller.js";

import {
  publishExamSubjectsController,
  republishExamSubjectsController,
  withdrawExamSubjectsController,
} from "./exam-publication.controller.js";

const router = Router();

/**
 * All publication routes require an authenticated school member.
 */
router.use(authenticate);

/**
 * ============================================================
 * EXAMINATION PUBLICATION POLICY
 * ============================================================
 */

router.get(
  "/policy",
  controller.readExamPublicationPolicyController,
);

router.patch(
  "/policy",
  controller.updateExamPublicationPolicyController,
);

/**
 * ============================================================
 * EXAMINATION PUBLICATION HISTORY
 * ============================================================
 */

router.get(
  "/:examId/history",
  controller.listExamPublicationHistoryController,
);

/**
 * ============================================================
 * INDIVIDUAL SUBJECT PAPER PUBLICATION
 * ============================================================
 */

// Publish one subject, selected subjects, or all unpublished subjects.
router.post(
  "/:examId/subjects/publish",
  publishExamSubjectsController,
);

// Withdraw one subject, selected subjects, or all published subjects.
router.post(
  "/:examId/subjects/withdraw",
  withdrawExamSubjectsController,
);

// Republish one subject, selected subjects, or all withdrawn subjects.
router.post(
  "/:examId/subjects/republish",
  republishExamSubjectsController,
);

/**
 * ============================================================
 * WHOLE EXAMINATION PUBLICATION
 * ============================================================
 */

// Publish all eligible subject papers.
router.post(
  "/:examId/publish",
  controller.publishExamController,
);

// Withdraw the entire examination.
router.post(
  "/:examId/withdraw",
  controller.withdrawExamController,
);

// Republish the entire examination.
router.post(
  "/:examId/republish",
  controller.republishExamController,
);

// Return the entire examination to draft.
router.post(
  "/:examId/return-to-draft",
  controller.returnExamToDraftController,
);

/**
 * ============================================================
 * EXAMINATION REVISIONS
 * ============================================================
 */

router.post(
  "/:examId/revisions",
  controller.createDraftRevisionController,
);

export default router;
