import { Router } from 'express'

import { completeSchoolOnboardingController } from './onboarding.controller.js'

import { authenticate } from '../../../middleware/auth.middleware.js'



import { validateBody } from '../../../middleware/validate.js'

import { completeSchoolOnboardingSchema } from './onboarding.schema.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

const router = Router()

/*
 * School onboarding requires authentication.
 */
router.use(authenticate)

/*
 * Completing academic setup changes the school's
 * academic structure, so it requires academic
 * management permission.
 */
router.post(
  '/complete',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(completeSchoolOnboardingSchema),
  completeSchoolOnboardingController,
)

export default router
