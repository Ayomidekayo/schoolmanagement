export interface SchoolOnboardingSummary {
  onboardingCompleted: boolean;
  configuration: {
    schoolType: string | null;
    educationSystem: string;
    sectionEnabled: boolean;
    programEnabled: boolean;
    programLabel: string;
    academicPeriodLabel: string;
    levelLabel: string;
    academicTemplate: {
      id: string;
      name: string;
      code: string;
      description: string | null;
    } | null;
  } | null;
  levels: Array<{
    id: string;
    name: string;
    code: string;
    sequence: number;
    classes: Array<{
      id: string;
      name: string;
      code: string;
      sequence: number | null;
      sections: Array<{
        id: string;
        name: string;
        code: string;
        sequence: number | null;
      }>;
    }>;
  }>;
  programs: Array<{
    id: string;
    name: string;
    code: string;
    description: string | null;
    classes: Array<{
      id: string;
      name: string;
      code: string;
    }>;
  }>;
  subjects: Array<{
    id: string;
    name: string;
    code: string;
    description: string | null;
    isCompulsory: boolean;
    classMappings: Array<{
      classId: string;
      className: string;
      classCode: string;
      programId: string | null;
      programName: string | null;
      programCode: string | null;
      isCompulsory: boolean;
    }>;
  }>;
  academicSession: {
    id: string;
    name: string;
    startDate: string | null;
    endDate: string | null;
    terms: Array<{
      id: string;
      name: string;
      sequence: number;
      isCurrent: boolean;
      startDate: string | null;
      endDate: string | null;
    }>;
  } | null;
}
