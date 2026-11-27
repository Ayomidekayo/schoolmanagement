import type { Request, Response } from "express";

import { resendEmailVerificationSchema } from "./email-verification.schema.js";
import { requestEmailVerification } from "./email-verification.service.js";

export async function resendEmailVerificationController(
  req: Request,
  res: Response,
) {
  const parsed = resendEmailVerificationSchema.safeParse(
    req.body,
  );

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email address.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  await requestEmailVerification(parsed.data.email);

  return res.status(200).json({
    success: true,
    message:
      "If an account is awaiting verification, a verification email will be sent shortly. Check your inbox and spam folder.",
  });
}