import { Router } from 'express'

import {
  approveAttendanceCorrectionController,
  bulkMarkAttendanceController,
  closeAttendanceSessionController,
  getAttendanceCorrectionsController,
  getAttendanceRecordsController,
  getAttendanceSessionByIdController,
  getAttendanceSessionsController,
  getAttendanceSummaryController,
  markAttendanceRecordController,
  openAttendanceSessionController,
  rejectAttendanceCorrectionController,
  requestAttendanceCorrectionController,
} from './attendance.controller.js'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'

import {
  getClassTodayAttendanceController,
  getTodayAttendanceSectionsController,
  openClassTodayAttendanceRegisterController,
  openTodayAttendanceRegisterController,
} from './todayAttendance/attendance.today.controller.js'

const router = Router()

// All attendance routes require an authenticated school member.
router.use(authenticate)

/**
 * ============================================================
 * TODAY'S ATTENDANCE
 * ============================================================
 */

// Get sections available for today's attendance.
router.get(
  '/today/sections',
  requirePermission('SCHOOL.ATTENDANCE.VIEW'),
  getTodayAttendanceSectionsController,
)

// Today's attendance for a particular class.
router.get(
  "/classes/:classId/today",
  requirePermission("SCHOOL.ATTENDANCE.VIEW"),
  getClassTodayAttendanceController,
);

// Open or retrieve today's register for a section
// within the selected class.
router.post(
  "/classes/:classId/sections/:sectionId/today/open",
  requirePermission("SCHOOL.ATTENDANCE.MARK"),
  openClassTodayAttendanceRegisterController,
);

// Return today's existing register or create it.
router.post(
  '/today/sections/:sectionId/open',
  requirePermission('SCHOOL.ATTENDANCE.MARK'),
  openTodayAttendanceRegisterController,
)

/**
 * ============================================================
 * ATTENDANCE SESSIONS
 * ============================================================
 */

// List attendance sessions.
router.get(
  '/sessions',
  requirePermission('SCHOOL.ATTENDANCE.VIEW'),
  getAttendanceSessionsController,
)

// Open an attendance session.
router.post(
  '/sessions',
  requirePermission('SCHOOL.ATTENDANCE.MARK'),
  openAttendanceSessionController,
)

// Get a specific attendance session.
router.get(
  '/sessions/:sessionId',
  requirePermission('SCHOOL.ATTENDANCE.VIEW'),
  getAttendanceSessionByIdController,
)

/**
 * ============================================================
 * ATTENDANCE RECORDS
 * ============================================================
 */

// Get attendance records.
router.get(
  '/sessions/:sessionId/records',
  requirePermission('SCHOOL.ATTENDANCE.VIEW'),
  getAttendanceRecordsController,
)

// Get attendance summary.
router.get(
  '/sessions/:sessionId/summary',
  requirePermission('SCHOOL.ATTENDANCE.VIEW'),
  getAttendanceSummaryController,
)

// Bulk mark attendance.
// Keep this route before the dynamic :recordId route.
router.patch(
  '/sessions/:sessionId/records/bulk',
  requirePermission('SCHOOL.ATTENDANCE.MARK'),
  bulkMarkAttendanceController,
)

// Mark or update an individual attendance record.
router.patch(
  '/sessions/:sessionId/records/:recordId',
  requirePermission('SCHOOL.ATTENDANCE.MARK'),
  markAttendanceRecordController,
)

// Close an attendance session.
router.post(
  '/sessions/:sessionId/close',
  requirePermission('SCHOOL.ATTENDANCE.CLOSE'),
  closeAttendanceSessionController,
)

/**
 * ============================================================
 * ATTENDANCE CORRECTIONS
 * ============================================================
 */

// Request correction of a finalized attendance record.
router.post(
  '/records/:recordId/corrections',
  requirePermission('SCHOOL.ATTENDANCE.CORRECT'),
  requestAttendanceCorrectionController,
)

// View attendance correction requests.
router.get(
  '/corrections',
  requirePermission('SCHOOL.ATTENDANCE.CORRECT'),
  getAttendanceCorrectionsController,
)

// Approve an attendance correction.
router.post(
  '/corrections/:correctionId/approve',
  requirePermission('SCHOOL.ATTENDANCE.CORRECT'),
  approveAttendanceCorrectionController,
)

// Reject an attendance correction.
router.post(
  '/corrections/:correctionId/reject',
  requirePermission('SCHOOL.ATTENDANCE.CORRECT'),
  rejectAttendanceCorrectionController,
)

export default router