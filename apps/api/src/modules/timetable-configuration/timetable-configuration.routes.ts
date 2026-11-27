import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import * as controller from './timetable-configuration.controller.js'

const router = Router()

router.use(authenticate)

const canView = requirePermission('SCHOOL.TIMETABLE.VIEW')
const canManage = requirePermission('SCHOOL.TIMETABLE.MANAGE')

/**
 * ============================================================
 * TIMETABLE CONFIGURATIONS
 * ============================================================
 */

// List timetable configurations.
router.get(
  '/configurations',
  canView,
  controller.getTimetableConfigurationsController,
)

// Create a timetable configuration.
router.post(
  '/configurations',
  canManage,
  controller.createTimetableConfigurationController,
)

// Get a specific configuration.
router.get(
  '/configurations/:configurationId',
  canView,
  controller.getTimetableConfigurationByIdController,
)

// Update a configuration.
router.patch(
  '/configurations/:configurationId',
  canManage,
  controller.updateTimetableConfigurationController,
)

// Activate a configuration.
router.patch(
  '/configurations/:configurationId/activate',
  canManage,
  controller.activateTimetableConfigurationController,
)

// Deactivate a configuration.
router.patch(
  '/configurations/:configurationId/deactivate',
  canManage,
  controller.deactivateTimetableConfigurationController,
)

/**
 * ============================================================
 * TIMETABLE PERIODS
 * ============================================================
 */

// Generate timetable periods.
router.post(
  '/configurations/:configurationId/periods/generate',
  canManage,
  controller.generateTimetablePeriodsController,
)

// Create a timetable period.
router.post(
  '/configurations/:configurationId/periods',
  canManage,
  controller.createTimetablePeriodController,
)

// Update a timetable period.
router.patch(
  '/configurations/:configurationId/periods/:periodId',
  canManage,
  controller.updateTimetablePeriodController,
)

// Deactivate a timetable period.
router.patch(
  '/configurations/:configurationId/periods/:periodId/deactivate',
  canManage,
  controller.deactivateTimetablePeriodController,
)

// Reactivate a timetable period.
router.patch(
  '/configurations/:configurationId/periods/:periodId/reactivate',
  canManage,
  controller.reactivateTimetablePeriodController,
)

/**
 * ============================================================
 * TIMETABLE BREAKS
 * ============================================================
 */

// Create a timetable break.
router.post(
  '/configurations/:configurationId/breaks',
  canManage,
  controller.createTimetableBreakController,
)

// Update a timetable break.
router.patch(
  '/configurations/:configurationId/breaks/:breakId',
  canManage,
  controller.updateTimetableBreakController,
)

// Delete a timetable break.
router.delete(
  '/configurations/:configurationId/breaks/:breakId',
  canManage,
  controller.deleteTimetableBreakController,
)

export default router