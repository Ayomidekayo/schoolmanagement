import { Router } from 'express'

import {
  createAcademicSession,
  createTerm,
  deleteAcademicSession,
  deleteTerm,
  getAcademicSession,
  listAcademicSessions,
  listTerms,
  updateAcademicSession,
  updateTerm,
} from './academic-session.controller.js'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

const router = Router()

// All routes require an authenticated school member.
router.use(authenticate)

/**
 * ============================================================
 * ACADEMIC SESSIONS
 * ============================================================
 */

// List academic sessions.
router.get(
  '/',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  listAcademicSessions,
)

// Create an academic session.
router.post(
  '/',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  createAcademicSession,
)

// Get a specific academic session.
router.get(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getAcademicSession,
)

// Update an academic session.
router.patch(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  updateAcademicSession,
)

// Delete an academic session.
router.delete(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  deleteAcademicSession,
)

/**
 * ============================================================
 * ACADEMIC TERMS
 * ============================================================
 */

// List terms belonging to an academic session.
router.get(
  '/:id/terms',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  listTerms,
)

// Create a term under an academic session.
router.post(
  '/:id/terms',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  createTerm,
)

// Update a term.
router.patch(
  '/:id/terms/:termId',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  updateTerm,
)

// Delete a term.
router.delete(
  '/:id/terms/:termId',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  deleteTerm,
)

export default router