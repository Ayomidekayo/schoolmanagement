// import { Router } from "express";
// import { authenticate } from "../../../middleware/auth.middleware.js";
// import { requirePermission } from "../../../middleware/requirePermission.js";
// import { createTeachingAssignment, deleteTeachingAssignment, getTeachingAssignment, listTeachingAssignments, updateTeachingAssignment } from "./teaching-assignment.conroller.js";


// const router = Router();

// router.use(authenticate);

// /**
//  * List assignments
//  */
// router.get(
//   "/",
//   requirePermission(
//     "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//   ),
//   listTeachingAssignments,
// );

// /**
//  * Create assignment
//  */
// router.post(
//   "/",
//   requirePermission(
//     "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",
//   ),
//   createTeachingAssignment,
// );

// /**
//  * Get one assignment
//  */
// router.get(
//   "/:id",
//   requirePermission(
//     "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//   ),
//   getTeachingAssignment,
// );

// /**
//  * Update assignment
//  */
// router.patch(
//   "/:id",
//   requirePermission(
//     "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",
//   ),
//   updateTeachingAssignment,
// );

// /**
//  * Remove assignment
//  */
// router.delete(
//   "/:id",
//   requirePermission(
//     "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",
//   ),
//   deleteTeachingAssignment,
// );

// export default router;


import { Router } from "express";

import { authenticate } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/requirePermission.js";

import {
  createTeachingAssignment,
  deleteTeachingAssignment,
  getTeachingAssignment,
  listTeachingAssignments,
  updateTeachingAssignment,
} from "./teaching-assignment.conroller.js";

const router = Router();

/**
 * All teaching assignment routes require authentication.
 */
router.use(authenticate);

/**
 * LIST TEACHING ASSIGNMENTS
 * GET /teaching-assignments
 */
router.get(
  "/",
  requirePermission("SCHOOL.TEACHING_ASSIGNMENTS.VIEW"),
  listTeachingAssignments,
);

/**
 * CREATE TEACHING ASSIGNMENT
 * POST /teaching-assignments
 */
router.post(
  "/",
  requirePermission("SCHOOL.TEACHING_ASSIGNMENTS.MANAGE"),
  createTeachingAssignment,
);

/**
 * GET TEACHING ASSIGNMENT
 * GET /teaching-assignments/:id
 */
router.get(
  "/:id",
  requirePermission("SCHOOL.TEACHING_ASSIGNMENTS.VIEW"),
  getTeachingAssignment,
);

/**
 * UPDATE TEACHING ASSIGNMENT
 * PATCH /teaching-assignments/:id
 */
router.patch(
  "/:id",
  requirePermission("SCHOOL.TEACHING_ASSIGNMENTS.MANAGE"),
  updateTeachingAssignment,
);

/**
 * DEACTIVATE TEACHING ASSIGNMENT
 * DELETE /teaching-assignments/:id
 */
router.delete(
  "/:id",
  requirePermission("SCHOOL.TEACHING_ASSIGNMENTS.MANAGE"),
  deleteTeachingAssignment,
);

export default router;