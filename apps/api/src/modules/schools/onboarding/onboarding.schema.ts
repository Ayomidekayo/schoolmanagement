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

export const onboardingProgramInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Department name must be at least 2 characters.")
      .max(80),
    code: z
      .string()
      .trim()
      .min(2, "Department code must be at least 2 characters.")
      .max(30)
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Use letters, numbers, hyphens or underscores for the department code.",
      ),
    description: z.string().trim().max(500).nullable().optional(),
    classCodes: z
      .array(z.string().trim().min(1, "Select at least one class."))
      .min(1, "Select at least one class for this department.")
      .max(100),
  })
  .strict();

export const onboardingSubjectClassMappingSchema = z
  .object({
    classCode: z.string().trim().min(1).max(50),
    programCode: z.string().trim().min(1).max(30).nullable().optional(),
    isCompulsory: z.boolean().default(true),
  })
  .strict();

export const onboardingSubjectInputSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    code: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Use letters, numbers, hyphens or underscores for the subject code.",
      ),
      
    description: z.string().trim().max(500).nullable().optional(),
    isCompulsory: z.boolean().default(true),
    classMappings: z
      .array(onboardingSubjectClassMappingSchema)
      .min(1, "Allocate this subject to at least one class.")
      .max(500),
  })
  .strict();

export const completeSchoolOnboardingSchema = z
  .object({
    // School profile is required because templates are filtered by both values.
    schoolType: schoolTypeSchema,
    educationSystem: educationSystemSchema,
    templateCode: z.string().trim().min(2, "Template code is required.").max(50),
    sessionName: z
      .string()
      .trim()
      .min(2, "Session name must be at least 2 characters.")
      .max(100),
    sessionStartDate: z
      .coerce.date({ message: "Session start date must be a valid date" })
      .optional(),
    sessionEndDate: z
      .coerce.date({ message: "Session end date must be a valid date" })
      .optional(),
    currentTermCode: z
      .string()
      .trim()
      .min(1, "Current term is required.")
      .max(50),
      sectionEnabled: z.boolean().default(true),
    programEnabled: z.boolean().optional(),
    programLabel: z.string().trim().min(2).max(40).optional(),
    programs: z.array(onboardingProgramInputSchema).max(50).optional(),
    subjects: z.array(onboardingSubjectInputSchema).max(200).optional(),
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

    if (
      data.programEnabled === true &&
      data.programs !== undefined &&
      data.programs.length === 0
    ) {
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

    const subjectCodes = new Set<string>();
    const subjectNames = new Set<string>();

    for (const [subjectIndex, subject] of (data.subjects ?? []).entries()) {
      const code = subject.code.trim().toUpperCase();
      const name = subject.name.trim().toLocaleLowerCase();

      if (subjectCodes.has(code)) {
        ctx.addIssue({
          code: "custom",
          path: ["subjects", subjectIndex, "code"],
          message: `Subject code "${code}" is duplicated.`,
        });
      }
      subjectCodes.add(code);

      if (subjectNames.has(name)) {
        ctx.addIssue({
          code: "custom",
          path: ["subjects", subjectIndex, "name"],
          message: `Subject name "${subject.name}" is duplicated.`,
        });
      }
      subjectNames.add(name);

      const allocations = new Set<string>();
      const classWide = new Set<string>();
      const programmeSpecific = new Set<string>();

      for (const [mappingIndex, mapping] of subject.classMappings.entries()) {
        const classCode = mapping.classCode.trim().toUpperCase();
        const programCode = mapping.programCode?.trim().toUpperCase() || null;
        const key = `${classCode}::${programCode ?? "*"}`;

        if (allocations.has(key)) {
          ctx.addIssue({
            code: "custom",
            path: ["subjects", subjectIndex, "classMappings", mappingIndex],
            message: `This subject has a duplicate allocation for class "${classCode}".`,
          });
        }
        allocations.add(key);

        if (programCode) programmeSpecific.add(classCode);
        else classWide.add(classCode);

        if (programCode && data.programEnabled === false) {
          ctx.addIssue({
            code: "custom",
            path: ["subjects", subjectIndex, "classMappings", mappingIndex, "programCode"],
            message: "A department cannot be selected when departments are disabled.",
          });
        }
      }

      for (const classCode of classWide) {
        if (programmeSpecific.has(classCode)) {
          ctx.addIssue({
            code: "custom",
            path: ["subjects", subjectIndex, "classMappings"],
            message: `Subject "${subject.name}" cannot be allocated to the whole class and specific departments in "${classCode}" simultaneously.`,
          });
        }
      }
    }
  });

export type SchoolType = z.infer<typeof schoolTypeSchema>;
export type EducationSystem = z.infer<typeof educationSystemSchema>;
export type CompleteSchoolOnboardingInput = z.infer<
  typeof completeSchoolOnboardingSchema
>;
