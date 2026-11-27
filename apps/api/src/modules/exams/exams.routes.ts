import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import * as controller from './exams.controller.js'
import * as questionController from '../examsquestions/exam-questions.controller.js'

const router = Router()

// All examination routes require an authenticated school member.
router.use(authenticate)

// Examination permissions.
const canView = requirePermission('SCHOOL.EXAMINATIONS.VIEW')
const canManage = requirePermission('SCHOOL.EXAMINATIONS.MANAGE')

/**
 * ============================================================
 * EXAMINATION OPTIONS AND LISTING
 * ============================================================
 */

// Get examination creation options.
router.get(
  '/options',
  canView,
  controller.getExamOptionsController,
)

// List examinations.
router.get(
  '/',
  canView,
  controller.listExamsController,
)

/**
 * ============================================================
 * EXAMINATION QUESTIONS
 * ============================================================
 */

// List questions for an examination subject.
router.get(
  '/:examId/subjects/:examSubjectId/questions',
  canView,
  questionController.listExamQuestionsController,
)

// Generate an upload URL for a question image.
router.post(
  '/:examId/subjects/:examSubjectId/questions/image-upload-url',
  canManage,
  questionController.createQuestionImageUploadController,
)

// Create an examination question.
router.post(
  '/:examId/subjects/:examSubjectId/questions',
  canManage,
  questionController.createExamQuestionController,
)

// Update an examination question.
router.patch(
  '/:examId/subjects/:examSubjectId/questions/:questionId',
  canManage,
  questionController.updateExamQuestionController,
)

// Delete an examination question.
router.delete(
  '/:examId/subjects/:examSubjectId/questions/:questionId',
  canManage,
  questionController.deleteExamQuestionController,
)

/**
 * ============================================================
 * EXAMINATIONS
 * ============================================================
 */

// Create an examination.
router.post(
  '/',
  canManage,
  controller.createExamController,
)

// Get a specific examination.
router.get(
  '/:examId',
  canView,
  controller.getExamController,
)

// Update an examination.
router.patch(
  '/:examId',
  canManage,
  controller.updateExamController,
)

// Delete an examination.
router.delete(
  '/:examId',
  canManage,
  controller.deleteExamController,
)

/**
 * ============================================================
 * EXAMINATION SUBJECTS
 * ============================================================
 */

// Assign a subject to an examination.
router.post(
  '/:examId/subjects',
  canManage,
  controller.assignExamSubjectController,
)

// Update an examination subject.
router.patch(
  '/:examId/subjects/:examSubjectId',
  canManage,
  controller.updateExamSubjectController,
)

// Remove a subject from an examination.
router.delete(
  '/:examId/subjects/:examSubjectId',
  canManage,
  controller.deleteExamSubjectController,
)

export default router