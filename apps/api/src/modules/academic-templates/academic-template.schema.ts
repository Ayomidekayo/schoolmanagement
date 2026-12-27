import { z } from "zod";

export const schoolTypeValues = [
  "EARLY_YEARS",
  "PRIMARY",
  "SECONDARY",
  "NURSERY_PRIMARY",
  "PRIMARY_SECONDARY",
  "NURSERY_PRIMARY_SECONDARY",
  "OTHER",
] as const;

export const educationSystemValues = [
  "NIGERIAN",
  "BRITISH",
  "AMERICAN",
  "OTHER",
] as const;

export const academicTemplateFiltersSchema = z
  .object({
    schoolType: z.enum(schoolTypeValues).optional(),
    educationSystem: z.enum(educationSystemValues).optional(),
  })
  .strict();

const templateSectionSchema = z.object({
  name: z.string().trim().min(1).max(100),

  code: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[A-Z0-9_-]+$/),

  sequence: z.number().int().min(1),
});

const templateClassSchema = z.object({
  name: z.string().trim().min(1).max(100),

  code: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[A-Z0-9_-]+$/),

  sequence: z.number().int().min(1),

 sections: z.array(templateSectionSchema).default([]),
});

const templateLevelSchema = z.object({
  name: z.string().trim().min(1).max(100),

  code: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[A-Z0-9_-]+$/),

  sequence: z.number().int().min(1),

  classes: z.array(templateClassSchema).min(1),
});

const templateTermSchema = z.object({
  name: z.string().trim().min(1).max(100),

  code: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[A-Z0-9_-]+$/),

  sequence: z.number().int().min(1),
});

export const academicTemplateProgramInputSchema = z
  .object({
    name: z.string().trim().min(2).max(80),

    code: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .regex(/^[A-Za-z0-9_-]+$/),

    sequence: z.number().int().positive(),

    classCodes: z
      .array(z.string().trim().min(1))
      .min(1)
      .max(100),
  })
  .strict();

export const createAcademicTemplateSchema = z.object({
  name: z.string().trim().min(2).max(100),

  code: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(/^[A-Z0-9_-]+$/),

  description: z.string().trim().max(500).optional(),

  supportedSchoolTypes: z
    .array(z.enum(schoolTypeValues))
    .min(1)
    .max(schoolTypeValues.length),

  supportedEducationSystems: z
    .array(z.enum(educationSystemValues))
    .min(1)
    .max(educationSystemValues.length),

  supportedCurriculumTypes: z
    .array(z.string().trim().min(1).max(100))
    .max(30)
    .optional()
    .default([]),

  levels: z.array(templateLevelSchema).min(1),

  terms: z.array(templateTermSchema).min(1),

  programs: z
    .array(academicTemplateProgramInputSchema)
    .max(50)
    .optional()
    .default([]),
});

export type CreateAcademicTemplateSchemaInput = z.infer<
  typeof createAcademicTemplateSchema
>;

export type AcademicTemplateFiltersInput = z.infer<
  typeof academicTemplateFiltersSchema
>;