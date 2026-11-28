import { Router } from 'express'

import { validateBody } from '../../../middleware/validate.js'

import { updateSchoolConfigurationSchema } from './school-configuration.schema.js'
import {
  getSchoolConfigurationController,
  skipSchoolOnboardingController,
  updateSchoolConfigurationController,
} from './sschool-configuration.controller.js'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

const router = Router()

router.use(authenticate)
router.post(
  "/skip",skipSchoolOnboardingController,
);
router.get(
  '/',
  requirePermission('SCHOOL.SETTINGS.VIEW'),
  getSchoolConfigurationController,
)

router.patch(
  '/',
  requirePermission('SCHOOL.SETTINGS.MANAGE'),
  validateBody(updateSchoolConfigurationSchema),
  updateSchoolConfigurationController,
)

export default router
