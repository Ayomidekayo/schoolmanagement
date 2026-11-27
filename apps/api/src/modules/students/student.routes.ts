import { Router } from 'express'

import {
  createStudentSchema,
  studentListQuerySchema,
  updateStudentSchema,
} from './student.schema.js'

import {
  createStudentController,
  getStudentsController,
  getStudentByIdController,
  updateStudentController,
  deactivateStudentController,
  activateStudentController,
  lookupStudents,
} from './student.controller.js'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import {
  validateBody,
  validateQuery,
} from '../../middleware/validate.js'

const router = Router()

router.use(authenticate)

/**
 * ============================================================
 * STUDENT DIRECTORY
 * ============================================================
 */

// List students in the school directory.
router.get(
  '/',
  requirePermission('SCHOOL.STUDENTS.DIRECTORY.VIEW'),
  validateQuery(studentListQuerySchema),
  getStudentsController,
)

// Lookup students for selectors and invitations.
// Must appear before /:id.
router.get(
  '/lookup',
  requirePermission('SCHOOL.STUDENTS.DIRECTORY.VIEW'),
  lookupStudents,
)

/**
 * ============================================================
 * STUDENT CREATION
 * ============================================================
 */

router.post(
  '/',
  requirePermission('SCHOOL.STUDENTS.CREATE'),
  validateBody(createStudentSchema),
  createStudentController,
)

/**
 * ============================================================
 * STUDENT PROFILE
 * ============================================================
 */

// Get an individual student profile.
router.get(
  '/:id',
  requirePermission('SCHOOL.STUDENTS.PROFILE.VIEW'),
  getStudentByIdController,
)

// Update student profile.
router.patch(
  '/:id',
  requirePermission('SCHOOL.STUDENTS.UPDATE'),
  validateBody(updateStudentSchema),
  updateStudentController,
)

/**
 * ============================================================
 * STUDENT ACCOUNT STATUS
 * ============================================================
 */

// Restore an archived student.
router.patch(
  '/:id/activate',
  requirePermission('SCHOOL.STUDENTS.ARCHIVE'),
  activateStudentController,
)

// Archive a student without deleting academic history.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.STUDENTS.ARCHIVE'),
  deactivateStudentController,
)

export default router