import { Router } from 'express'

import {
  closeAssessmentController,
  createAssessmentController,
  getAssessmentByIdController,
  getAssessmentsController,
  openAssessmentController,
  publishAssessmentController,
  submitAssessmentScoreController,
} from './assessment.controller.js'

import {
  createAssessmentSchema,
  submitAssessmentScoreSchema,
} from './assessment.schema.js'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requireRole } from '../../middleware/rbac.middleware.js'
import { validateBody } from '../../middleware/validate.js'

const router = Router()

router.use(authenticate)

/*
 * Assessment administration
 */

router.post(
  '/',
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  validateBody(createAssessmentSchema),
  createAssessmentController,
)

router.get('/', getAssessmentsController)

router.get('/:id', getAssessmentByIdController)

/*
 * Assessment lifecycle
 */

router.post(
  '/:id/open',
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  openAssessmentController,
)

router.post(
  '/:id/close',
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  closeAssessmentController,
)

/*
 * Assessment scores
 */

router.post(
  '/:id/scores',
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  validateBody(submitAssessmentScoreSchema),
  submitAssessmentScoreController,
)

router.post(
  '/:id/publish',
  requireRole('SCHOOL_ADMIN'),
  publishAssessmentController,
)

export default router
