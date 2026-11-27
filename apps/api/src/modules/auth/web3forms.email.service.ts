import { EmailService, SendEmailInput } from "../notifications";


export class Web3FormsEmailService
  implements EmailService
{
  private readonly accessKey: string;

  constructor() {
    const accessKey =
      process.env.WEB3FORMS_ACCESS_KEY;

    if (!accessKey) {
      throw new Error(
        "WEB3FORMS_ACCESS_KEY is not defined",
      );
    }

    this.accessKey = accessKey;
  }

  async send(
    input: SendEmailInput,
  ): Promise<void> {
    const formData = new FormData();

    formData.append(
      "access_key",
      this.accessKey,
    );

    formData.append(
      "email",
      input.to,
    );

    formData.append(
      "subject",
      input.subject,
    );

    formData.append(
      "message",
      input.html,
    );

    console.log(
      `[EMAIL] Sending email to ${input.to}...`,
    );

    try {
      const response = await fetch(
        "https://api.web3forms.com/submit",
        {
          method: "POST",
          body: formData,
        },
      );

      const result =
        (await response.json()) as {
          success?: boolean;
          message?: string;
        };

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ??
            `Web3Forms request failed with status ${response.status}`,
        );
      }

      console.log(
        `[EMAIL] Email sent successfully to ${input.to}`,
      );

      console.log(
        `[EMAIL] Provider response: ${
          result.message ?? "Success"
        }`,
      );
    } catch (error) {
      console.error(
        `[EMAIL] Failed to send email to ${input.to}`,
        error,
      );

      throw error;
    }
  }
}