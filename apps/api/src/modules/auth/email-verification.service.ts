import crypto from "node:crypto";

import {
  createEmailVerificationToken,
  EmailVerificationRateLimitError,
  findUnverifiedUserByEmail,
} from "./email-verification.repository.js";

import { getEmailService } from "../notifications/email.factory.js";
import { verificationEmailTemplate } from "../notifications/email.templates.js";




type VerificationPurpose =
  | "SCHOOL_REGISTRATION"
  | "INVITATION_ACCEPTANCE";

const DEFAULT_TTL_MINUTES = 30;
const DEFAULT_COOLDOWN_SECONDS = 60;

function readPositiveInteger(
  name: string,
  fallback: number,
  maximum: number,
): number {
  const value = Number(process.env[name] ?? fallback);

  if (
    !Number.isInteger(value) ||
    value < 1 ||
    value > maximum
  ) {
    throw new Error(
      `${name} must be an integer between 1 and ${maximum}.`,
    );
  }

  return value;
}

function hashToken(token: string): string {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

function generateToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

function getVerificationUrl(
  token: string,
  purpose: VerificationPurpose,
): string {
  const configuredUrl = process.env.WEB_APP_URL?.trim();

  if (!configuredUrl) {
    throw new Error("WEB_APP_URL is not configured.");
  }

  const baseUrl = new URL(configuredUrl);

  if (
    process.env.NODE_ENV === "production" &&
    baseUrl.protocol !== "https:"
  ) {
    throw new Error(
      "WEB_APP_URL must use HTTPS in production.",
    );
  }

  const url = new URL("/verify-email", baseUrl);

  url.searchParams.set("token", token);
  url.searchParams.set(
    "flow",
    purpose === "INVITATION_ACCEPTANCE"
      ? "invitation"
      : "registration",
  );

  return url.toString();
}

export async function sendEmailVerificationForUser(
  userId: string,
  purpose?: VerificationPurpose,
) {
  const ttlMinutes = readPositiveInteger(
    "EMAIL_VERIFICATION_TTL_MINUTES",
    DEFAULT_TTL_MINUTES,
    1440,
  );

  const cooldownSeconds = readPositiveInteger(
    "EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS",
    DEFAULT_COOLDOWN_SECONDS,
    3600,
  );

  const token = generateToken();

  const result = await createEmailVerificationToken({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(
      Date.now() + ttlMinutes * 60 * 1000,
    ),
    cooldownSeconds,
    purpose,
  });

  if (result.alreadyVerified) {
    return {
      sent: false,
      alreadyVerified: true,
    };
  }

  const email = verificationEmailTemplate({
    verificationUrl: getVerificationUrl(
      token,
      result.purpose,
    ),
    firstName: result.user.firstName,
    expiresInMinutes: ttlMinutes,
  });

  try {
    await getEmailService().send({
      to: result.user.email,
      subject: email.subject,
      html: email.html,
      text: email.text,
    });

    return {
      sent: true,
      alreadyVerified: false,
    };
  } catch (error) {
    // Never log the raw token or the verification URL.
    console.error(
      "[EMAIL_VERIFICATION_DELIVERY_FAILED]",
      {
        userId,
        error:
          error instanceof Error
            ? error.message.slice(0, 300)
            : "Unknown email error",
      },
    );

    throw error;
  }
}

/**
 * Public endpoint: always return a generic result so callers
 * cannot discover whether an email has a SchoolOS account.
 */
export async function requestEmailVerification(
  email: string,
): Promise<void> {
  const user = await findUnverifiedUserByEmail(email);

  if (
    !user ||
    user.emailVerifiedAt ||
    (user.status !== "INVITED" && user.status !== "ACTIVE")
  ) {
    return;
  }

  try {
    await sendEmailVerificationForUser(user.id);
  } catch (error) {
    if (error instanceof EmailVerificationRateLimitError) {
      return;
    }

    console.error(
      "[EMAIL_VERIFICATION_RESEND_FAILED]",
      {
        userId: user.id,
        error:
          error instanceof Error
            ? error.message.slice(0, 300)
            : "Unknown email error",
      },
    );

    // The controller still returns a generic 200 response.
  }
}