export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export interface EmailService {
  send(input: SendEmailInput): Promise<void>;
}