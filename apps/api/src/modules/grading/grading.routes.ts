import { Router } from 'express'

import { createGradingConfigurationSchema } from './grading.schema.js'

import {
  activateGradingConfigurationController,
  createGradingConfigurationController,
  getGradingConfigurationByIdController,
  getGradingConfigurationsController,
} from './grading.controller.js'
import { authenticate } from '../../middleware/auth.middleware.js'
import { validateBody } from '../../middleware/validate.js'
import { requireRole } from '../../middleware/rbac.middleware.js'

const router = Router()

router.use(authenticate)

router.post(
  '/',
  requireRole('SCHOOL_ADMIN'),
  validateBody(createGradingConfigurationSchema),
  createGradingConfigurationController,
)

router.get('/', getGradingConfigurationsController)

router.get('/:id', getGradingConfigurationByIdController)

router.post(
  '/:id/activate',
  requireRole('SCHOOL_ADMIN'),
  activateGradingConfigurationController,
)


export default router
