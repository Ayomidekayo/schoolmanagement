import { z } from "zod";

export const gradingComponentSchema = z.object({
  name: z.string().trim().min(2).max(100),

  type: z.enum([
    "ASSESSMENT",
    "EXAM",
  ]),

  weight: z.number().positive().max(100),
});

export const createGradingConfigurationSchema = z.object({
  academicSessionId: z.string().uuid(),

  termId: z.string().uuid().optional(),

  name: z.string().trim().min(2).max(150),

  components: z
    .array(gradingComponentSchema)
    .min(1)
    .max(20),
});