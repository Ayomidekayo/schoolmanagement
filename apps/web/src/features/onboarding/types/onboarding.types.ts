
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

/** Maps a suggested subject to a class or specific programme. */
export interface AcademicTemplateSubjectMapping {
  classCode?: string;
  programCode?: string | null;

  academicClass?: {
    code: string;
  };

  program?: {
    code: string;
  } | null;

  isCompulsory?: boolean;
}

/** A subject suggested by a global academic template. */
export interface AcademicTemplateSubject {
  id?: string;
  name: string;
  code: string;
  description?: string | null;
  isCompulsory?: boolean;
  sequence?: number;
  classMappings?: AcademicTemplateSubjectMapping[];
}

/** Class/programme allocation submitted during onboarding. */
export interface OnboardingSubjectClassMappingInput {
  classCode: string;
  programCode?: string | null;
  isCompulsory: boolean;
}

/** Subject submitted for creation during school onboarding. */
export interface OnboardingSubjectInput {
  name: string;
  code: string;
  description?: string | null;
  isCompulsory: boolean;
  classMappings: OnboardingSubjectClassMappingInput[];
}

export interface AcademicTemplate {
  id: string;
  name: string;
  code: string;
  description: string | null;

  // Existing property retained.
  subject: string | null;

  isActive: boolean;

  supportedSchoolTypes?: SchoolType[];
  supportedEducationSystems?: EducationSystem[];
  supportedCurriculumTypes?: string[];

  levels: AcademicTemplateLevel[];
  terms: AcademicTemplateTerm[];

  // Programme suggestions.
  programs?: AcademicTemplateProgram[];

  // New: subject suggestions.
  subjects?: AcademicTemplateSubject[];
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

  /** Whether the school wants to use departments/programmes. */
  programEnabled?: boolean;

  /** The terminology displayed in the school UI, e.g. Department or Track. */
  programLabel?: string;

  /** Customised school programme list. */
  programs?: OnboardingProgramInput[];

  /** Customised subjects and their class/programme allocations. */
  subjects?: OnboardingSubjectInput[];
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

  /** Subject creation counts returned by the backend. */
  subjectsCreated?: number;
  classSubjectMappingsCreated?: number;

  programEnabled: boolean;
  programLabel: string;
}
