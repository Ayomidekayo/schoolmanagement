import { EmailService, SendEmailInput } from "../notifications/email.types.js";


interface ResendApiResponse {
  id?: string;
  message?: string;
  name?: string;
}

export class ResendEmailService implements EmailService {
  private readonly apiKey: string;
  private readonly from: string;
  private readonly replyTo?: string;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.EMAIL_FROM?.trim();
    const replyTo = process.env.EMAIL_REPLY_TO?.trim();

    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not defined.");
    }

    if (!from) {
      throw new Error("EMAIL_FROM is not defined.");
    }

    this.apiKey = apiKey;
    this.from = from;
    this.replyTo = replyTo || undefined;
  }

  async send(input: SendEmailInput): Promise<void> {
    const recipients = Array.isArray(input.to)
      ? input.to
      : [input.to];

    if (recipients.length === 0) {
      throw new Error("At least one email recipient is required.");
    }

    const payload = {
      from: this.from,
      to: recipients,
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(this.replyTo
        ? { reply_to: [this.replyTo] }
        : {}),
    };

    let response: Response;

    try {
      response = await fetch(
        "https://api.resend.com/emails",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(15_000),
        },
      );
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? `Unable to reach Resend: ${error.message}`
          : "Unable to reach Resend.",
      );
    }

    let result: ResendApiResponse | null = null;

    try {
      result = (await response.json()) as ResendApiResponse;
    } catch {
      // The response was not valid JSON.
    }

    if (!response.ok) {
      throw new Error(
        `Resend rejected the email (${response.status}): ${
          result?.message ?? response.statusText
        }`,
      );
    }

    if (!result?.id) {
      throw new Error(
        "Resend returned a successful HTTP response without an email ID.",
      );
    }

    console.info("[EMAIL] Resend accepted email:", result.id);
  }
}