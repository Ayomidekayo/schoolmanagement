import { Router } from 'express'
import { forgotPasswordController, resetPasswordController } from './password-reset.controller.js'


const router = Router()

router.post('/forgot', forgotPasswordController)
router.post('/reset', resetPasswordController)

export default router
