import { prisma } from "../../database/prisma.js";

export class EmailVerificationRateLimitError extends Error {
  constructor(
    public readonly retryAfterSeconds: number,
  ) {
    super("Please wait before requesting another verification email.");
    this.name = "EmailVerificationRateLimitError";
  }
}

type VerificationPurpose =
  | "SCHOOL_REGISTRATION"
  | "INVITATION_ACCEPTANCE";

export async function createEmailVerificationToken(input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  cooldownSeconds: number;
  purpose?: VerificationPurpose;
}) {
  const now = new Date();

  const cutoff = new Date(
    now.getTime() - input.cooldownSeconds * 1000,
  );

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: input.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        status: true,
        emailVerifiedAt: true,
        emailVerificationSentAt: true,
      },
    });

    if (!user) {
      throw new Error("User not found.");
    }

    if (user.emailVerifiedAt) {
      return {
        alreadyVerified: true as const,
        user,
      };
    }

    if (
      user.status !== "INVITED" &&
      user.status !== "ACTIVE"
    ) {
      throw new Error(
        "This account is not eligible for email verification.",
      );
    }

    // Preserve the original onboarding destination when a user resends.
    const previousToken =
      await tx.emailVerificationToken.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        select: { purpose: true },
      });

    const purpose =
      input.purpose ??
      previousToken?.purpose ??
      "SCHOOL_REGISTRATION";

    // Atomic cooldown claim: simultaneous requests cannot both win.
    const claim = await tx.user.updateMany({
      where: {
        id: user.id,
        emailVerifiedAt: null,
        status: {
          in: ["INVITED", "ACTIVE"],
        },
        OR: [
          { emailVerificationSentAt: null },
          { emailVerificationSentAt: { lte: cutoff } },
        ],
      },
      data: {
        emailVerificationSentAt: now,
      },
    });

    if (claim.count !== 1) {
      const current = await tx.user.findUnique({
        where: { id: user.id },
        select: {
          emailVerifiedAt: true,
          emailVerificationSentAt: true,
        },
      });

      if (current?.emailVerifiedAt) {
        return {
          alreadyVerified: true as const,
          user,
        };
      }

      const nextAllowedAt =
        current?.emailVerificationSentAt
          ? current.emailVerificationSentAt.getTime() +
            input.cooldownSeconds * 1000
          : now.getTime() + input.cooldownSeconds * 1000;

      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((nextAllowedAt - Date.now()) / 1000),
      );

      throw new EmailVerificationRateLimitError(
        retryAfterSeconds,
      );
    }

    await tx.emailVerificationToken.deleteMany({
      where: { userId: user.id },
    });

    await tx.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
        purpose,
      },
    });

    return {
      alreadyVerified: false as const,
      user,
      purpose,
    };
  });
}

export async function findUnverifiedUserByEmail(
  email: string,
) {
  return prisma.user.findUnique({
    where: {
      email: email.toLowerCase().trim(),
    },
    select: {
      id: true,
      status: true,
      emailVerifiedAt: true,
    },
  });
}