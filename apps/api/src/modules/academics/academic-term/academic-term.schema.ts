import { z } from "zod";

export const createTermSchema = z
  .object({
    academicSessionId: z
      .string()
      .uuid("Academic session ID must be a valid UUID"),

    name: z
      .string()
      .trim()
      .min(2, "Term name must be at least 2 characters")
      .max(100, "Term name must not exceed 100 characters"),

    startDate: z.coerce
      .date({
        message: "Start date must be a valid date",
      })
      .optional(),

    endDate: z.coerce
      .date({
        message: "End date must be a valid date",
      })
      .optional(),

    sequence: z
      .number()
      .int("Sequence must be a whole number")
      .min(1, "Sequence must be at least 1"),

    isCurrent: z
      .boolean()
      .optional()
      .default(false),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.endDate > data.startDate;
    },
    {
      message: "Term end date must be after start date",
      path: ["endDate"],
    },
  );

export const updateTermSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Term name must be at least 2 characters")
      .max(100, "Term name must not exceed 100 characters")
      .optional(),

    startDate: z.coerce
      .date({
        message: "Start date must be a valid date",
      })
      .nullable()
      .optional(),

    endDate: z.coerce
      .date({
        message: "End date must be a valid date",
      })
      .nullable()
      .optional(),

    sequence: z
      .number()
      .int("Sequence must be a whole number")
      .min(1, "Sequence must be at least 1")
      .optional(),

    isCurrent: z
      .boolean()
      .optional(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.endDate > data.startDate;
    },
    {
      message: "Term end date must be after start date",
      path: ["endDate"],
    },
  );

export type CreateTermInput = z.infer<typeof createTermSchema>;
export type UpdateTermInput = z.infer<typeof updateTermSchema>;