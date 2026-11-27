import { Router } from 'express'

import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'

import {
  createSection,
  deactivateSection,
  getSection,
  listSections,
  reactivateSection,
  updateSection,
} from './academic-section.controller.js'

const router = Router()

// All routes require an authenticated school member.
router.use(authenticate)

/**
 * ============================================================
 * LIST SECTIONS
 * ============================================================
 */

router.get(
  '/',
  requirePermission('SCHOOL.CLASSES.VIEW'),
  listSections,
)

/**
 * ============================================================
 * CREATE SECTION
 * ============================================================
 */

router.post(
  '/',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  createSection,
)

/**
 * ============================================================
 * GET SECTION
 * ============================================================
 */

router.get(
  '/:id',
  requirePermission('SCHOOL.CLASSES.VIEW'),
  getSection,
)

/**
 * ============================================================
 * UPDATE SECTION
 * ============================================================
 */

router.patch(
  '/:id',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  updateSection,
)

/**
 * ============================================================
 * DEACTIVATE SECTION
 * ============================================================
 */

router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  deactivateSection,
)

/**
 * ============================================================
 * REACTIVATE SECTION
 * ============================================================
 */

router.patch(
  '/:id/reactivate',
  requirePermission('SCHOOL.CLASSES.MANAGE'),
  reactivateSection,
)

export default router