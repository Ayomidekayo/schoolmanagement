import bcrypt from 'bcrypt'
import { prisma } from '../../database/prisma.js'
import { getEmailService } from '../notifications/email.factory.js'
import {
  createPasswordResetToken,
  consumePasswordResetToken,
  findPasswordResetToken,
} from './password-reset.repository.js'

const RESET_EXPIRY_MINUTES = 30

export async function requestPasswordReset(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase()

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  })

  // Deliberately return success even when the account does not exist.
  // This prevents email/account enumeration.
  if (!user) return

  const rawToken = await createPasswordResetToken(
    user.id,
    new Date(Date.now() + RESET_EXPIRY_MINUTES * 60 * 1000),
  )

  const webAppUrl = process.env.WEB_APP_URL
  if (!webAppUrl) throw new Error('WEB_APP_URL is not defined')

  const resetUrl = `${webAppUrl}/reset-password?token=${encodeURIComponent(rawToken)}`

  await getEmailService().send({
    to: user.email,
    subject: 'Reset your SchoolOS password',
    text: `Hello ${user.firstName},

We received a request to reset your SchoolOS password.

Reset your password here:
${resetUrl}

This link expires in ${RESET_EXPIRY_MINUTES} minutes.

If you did not request this, you can ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;max-width:600px;margin:auto">
        <h2>Reset your SchoolOS password</h2>
        <p>Hello ${user.firstName},</p>
        <p>We received a request to reset your SchoolOS password.</p>
        <p>
          <a href="${resetUrl}"
             style="display:inline-block;padding:12px 18px;background:#111827;color:#fff;text-decoration:none;border-radius:8px">
            Reset password
          </a>
        </p>
        <p>This link expires in ${RESET_EXPIRY_MINUTES} minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `,
  })
}

export async function resetPassword(rawToken: string, password: string) {
  const record = await findPasswordResetToken(rawToken)

  if (!record || record.expiresAt <= new Date()) {
    if (record) await consumePasswordResetToken(record.id)
    throw new Error('Invalid or expired password reset token')
  }

  const passwordHash = await bcrypt.hash(password, 12)

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: record.userId },
      data: {
        passwordHash,
        status: 'ACTIVE',
      },
    })

    // Invalidate this token and any other outstanding reset tokens.
    await tx.passwordResetToken.deleteMany({
      where: { userId: record.userId },
    })
  })
}
