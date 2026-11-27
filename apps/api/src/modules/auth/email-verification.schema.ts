import { z } from "zod";

export const resendEmailVerificationSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((value) => value.toLowerCase()),
});

export type ResendEmailVerificationInput = z.infer<
  typeof resendEmailVerificationSchema
>;