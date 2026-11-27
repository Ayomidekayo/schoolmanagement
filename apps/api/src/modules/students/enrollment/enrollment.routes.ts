// import { Router } from 'express'

// import {
//   createEnrollmentController,
//   getEnrollmentsController,
//   getEnrollmentByIdController,
//   updateEnrollmentController,
//   deactivateEnrollmentController,
//   changeEnrollmentController,
// } from './enrollment.controller.js'

// import {
//   createEnrollmentSchema,
//   updateEnrollmentSchema,
//   enrollmentListQuerySchema,
//   changeEnrollmentSchema,
// } from './enrollment.schema.js'

// import { authenticate } from '../../../middleware/auth.middleware.js'
// import { requirePermission } from '../../../types/rbac.middleware.js'
// import { validateBody, validateQuery } from '../../../middleware/validate.js'

// const router = Router()

// router.use(authenticate)

// router.get(
//   '/',
//   requirePermission('SCHOOL.STUDENTS.VIEW'),
//   validateQuery(enrollmentListQuerySchema),
//   getEnrollmentsController,
// )

// router.post(
//   '/',
//   requirePermission('SCHOOL.STUDENTS.UPDATE'),
//   validateBody(createEnrollmentSchema),
//   createEnrollmentController,
// )

// router.get(
//   '/:id',
//   requirePermission('SCHOOL.STUDENTS.VIEW'),
//   getEnrollmentByIdController,
// )

// router.patch(
//   '/:id',
//   requirePermission('SCHOOL.STUDENTS.UPDATE'),
//   validateBody(updateEnrollmentSchema),
//   updateEnrollmentController,
// )

// router.patch(
//   '/:id/deactivate',
//   requirePermission('SCHOOL.STUDENTS.UPDATE'),
//   deactivateEnrollmentController,
// )

// router.patch(
//   '/:id/change-placement',
//   requirePermission('SCHOOL.STUDENTS.UPDATE'),
//   validateBody(changeEnrollmentSchema),
//   changeEnrollmentController,
// )

// export default router

import { Router } from "express";

import {
  createEnrollmentController,
  getEnrollmentsController,
  getEnrollmentByIdController,
  updateEnrollmentController,
  deactivateEnrollmentController,
  changeEnrollmentController,
} from "./enrollment.controller.js";

import {
  createEnrollmentSchema,
  updateEnrollmentSchema,
  enrollmentListQuerySchema,
  changeEnrollmentSchema,
} from "./enrollment.schema.js";

import { authenticate } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../types/rbac.middleware.js";

import {
  validateBody,
  validateQuery,
} from "../../../middleware/validate.js";
import { getProgramsForClassController } from "../../academics/program/program.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/by-class/:classId",
  requirePermission("SCHOOL.ACADEMICS.VIEW"),
  getProgramsForClassController,
);

/**
 * GET /api/v1/enrollments
 * List academic enrollments.
 */
router.get(
  "/",
  requirePermission("SCHOOL.ENROLLMENTS.VIEW"),
  validateQuery(enrollmentListQuerySchema),
  getEnrollmentsController,
);

/**
 * POST /api/v1/enrollments
 * Create an academic enrollment.
 */
router.post(
  "/",
  requirePermission("SCHOOL.ENROLLMENTS.CREATE"),
  validateBody(createEnrollmentSchema),
  createEnrollmentController,
);

/**
 * GET /api/v1/enrollments/:id
 * Get an individual enrollment.
 */
router.get(
  "/:id",
  requirePermission("SCHOOL.ENROLLMENTS.VIEW"),
  getEnrollmentByIdController,
);

/**
 * PATCH /api/v1/enrollments/:id
 * Update enrollment information.
 */
router.patch(
  "/:id",
  requirePermission("SCHOOL.ENROLLMENTS.UPDATE"),
  validateBody(updateEnrollmentSchema),
  updateEnrollmentController,
);

/**
 * PATCH /api/v1/enrollments/:id/deactivate
 * Withdraw or deactivate an enrollment.
 */
router.patch(
  "/:id/deactivate",
  requirePermission("SCHOOL.ENROLLMENTS.WITHDRAW"),
  deactivateEnrollmentController,
);

/**
 * PATCH /api/v1/enrollments/:id/change-placement
 * Transfer a student to another class or section.
 */
router.patch(
  "/:id/change-placement",
  requirePermission("SCHOOL.ENROLLMENTS.TRANSFER"),
  validateBody(changeEnrollmentSchema),
  changeEnrollmentController,
);

export default router;