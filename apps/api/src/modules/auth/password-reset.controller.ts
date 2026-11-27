import type { Request, Response } from 'express'
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from './password-reset.schema.js'
import {
  requestPasswordReset,
  resetPassword,
} from './password-reset.service.js'

export async function forgotPasswordController(req: Request, res: Response) {
  const parsed = forgotPasswordSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request',
      errors: parsed.error.flatten(),
    })
  }

  await requestPasswordReset(parsed.data.email)

  return res.status(200).json({
    success: true,
    message:
      'If an account exists for that email, a password reset link has been sent.',
  })
}

export async function resetPasswordController(req: Request, res: Response) {
  const parsed = resetPasswordSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request',
      errors: parsed.error.flatten(),
    })
  }

  await resetPassword(parsed.data.token, parsed.data.password)

  return res.status(200).json({
    success: true,
    message: 'Password reset successfully',
  })
}
