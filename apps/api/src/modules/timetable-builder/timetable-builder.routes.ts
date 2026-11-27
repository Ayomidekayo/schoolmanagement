import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../middleware/requirePermission.js";

import * as controller from "./timetable-builder.controller.js";

const router = Router();

router.use(authenticate);

const canView = requirePermission("SCHOOL.TIMETABLE.VIEW");
const canManage = requirePermission("SCHOOL.TIMETABLE.MANAGE");
const canPublish = requirePermission("SCHOOL.TIMETABLE.PUBLISH");

// Builder options include automatically resolved current academic context.
router.get("/builder/options", canView, controller.getBuilderOptionsController);

// Keep /current before /:scheduleId so Express does not treat "current" as an ID.
router.get("/schedules/current", canView, controller.getCurrentTimetableController);

// Create the first draft. A published timetable returns a structured 409.
router.post("/schedules", canManage, controller.openTimetableController);

router.get("/schedules/:scheduleId", canView, controller.getTimetableController);

// Explicitly create a new editable revision from a published timetable.
router.post(
  "/schedules/:scheduleId/revisions",
  canManage,
  controller.createTimetableRevisionController,
);

// Archive a published timetable after the UI has confirmed the action.
router.post(
  "/schedules/:scheduleId/archive",
  canPublish,
  controller.archiveTimetableController,
);

router.post("/schedules/:scheduleId/entries", canManage, controller.addEntryController);
router.patch("/schedules/:scheduleId/entries/:entryId", canManage, controller.updateEntryController);
router.delete("/schedules/:scheduleId/entries/:entryId", canManage, controller.deleteEntryController);
router.post("/schedules/:scheduleId/publish", canPublish, controller.publishTimetableController);
// Add these route registrations to the existing timetable router:
router.get(
  "/current",
  requirePermission("SCHOOL.TIMETABLE.VIEW"),
  controller.getCurrentTimetableController,
);

router.post(
  "/schedules/:scheduleId/revisions",
  requirePermission("SCHOOL.TIMETABLE.MANAGE"),
  controller.createTimetableRevisionController,
);
export default router;
