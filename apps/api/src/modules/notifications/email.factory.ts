import type { EmailService } from "./email.types.js";

import { ConsoleEmailService } from "./console.email.service.js";
import { ResendEmailService } from "./resend.email.service.js";

let emailService: EmailService | null = null;

export function getEmailService(): EmailService {
  if (emailService) {
    return emailService;
  }

  const provider = (
    process.env.EMAIL_PROVIDER ?? "console"
  )
    .trim()
    .toLowerCase();

  switch (provider) {
    case "console":
      emailService = new ConsoleEmailService();
      break;

    case "resend":
      emailService = new ResendEmailService();
      break;

    default:
      throw new Error(
        `Unsupported EMAIL_PROVIDER: ${provider}. Use "console" or "resend".`,
      );
  }

  console.info(`[EMAIL] Provider initialised: ${provider}`);

  return emailService;
}