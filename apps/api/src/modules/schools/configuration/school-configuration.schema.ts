import { z } from "zod";

export const updateSchoolConfigurationSchema = z.object({
  academicTemplateId: z
    .string()
    .uuid("Academic template ID must be a valid UUID")
    .nullable()
    .optional(),

  schoolType: z
    .string()
    .trim()
    .max(100)
    .nullable()
    .optional(),

  curriculumType: z
    .string()
    .trim()
    .max(100)
    .nullable()
    .optional(),

  educationSystem: z
    .enum([
      "NIGERIAN",
      "BRITISH",
      "AMERICAN",
      "CUSTOM",
    ])
    .optional(),

  academicPeriodType: z
    .enum([
      "TERM",
      "SEMESTER",
      "TRIMESTER",
      "QUARTER",
      "CUSTOM",
    ])
    .optional(),

  academicPeriodLabel: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .optional(),

  levelLabel: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .optional(),

  programEnabled: z
    .boolean()
    .optional(),

  programLabel: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .optional(),

  sectionEnabled: z
    .boolean()
    .optional(),

  onboardingCompleted: z
    .boolean()
    .optional(),
});

export type UpdateSchoolConfigurationInput =
  z.infer<typeof updateSchoolConfigurationSchema>;