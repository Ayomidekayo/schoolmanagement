import { Router } from 'express'

import { authenticate } from '../../../middleware/auth.middleware.js'


import {
  getStudentProfilePhotoUploadSignatureController,
  updateStudentProfilePhotoController,
  removeStudentProfilePhotoController,
} from './student-photo.controller.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

const router = Router()

router.use(authenticate)

router.post(
  '/:id/profile-photo/signature',
  requirePermission('SCHOOL.STUDENTS.UPDATE'),
  getStudentProfilePhotoUploadSignatureController,
)

router.patch(
  '/:id/profile-photo',
  requirePermission('SCHOOL.STUDENTS.UPDATE'),
  updateStudentProfilePhotoController,
)

router.delete(
  '/:id/profile-photo',
  requirePermission('SCHOOL.STUDENTS.UPDATE'),
  removeStudentProfilePhotoController,
)

export default router
