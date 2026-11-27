import crypto from "node:crypto";
import { prisma } from "../../database/prisma.js";

export function hashPasswordResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createPasswordResetToken(
  userId: string,
  expiresAt: Date,
) {
  const rawToken = crypto.randomBytes(32).toString("hex");

  await prisma.passwordResetToken.create({
    data: {
      userId,
      tokenHash: hashPasswordResetToken(rawToken),
      expiresAt,
    },
  });

  return rawToken;
}

export async function findPasswordResetToken(rawToken: string) {
  return prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashPasswordResetToken(rawToken) },
    include: { user: true },
  });
}

export async function consumePasswordResetToken(id: string) {
  await prisma.passwordResetToken.delete({
    where: { id },
  });
}
