import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import {
  createInvitationController,
  listInvitationsController,
  verifyInvitationController,
  acceptInvitationController,
  cancelInvitationController,
} from './invitation.controller.js'

const router = Router()

/**
 * ============================================================
 * SCHOOL INVITATION MANAGEMENT
 * ============================================================
 */

// List school invitations.
router.get(
  '/',
  authenticate,
  requirePermission('SCHOOL.INVITATIONS.VIEW'),
  listInvitationsController,
)

// Create an invitation.
router.post(
  '/',
  authenticate,
  requirePermission('SCHOOL.INVITATIONS.MANAGE'),
  createInvitationController,
)

// Cancel an invitation.
router.delete(
  '/:id',
  authenticate,
  requirePermission('SCHOOL.INVITATIONS.MANAGE'),
  cancelInvitationController,
)

/**
 * ============================================================
 * PUBLIC INVITATION ENDPOINTS
 * ============================================================
 */

// Verify an invitation token.
router.get(
  '/verify',
  verifyInvitationController,
)

// Accept an invitation.
router.post(
  '/accept',
  acceptInvitationController,
)

export default router