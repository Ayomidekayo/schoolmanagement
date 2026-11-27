import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import * as controller from './timetable-rooms.controller.js'

const router = Router()

router.use(authenticate)

const canView = requirePermission('SCHOOL.TIMETABLE.VIEW')
const canManage = requirePermission('SCHOOL.TIMETABLE.MANAGE')

/**
 * ============================================================
 * TIMETABLE ROOMS
 * ============================================================
 */

// List timetable rooms.
router.get(
  '/rooms',
  canView,
  controller.listTimetableRoomsController,
)

// Create a timetable room.
router.post(
  '/rooms',
  canManage,
  controller.createTimetableRoomController,
)

// Get a specific timetable room.
router.get(
  '/rooms/:roomId',
  canView,
  controller.getTimetableRoomController,
)

// Update a timetable room.
router.patch(
  '/rooms/:roomId',
  canManage,
  controller.updateTimetableRoomController,
)

/**
 * ============================================================
 * ROOM AVAILABILITY
 * ============================================================
 */

// Create room availability.
router.post(
  '/rooms/:roomId/availability',
  canManage,
  controller.createRoomAvailabilityController,
)

// Update room availability.
router.patch(
  '/rooms/:roomId/availability/:availabilityId',
  canManage,
  controller.updateRoomAvailabilityController,
)

// Delete room availability.
router.delete(
  '/rooms/:roomId/availability/:availabilityId',
  canManage,
  controller.deleteRoomAvailabilityController,
)

export default router