import { Router } from 'express'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

import {
  createAcademicSubjectController,
  deactivateAcademicSubjectController,
  getAcademicSubjectByIdController,
  getAcademicSubjectsController,
  reactivateAcademicSubjectController,
  updateAcademicSubjectController,
} from './academic-subject.controller.js'

const router = Router()

// All routes require an authenticated school member.
router.use(authenticate)

// List academic subjects.
router.get(
  '/',
  requirePermission('SCHOOL.SUBJECTS.VIEW'),
  getAcademicSubjectsController,
)

// Create an academic subject.
router.post(
  '/',
  requirePermission('SCHOOL.SUBJECTS.MANAGE'),
  createAcademicSubjectController,
)

// Get a specific academic subject.
router.get(
  '/:id',
  requirePermission('SCHOOL.SUBJECTS.VIEW'),
  getAcademicSubjectByIdController,
)

// Update an academic subject.
router.patch(
  '/:id',
  requirePermission('SCHOOL.SUBJECTS.MANAGE'),
  updateAcademicSubjectController,
)

// Deactivate an academic subject.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.SUBJECTS.MANAGE'),
  deactivateAcademicSubjectController,
)

// Reactivate an academic subject.
router.patch(
  '/:id/reactivate',
  requirePermission('SCHOOL.SUBJECTS.MANAGE'),
  reactivateAcademicSubjectController,
)

export default router