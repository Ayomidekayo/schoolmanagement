import { Router } from 'express'

import {
  calculateTermPositionsController,
  generateClassSubjectResultsController,
  generateClassTermResultsController,
  generateSubjectResultController,
  generateTermResultController,
  getClassTermResultsController,
  getStudentResultHistoryController,
  getStudentSubjectResultsController,
  getStudentTermResultController,
  publishClassTermResultsController,
  publishTermResultController,
} from './result.controller.js'
import { authenticate } from '../../middleware/auth.middleware.js'
import { requireRole } from '../../types/rbac.middleware.js'
import { validateBody } from '../../middleware/validate.js'
import {
  calculateTermPositionsSchema,
  generateSubjectResultSchema,
  generateTermResultSchema,
  publishTermResultSchema,
} from './result.schema.js'

const router = Router()

router.use(authenticate)

router.post(
  '/subjects/generate',
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  validateBody(generateSubjectResultSchema),
  generateSubjectResultController,
)

router.post(
  '/terms/generate',
  requireRole('SCHOOL_ADMIN'),
  validateBody(generateTermResultSchema),
  generateTermResultController,
)

router.get('/students/:id/subjects', getStudentSubjectResultsController)

router.post(
  '/classes/term/positions',
  authenticate,
  requireRole('SCHOOL_ADMIN'),
  calculateTermPositionsController,
)

router.post(
  '/terms/publish',
  requireRole('SCHOOL_ADMIN'),
  validateBody(publishTermResultSchema),
  publishTermResultController,
)
router.post(
  '/classes/subjects/generate',
  authenticate,
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  generateClassSubjectResultsController,
)
router.post(
  '/classes/term/generate',
  authenticate,
  requireRole('SCHOOL_ADMIN'),
  generateClassTermResultsController,
)

router.post(
  '/classes/term/publish',
  authenticate,
  requireRole('SCHOOL_ADMIN'),
  publishClassTermResultsController,
)

router.get(
  '/students/:studentId/terms/:academicSessionId/:termId',
  authenticate,
  requireRole('SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'),
  getStudentTermResultController,
)

router.get(
  '/students/:studentId/history',
  authenticate,
  requireRole('SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'),
  getStudentResultHistoryController,
)
router.get(
  '/classes/:classId/terms/:academicSessionId/:termId',
  authenticate,
  requireRole('SCHOOL_ADMIN', 'TEACHER'),
  getClassTermResultsController,
)
export default router
