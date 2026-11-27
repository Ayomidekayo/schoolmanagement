import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requirePermission } from '../../middleware/requirePermission.js'
import { validateBody } from '../../middleware/validate.js'

import {
  createParentController,
  getParentsController,
  getParentByIdController,
  updateParentController,
  linkParentToStudentController,
  unlinkParentFromStudentController,
  deactivateParentController,
  activateParentController,
  lookupParents,
  searchParentsForStudentController,
  createAndLinkParentToStudentController,
  linkExistingParentToStudentController,
  getParentsForStudentController,
} from './parent.controller.js'

import {
  createParentSchema,
  updateParentSchema,
  linkParentToStudentSchema,
} from './parent.schema.js'

const router = Router()

// All parent routes require an authenticated school member.
router.use(authenticate)


router.get(
  "/for-student/:studentId",
  requirePermission("SCHOOL.PARENTS.VIEW"),
  getParentsForStudentController,
);

router.get(
  "/for-student/:studentId/search",
  requirePermission("SCHOOL.PARENTS.VIEW"),
  searchParentsForStudentController,
);

router.post(
  "/for-student/:studentId/link",
  requirePermission("SCHOOL.PARENTS.UPDATE"),
  linkExistingParentToStudentController,
);

router.post(
  "/for-student/:studentId/create-and-link",
  requirePermission("SCHOOL.PARENTS.CREATE"),
  requirePermission("SCHOOL.PARENTS.UPDATE"),
  createAndLinkParentToStudentController,
);

///////
/**
 * ============================================================
 * PARENT CREATION
 * ============================================================
 */

router.post(
  '/',
  requirePermission('SCHOOL.PARENTS.CREATE'),
  validateBody(createParentSchema),
  createParentController,
)

/**
 * ============================================================
 * PARENT LISTING AND LOOKUP
 * ============================================================
 */

// List parents.
router.get(
  '/',
  requirePermission('SCHOOL.PARENTS.VIEW'),
  getParentsController,
)

// Search or look up parents.
// This must appear before /:id.
router.get(
  '/lookup',
  requirePermission('SCHOOL.PARENTS.VIEW'),
  lookupParents,
)

/**
 * ============================================================
 * PARENT DETAILS
 * ============================================================
 */

// Get a specific parent.
router.get(
  '/:id',
  requirePermission('SCHOOL.PARENTS.VIEW'),
  getParentByIdController,
)

// Update parent information.
router.patch(
  '/:id',
  requirePermission('SCHOOL.PARENTS.UPDATE'),
  validateBody(updateParentSchema),
  updateParentController,
)

/**
 * ============================================================
 * PARENT-STUDENT RELATIONSHIPS
 * ============================================================
 */

// Link a parent to a student.
router.post(
  '/:id/students',
  requirePermission('SCHOOL.PARENTS.UPDATE'),
  validateBody(linkParentToStudentSchema),
  linkParentToStudentController,
)

// Unlink a parent from a student.
router.delete(
  '/:id/students/:studentId',
  requirePermission('SCHOOL.PARENTS.UPDATE'),
  unlinkParentFromStudentController,
)

/**
 * ============================================================
 * PARENT ACCOUNT STATUS
 * ============================================================
 */

// Deactivate a parent.
router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.PARENTS.UPDATE'),
  deactivateParentController,
)

// Reactivate a parent.
router.patch(
  '/:id/activate',
  requirePermission('SCHOOL.PARENTS.UPDATE'),
  activateParentController,
)

export default router