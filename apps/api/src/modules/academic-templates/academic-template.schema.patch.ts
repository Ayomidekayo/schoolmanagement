// Add this reusable schema and the `programs` property to the existing
// createAcademicTemplateSchema. Preserve its current name/code/levels/terms
// validation and strictness.
import { z } from "zod";

export const createAcademicTemplateProgramSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/),
  sequence: z.number().int().positive(),
  levelCodes: z.array(z.string().trim().min(1)).min(1).max(50),
}).strict();

// Add inside the existing z.object({ ... }):
// programs: z.array(createAcademicTemplateProgramSchema).max(50).optional().default([]),


/**
 * Merge `academicTemplateProgramInputSchema` into the existing
 * academic-template creation schema. Keep all existing level/class/section
 * and term validation unchanged.
 */
export const academicTemplateProgramInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/),
  sequence: z.number().int().positive(),
  /** Class codes belonging to AcademicTemplateClass in this template. */
  classCodes: z.array(z.string().trim().min(1)).min(1).max(100),
}).strict();

// Add this property inside the existing createAcademicTemplateSchema object:
// programs: z.array(academicTemplateProgramInputSchema).max(50).optional(),
//
// The service performs cross-field checks that classCodes refer to classes
// defined in the same template and that department sequences/codes are unique.
