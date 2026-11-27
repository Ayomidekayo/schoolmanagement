import { z } from "zod";

export const registerSchoolSchema = z
  .object({
    schoolName: z
      .string()
      .trim()
      .min(2, "School name must be at least 2 characters")
      .max(200, "School name must not exceed 200 characters"),

    schoolEmail: z
      .string()
      .trim()
      .email("Please enter a valid school email address")
      .transform((value) => value.toLowerCase()),

    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(100),

    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters")
      .max(100),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .transform((value) => value.toLowerCase()),

    phone: z
      .string()
      .trim()
      .max(30, "Phone number must not exceed 30 characters")
      .optional(),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100),

    confirmPassword: z.string().min(8, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .transform((value) => value.toLowerCase()),

  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(20, "Verification token is required"),
});

export type RegisterSchoolInput = z.infer<typeof registerSchoolSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
