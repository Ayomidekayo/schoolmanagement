import { Router } from 'express'

import { authenticate } from '../../middleware/auth.middleware.js'
import { requireRole } from '../../middleware/rbac.middleware.js'

import {
  createCampusController,
  getCampusesController,
  getCampusByIdController,
  updateCampusController,
  deactivateCampusController,
} from './campus.controller.js'

const router = Router()

router.use(authenticate)

router.post('/', requireRole('SCHOOL_ADMIN'), createCampusController)

router.get('/', getCampusesController)

router.get('/:id', getCampusByIdController)

router.patch('/:id', requireRole('SCHOOL_ADMIN'), updateCampusController)

router.delete('/:id', requireRole('SCHOOL_ADMIN'), deactivateCampusController)

export default router
