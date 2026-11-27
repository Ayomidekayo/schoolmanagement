import { Router } from 'express'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

import {
  createAcademicClassController,
  deactivateAcademicClassController,
  getAcademicClassByIdController,
  getAcademicClassesController,
  reactivateAcademicClassController,
  updateAcademicClassController,
} from './academic-class.controller.js'

const router = Router()

// All academic class routes require an authenticated school member.
router.use(authenticate)

// View all academic classes.
router.get(
  '/',
  requirePermission('SCHOOL.CLASSES.VIEW'),
  getAcademicClassesController,
)

// Create a class.
router.post(
  '/',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  createAcademicClassController,
)

// View a specific class.
router.get(
  '/:id',
  requirePermission('SCHOOL.CLASSES.VIEW'),
  getAcademicClassByIdController,
)

// Update a class.
router.patch(
  '/:id',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  updateAcademicClassController,
)

// Deactivate a class.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  deactivateAcademicClassController,
)

// Reactivate a class.
router.patch(
  '/:id/reactivate',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  reactivateAcademicClassController,
)

export default router