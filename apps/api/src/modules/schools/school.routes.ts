import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'



import {
  getMySchoolController,
  getSchoolLogoUploadSignatureController,
  updateMySchoolController,
  updateSchoolLogoController,
} from './school.controller.js'
import { requirePermission } from '../../middleware/requirePermission.js'

const router = Router()

router.get(
  '/me',
  authenticate,
  requirePermission('SCHOOL.SETTINGS.VIEW'),
  getMySchoolController,
)

router.patch(
  '/me',
  authenticate,
  requirePermission('SCHOOL.SETTINGS.MANAGE'),
  updateMySchoolController,
)

router.get(
  '/me/logo-upload-signature',
  authenticate,
  requirePermission('SCHOOL.SETTINGS.MANAGE'),
  getSchoolLogoUploadSignatureController,
)

router.post(
  '/me/logo',
  authenticate,
  requirePermission('SCHOOL.SETTINGS.MANAGE'),
  updateSchoolLogoController,
)

export default router
