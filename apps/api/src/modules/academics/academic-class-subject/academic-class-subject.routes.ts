import { Router } from 'express'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

import {
  createAcademicClassSubjectController,
  deactivateAcademicClassSubjectController,
  getAcademicClassSubjectByIdController,
  getAcademicClassSubjectsController,
  reactivateAcademicClassSubjectController,
  updateAcademicClassSubjectController,
} from './academic-class-subject.controller.js'

const router = Router()

// All routes require an authenticated school member.
router.use(authenticate)

// List class-subject assignments.
router.get(
  '/',
  requirePermission('SCHOOL.CLASS_SUBJECTS.VIEW'),
  getAcademicClassSubjectsController,
)

// Create a class-subject assignment.
router.post(
  '/',
  requirePermission('SCHOOL.CLASS_SUBJECTS.MANAGE'),
  createAcademicClassSubjectController,
)

// Get a specific class-subject assignment.
router.get(
  '/:id',
  requirePermission('SCHOOL.CLASS_SUBJECTS.VIEW'),
  getAcademicClassSubjectByIdController,
)

// Update a class-subject assignment.
router.patch(
  '/:id',
  requirePermission('SCHOOL.CLASS_SUBJECTS.MANAGE'),
  updateAcademicClassSubjectController,
)

// Deactivate a class-subject assignment.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.CLASS_SUBJECTS.MANAGE'),
  deactivateAcademicClassSubjectController,
)

// Reactivate a class-subject assignment.
router.patch(
  '/:id/reactivate',
  requirePermission('SCHOOL.CLASS_SUBJECTS.MANAGE'),
  reactivateAcademicClassSubjectController,
)

export default router