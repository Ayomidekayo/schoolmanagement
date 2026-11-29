export type SchoolType =
  | "EARLY_YEARS"
  | "PRIMARY"
  | "SECONDARY"
  | "NURSERY_PRIMARY"
  | "PRIMARY_SECONDARY"
  | "NURSERY_PRIMARY_SECONDARY"
  | "OTHER";

export type EducationSystem = "NIGERIAN" | "BRITISH" | "AMERICAN" | "OTHER";

export interface OnboardingProgramInput {
  name: string;
  code: string;
  description?: string | null;
  classCodes: string[];
}

export interface OnboardingSubjectClassMappingInput {
  classCode: string;
  /** Omit or use null for a class-wide subject; otherwise use a programme code. */
  programCode?: string | null;
  /** Compulsory status for this class/programme allocation. */
  isCompulsory: boolean;
}

export interface OnboardingSubjectInput {
  name: string;
  code: string;
  description?: string | null;
  /** Default compulsory status stored on the school's Subject catalogue row. */
  isCompulsory: boolean;
  classMappings: OnboardingSubjectClassMappingInput[];
}

export interface CompleteSchoolOnboardingInput {
  schoolType: SchoolType;
  educationSystem: EducationSystem;
  templateCode: string;
  sessionName: string;
  sessionStartDate?: Date;
  sessionEndDate?: Date;
  currentTermCode: string;
  programEnabled?: boolean;
  programLabel?: string;
  programs?: OnboardingProgramInput[];
  /**
   * undefined = use the selected template's subject suggestions;
   * [] = intentionally create no subjects during onboarding.
   */
  subjects?: OnboardingSubjectInput[];
}
