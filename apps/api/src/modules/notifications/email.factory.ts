
import type { EmailService } from "./email.types.js";

import { ConsoleEmailService } from "./console.email.service.js";
import { ResendEmailService } from "./resend.email.service.js";

let emailService: EmailService | null = null;

type EmailProvider = "console" | "resend" | "kirora";

type KiroraSendResponse = {
  data?: {
    messages?: Array<{
      id: string;
      channel: string;
      status: string;
    }>;
  };
  message?: string;
  error?: {
    message?: string;
    code?: string;
  };
};

// ---------------------------------------------------------
// EMAIL LOGGING HELPERS
// ---------------------------------------------------------

function maskEmail(value: unknown): string {
  if (typeof value !== "string") {
    return "unknown";
  }

  const email = value.trim();
  const atIndex = email.lastIndexOf("@");

  if (atIndex <= 0 || atIndex === email.length - 1) {
    return "unknown";
  }

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  return `${local.charAt(0)}***@${domain}`;
}

function getLogRecipient(to: unknown): string {
  const recipients = Array.isArray(to) ? to : [to];

  if (recipients.length === 0) {
    return "unknown";
  }

  const firstRecipient = maskEmail(recipients[0]);

  return recipients.length > 1
    ? `${firstRecipient} (+${recipients.length - 1} more)`
    : firstRecipient;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.slice(0, 300);
  }

  return "Unknown email delivery error.";
}

function withEmailLogging(
  service: EmailService,
  provider: EmailProvider,
): EmailService {
  return {
    async send(input) {
      const recipient = getLogRecipient(input.to);
      const subject = input.subject;
      const startedAt = Date.now();

      console.info("[EMAIL][SEND_ATTEMPT]", {
        provider,
        recipient,
        subject,
        timestamp: new Date().toISOString(),
      });

      try {
        await service.send(input);

        const durationMs = Date.now() - startedAt;

        if (provider === "console") {
          console.info("[EMAIL][CONSOLE_OUTPUT_COMPLETED]", {
            recipient,
            subject,
            durationMs,
            timestamp: new Date().toISOString(),
          });
        } else {
          console.info("[EMAIL][PROVIDER_ACCEPTED]", {
            provider,
            recipient,
            subject,
            durationMs,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error("[EMAIL][SEND_FAILED]", {
          provider,
          recipient,
          subject,
          durationMs: Date.now() - startedAt,
          error: getErrorMessage(error),
          timestamp: new Date().toISOString(),
        });

        throw error;
      }
    },
  };
}

// ---------------------------------------------------------
// PROVIDER CONFIGURATION
// ---------------------------------------------------------

function getEmailProvider(): EmailProvider {
  const provider = (
    process.env.EMAIL_PROVIDER ?? "console"
  )
    .trim()
    .toLowerCase();

  if (
    provider === "console" ||
    provider === "resend" ||
    provider === "kirora"
  ) {
    return provider;
  }

  throw new Error(
    `Unsupported EMAIL_PROVIDER: ${provider}. Use "console", "resend", or "kirora".`,
  );
}

function getKiroraSender(): string {
  const from = process.env.EMAIL_FROM?.trim();

  if (!from) {
    throw new Error(
      "EMAIL_FROM is required when EMAIL_PROVIDER=kirora.",
    );
  }

  const address = (
    from.match(/<([^<>]+)>/)?.[1] ?? from
  ).trim();

  const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;

  if (!emailPattern.test(address)) {
    throw new Error(
      "EMAIL_FROM must contain a valid email address.",
    );
  }

  return from;
}

function getKiroraApiUrl(): string {
  const configuredUrl = (
    process.env.KIRORA_API_URL ?? "https://api.kirora.io"
  ).trim();

  let url: URL;

  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error(
      "KIRORA_API_URL must be a valid absolute URL.",
    );
  }

  if (url.protocol !== "https:") {
    throw new Error(
      "KIRORA_API_URL must use HTTPS.",
    );
  }

  return configuredUrl.replace(/\/$/, "");
}

function validateKiroraConfiguration(): void {
  if (!process.env.KIRORA_API_KEY?.trim()) {
    throw new Error(
      "KIRORA_API_KEY is required when EMAIL_PROVIDER=kirora.",
    );
  }

  getKiroraSender();
  getKiroraApiUrl();
}

// ---------------------------------------------------------
// KIRORA EMAIL PROVIDER
// ---------------------------------------------------------

function createKiroraEmailService(): EmailService {
  return {
    async send(input) {
      const apiKey = process.env.KIRORA_API_KEY?.trim();

      if (!apiKey) {
        throw new Error(
          "KIRORA_API_KEY is not configured.",
        );
      }

      const from = getKiroraSender();
      const apiUrl = getKiroraApiUrl();

      const replyTo = process.env.EMAIL_REPLY_TO?.trim();

      const recipients = Array.isArray(input.to)
        ? input.to
        : [input.to];

      if (recipients.length !== 1) {
        throw new Error(
          "Kirora transactional email requires exactly one recipient per send.",
        );
      }

      const recipient = recipients[0];

      if (
        typeof recipient !== "string" ||
        !recipient.trim()
      ) {
        throw new Error(
          "Kirora email recipient is invalid.",
        );
      }

      const payload = {
        to: {
          email: recipient.trim().toLowerCase(),
        },

        sensitive: true,

        email: {
          from,
          subject: input.subject,
          html: input.html,

          ...(input.text
            ? { text: input.text }
            : {}),

          ...(replyTo
            ? { replyTo }
            : {}),
        },
      };

      const response = await fetch(
        `${apiUrl}/v1/transactional/messages`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),

          signal: AbortSignal.timeout(20_000),
        },
      );

      const result =
        (await response.json().catch(() => null)) as
          | KiroraSendResponse
          | null;

      if (!response.ok) {
        const detail =
          result?.error?.message ??
          result?.message ??
          "No error detail returned.";

        const code = result?.error?.code;

        throw new Error(
          `Kirora email request failed (${response.status})${
            code ? ` [${code}]` : ""
          }: ${detail}`,
        );
      }

      const emailMessage =
        result?.data?.messages?.find(
          (message) => message.channel === "email",
        );

      if (!emailMessage) {
        throw new Error(
          "Kirora returned no email message record.",
        );
      }

      // Kirora accepted the message. This is not proof of inbox delivery.
      console.info("[EMAIL][KIRORA_ACCEPTED]", {
        messageId: emailMessage.id,
        status: emailMessage.status,
        timestamp: new Date().toISOString(),
      });
    },
  };
}

// ---------------------------------------------------------
// EMAIL SERVICE FACTORY
// ---------------------------------------------------------

export function getEmailService(): EmailService {
  if (emailService) {
    return emailService;
  }

  const provider = getEmailProvider();

  if (
    process.env.NODE_ENV === "production" &&
    provider === "console"
  ) {
    throw new Error(
      "The console email provider is not allowed in production. Set EMAIL_PROVIDER=kirora or EMAIL_PROVIDER=resend.",
    );
  }

  let service: EmailService;

  switch (provider) {
    case "console":
      service = new ConsoleEmailService();
      break;

    case "resend":
      service = new ResendEmailService();
      break;

    case "kirora":
      validateKiroraConfiguration();
      service = createKiroraEmailService();
      break;
  }

  emailService = withEmailLogging(service, provider);

  console.info(
    `[EMAIL] Provider initialised: ${provider}`,
  );

  return emailService;
}

// ---------------------------------------------------------
// STARTUP CONFIGURATION VALIDATION
// ---------------------------------------------------------

export function assertEmailConfiguration(): void {
  const provider = getEmailProvider();

  if (
    process.env.NODE_ENV === "production" &&
    provider === "console"
  ) {
    throw new Error(
      "Production requires EMAIL_PROVIDER=kirora or EMAIL_PROVIDER=resend.",
    );
  }

  if (provider === "kirora") {
    validateKiroraConfiguration();
  }
}
