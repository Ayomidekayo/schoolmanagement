import { Router } from 'express'

import { validateBody, validateQuery } from '../../../middleware/validate.js'

import {
  createProgramController,
  getProgramsController,
  getProgramByIdController,
  updateProgramController,
  deactivateProgramController,
  getProgramsForClassController,
  updateProgramClassesController,
} from './program.controller.js'

import {
  createProgramSchema,
  updateProgramSchema,
  programListQuerySchema,
  replaceProgramClassesSchema,
} from './program.schema.js'
import { authenticate } from '../../../middleware/auth.middleware.js'
import { requirePermission } from '../../../middleware/requirePermission.js'


const router = Router()

router.use(authenticate)

router.get(
  '/by-class/:classId',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getProgramsForClassController,
)
router.put(
  "/:id/classes",
  requirePermission("SCHOOL.ACADEMICS.MANAGE"),
  validateBody(replaceProgramClassesSchema),
  updateProgramClassesController,
);
router.get(
  '/',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  validateQuery(programListQuerySchema),
  getProgramsController,
)

router.post(
  '/',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(createProgramSchema),
  createProgramController,
)

router.get(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.VIEW'),
  getProgramByIdController,
)

router.patch(
  '/:id',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  validateBody(updateProgramSchema),
  updateProgramController,
)

router.patch(
  '/:id/deactivate',
  requirePermission('SCHOOL.ACADEMICS.MANAGE'),
  deactivateProgramController,
)

export default router
