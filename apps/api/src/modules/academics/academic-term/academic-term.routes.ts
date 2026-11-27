import { Router } from 'express'

import {
  createTermController,
  deactivateTermController,
  getTermByIdController,
  getTermsController,
  updateTermController,
} from './academic-term.controller.js'

import {
  createTermSchema,
  updateTermSchema,
} from './academic-term.schema.js'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'
import { validateBody } from '../../../middleware/validate.js'

const router = Router()

// All routes require an authenticated school member.
router.use(authenticate)

// Get all terms belonging to an academic session.
router.get(
  '/session/:academicSessionId',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getTermsController,
)

// Get a specific academic term.
router.get(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getTermByIdController,
)

// Create an academic term.
router.post(
  '/',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(createTermSchema),
  createTermController,
)

// Update an academic term.
router.patch(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(updateTermSchema),
  updateTermController,
)

// Deactivate an academic term.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  deactivateTermController,
)

export default router