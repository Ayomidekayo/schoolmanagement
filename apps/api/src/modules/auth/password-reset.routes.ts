import { Router } from 'express'
import { forgotPasswordController, resetPasswordController } from './password-reset.controller'

const router = Router()

router.post('/forgot', forgotPasswordController)
router.post('/reset', resetPasswordController)

export default router
