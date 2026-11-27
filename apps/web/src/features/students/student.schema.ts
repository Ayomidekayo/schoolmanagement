import { z } from "zod";

export const createStudentFormSchema = z.object({
  admissionNumber: z
    .string()
    .trim()
    .min(1, "Admission number is required")
    .max(50, "Admission number must not exceed 50 characters"),

  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(100, "First name must not exceed 100 characters"),

  middleName: z
    .string()
    .trim()
    .max(100, "Middle name must not exceed 100 characters")
    .optional(),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(100, "Last name must not exceed 100 characters"),

  dateOfBirth: z
    .string()
    .optional(),

  gender: z
    .enum(["MALE", "FEMALE", "OTHER"])
    .optional(),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number must not exceed 30 characters")
    .optional(),

  address: z
    .string()
    .trim()
    .max(500, "Address must not exceed 500 characters")
    .optional(),
});

export type CreateStudentFormInput = z.infer<
  typeof createStudentFormSchema
>;