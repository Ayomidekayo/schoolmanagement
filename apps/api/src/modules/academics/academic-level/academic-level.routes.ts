import { Router } from 'express'

import {
  createLevelSchema,
  updateLevelSchema,
} from './academic-level.schema.js'

import {
  createLevelController,
  deactivateLevelController,
  getLevelByIdController,
  getLevelsController,
  reactivateLevelController,
  updateLevelController,
} from './academic-level.controller.js'

import { validateBody } from '../../../middleware/validate.js'
import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

const router = Router()

// All routes require an authenticated school member.
router.use(authenticate)

// List academic levels.
router.get(
  '/',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getLevelsController,
)

// Create an academic level.
router.post(
  '/',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(createLevelSchema),
  createLevelController,
)

// Get a specific academic level.
router.get(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getLevelByIdController,
)

// Update an academic level.
router.patch(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(updateLevelSchema),
  updateLevelController,
)

// Deactivate an academic level.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  deactivateLevelController,
)

// Reactivate an academic level.
router.patch(
  '/:id/reactivate',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  reactivateLevelController,
)

export default router