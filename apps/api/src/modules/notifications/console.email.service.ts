import type {
  EmailService,
  SendEmailInput,
} from "./email.types.js";

export class ConsoleEmailService
  implements EmailService
{
  async send(
    input: SendEmailInput,
  ): Promise<void> {
    const recipients =
      Array.isArray(input.to)
        ? input.to.join(", ")
        : input.to;

    console.log(
      "\n========== DEV EMAIL ==========",
    );

    console.log("To:", recipients);
    console.log(
      "Subject:",
      input.subject,
    );
    console.log(
      "Text:",
      input.text ?? "(HTML email)",
    );

    console.log(
      "================================\n",
    );
  }
}