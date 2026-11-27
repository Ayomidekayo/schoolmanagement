import { z } from "zod";

export const schoolTypeSchema = z.enum([
  "EARLY_YEARS",
  "PRIMARY",
  "SECONDARY",
  "NURSERY_PRIMARY",
  "PRIMARY_SECONDARY",
  "NURSERY_PRIMARY_SECONDARY",
  "OTHER",
]);

export const educationSystemSchema = z.enum([
  "NIGERIAN",
  "BRITISH",
  "AMERICAN",
  "OTHER",
]);

export const onboardingProgramInputSchema = z.object({
  name: z.string().trim().min(2, "Department name must be at least 2 characters.").max(80),
  code: z
    .string()
    .trim()
    .min(2, "Department code must be at least 2 characters.")
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, hyphens or underscores for the department code."),
  description: z.string().trim().max(500).nullable().optional(),
  classCodes: z
    .array(z.string().trim().min(1, "Select at least one class."))
    .min(1, "Select at least one class for this department.")
    .max(100),
}).strict();

export const completeSchoolOnboardingSchema = z
  .object({
    // School profile is required because templates are filtered by both values.
    schoolType: schoolTypeSchema,
    educationSystem: educationSystemSchema,

    templateCode: z.string().trim().min(2, "Template code is required.").max(50),
    sessionName: z.string().trim().min(2, "Session name must be at least 2 characters.").max(100),
    sessionStartDate: z.coerce.date({
      message: "Session start date must be a valid date",
    }).optional(),
    sessionEndDate: z.coerce.date({
      message: "Session end date must be a valid date",
    }).optional(),
    currentTermCode: z.string().trim().min(1, "Current term is required.").max(50),

    programEnabled: z.boolean().optional(),
    programLabel: z.string().trim().min(2).max(40).optional(),
    programs: z.array(onboardingProgramInputSchema).max(50).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.sessionStartDate &&
      data.sessionEndDate &&
      data.sessionEndDate <= data.sessionStartDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["sessionEndDate"],
        message: "Session end date must be after the start date",
      });
    }

    if (data.programEnabled === true && data.programs !== undefined && data.programs.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["programs"],
        message: "Add at least one department or disable academic departments.",
      });
    }

    const programCodes = new Set<string>();
    const programNames = new Set<string>();

    for (const [index, program] of (data.programs ?? []).entries()) {
      const code = program.code.trim().toUpperCase();
      const name = program.name.trim().toLocaleLowerCase();

      if (programCodes.has(code)) {
        ctx.addIssue({
          code: "custom",
          path: ["programs", index, "code"],
          message: `Department code "${code}" is duplicated.`,
        });
      }
      programCodes.add(code);

      if (programNames.has(name)) {
        ctx.addIssue({
          code: "custom",
          path: ["programs", index, "name"],
          message: `Department name "${program.name}" is duplicated.`,
        });
      }
      programNames.add(name);

      const classCodes = new Set<string>();
      for (const [classIndex, rawClassCode] of program.classCodes.entries()) {
        const classCode = rawClassCode.trim().toUpperCase();
        if (classCodes.has(classCode)) {
          ctx.addIssue({
            code: "custom",
            path: ["programs", index, "classCodes", classIndex],
            message: `Class "${classCode}" is selected more than once for this department.`,
          });
        }
        classCodes.add(classCode);
      }
    }
  });

export type SchoolType = z.infer<typeof schoolTypeSchema>;
export type EducationSystem = z.infer<typeof educationSystemSchema>;
export type CompleteSchoolOnboardingInput = z.infer<
  typeof completeSchoolOnboardingSchema
>;


