import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("A valid email address is required"),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(20, "Reset token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
