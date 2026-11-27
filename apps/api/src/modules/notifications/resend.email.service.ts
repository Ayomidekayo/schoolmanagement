import type {
  EmailService,
  SendEmailInput,
} from "./email.types.js";

export class ResendEmailService
  implements EmailService
{
  private readonly apiKey: string;
  private readonly from: string;

  constructor() {
    const apiKey =
      process.env.RESEND_API_KEY;

    const from =
      process.env.EMAIL_FROM;

    if (!apiKey) {
      throw new Error(
        "RESEND_API_KEY is not defined",
      );
    }

    if (!from) {
      throw new Error(
        "EMAIL_FROM is not defined",
      );
    }

    this.apiKey = apiKey;
    this.from = from;
  }

  async send(
    input: SendEmailInput,
  ): Promise<void> {
    const recipients = Array.isArray(
      input.to,
    )
      ? input.to
      : [input.to];

    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: this.from,
          to: recipients,
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      },
    );

    if (!response.ok) {
      const body =
        await response.text();

      throw new Error(
        `Resend email failed (${response.status}): ${body}`,
      );
    }
  }
}