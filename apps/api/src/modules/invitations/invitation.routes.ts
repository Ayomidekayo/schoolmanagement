import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import {
  createInvitationController,
  listInvitationsController,
  verifyInvitationController,
  acceptInvitationController,
  cancelInvitationController,
  acceptInvitationByCodeController,
  verifyInvitationCodeController,
  lookupActiveStaffInvitationRolesController,
  reissueInvitationCodesController,
} from './invitation.controller.js'

const router = Router()

/**
 * ============================================================
 * SCHOOL INVITATION MANAGEMENT
 * ============================================================
 */

// List school invitations (supports type/class/section filters).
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

// Prepare replacement activation codes for printing.
// Keep this explicit route ahead of the dynamic /:id route.
router.post(
  '/reissue-codes',
  authenticate,
  requirePermission('SCHOOL.INVITATIONS.MANAGE'),
  reissueInvitationCodesController,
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

router.get(
  '/roles/lookup',
  authenticate,
  requirePermission('SCHOOL.INVITATIONS.MANAGE'),
  lookupActiveStaffInvitationRolesController,
)

router.post('/verify-code', verifyInvitationCodeController)
router.post('/accept-code', acceptInvitationByCodeController)

export default router
