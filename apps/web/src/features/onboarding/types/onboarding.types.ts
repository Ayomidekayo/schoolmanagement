export type SchoolType =
  | "EARLY_YEARS"
  | "PRIMARY"
  | "SECONDARY"
  | "NURSERY_PRIMARY"
  | "PRIMARY_SECONDARY"
  | "NURSERY_PRIMARY_SECONDARY"
  | "OTHER";

export type EducationSystem =
  | "NIGERIAN"
  | "BRITISH"
  | "AMERICAN"
  | "OTHER";

export interface AcademicTemplateSection {
  id: string;
  name: string;
  code: string;
  sequence: number;
}

export interface AcademicTemplateClass {
  id: string;
  name: string;
  code: string;
  sequence: number;
  sections: AcademicTemplateSection[];
}

export interface AcademicTemplateLevel {
  id: string;
  name: string;
  code: string;
  sequence: number;
  classes: AcademicTemplateClass[];
}

export interface AcademicTemplateTerm {
  id: string;
  name: string;
  code: string;
  sequence: number;
}

/** A department/programme suggested by a global academic template. */
export interface AcademicTemplateProgram {
  id: string;
  name: string;
  code: string;
  sequence: number;
  /** Class codes to which this suggestion applies. */
  classCodes?: string[];
}

export interface AcademicTemplate {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
  supportedSchoolTypes?: SchoolType[];
  supportedEducationSystems?: EducationSystem[];
  supportedCurriculumTypes?: string[];
  levels: AcademicTemplateLevel[];
  terms: AcademicTemplateTerm[];
  programs?: AcademicTemplateProgram[];
}

export interface AcademicTemplateFilters {
  schoolType?: SchoolType;
  educationSystem?: EducationSystem;
}

/** One department/programme to create for the school during onboarding. */
export interface OnboardingProgramInput {
  name: string;
  code: string;
  description?: string | null;
  classCodes: string[];
}

export interface CompleteSchoolOnboardingInput {
  schoolType: SchoolType;
  educationSystem: EducationSystem;
  templateCode: string;
  sessionName: string;
  sessionStartDate?: string;
  sessionEndDate?: string;
  currentTermCode: string;
  onboardingCompleted: boolean;
onboardingSkippedAt: string | null;

  /** Whether the school wants to use departments/programmes. */
  programEnabled?: boolean;

  /** The terminology displayed in the school UI, e.g. Department or Track. */
  programLabel?: string;

  /** Customised school list. When omitted, the backend uses template suggestions. */
  programs?: OnboardingProgramInput[];
}

export interface CompleteSchoolOnboardingResponse {
  templateId: string;
  sessionId: string;
  currentTermId: string | null;
  levelsCreated: number;
  classesCreated: number;
  sectionsCreated: number;
  termsCreated: number;
  programsCreated: number;
  programClassMappingsCreated: number;
  programEnabled: boolean;
  programLabel: string;
}
