import { Router } from 'express'

import {
  getAIUsageAnalyticsController,
  getStudentAttendanceInsightController,
} from './ai.controller.js'
import { authenticate } from '../../middleware/auth.middleware.js'
import { requireRole } from '../../types/rbac.middleware.js'

const router = Router()

router.get(
  '/attendance/students/:studentId/insight',
  authenticate,
  requireRole('SCHOOL_ADMIN'),
  getStudentAttendanceInsightController,
)

router.get(
  '/usage',
  authenticate,
  requireRole('SCHOOL_ADMIN'),
  getAIUsageAnalyticsController,
)

export default router
