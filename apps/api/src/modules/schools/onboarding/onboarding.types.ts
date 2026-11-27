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
  sessionStartDate?: Date;
  sessionEndDate?: Date;
  currentTermCode: string;

  programEnabled?: boolean;
  programLabel?: string;
  programs?: OnboardingProgramInput[];
}