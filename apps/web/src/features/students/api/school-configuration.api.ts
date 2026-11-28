import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export type EducationSystem =
  | "NIGERIAN"
  | "BRITISH"
  | "AMERICAN"
  | "CUSTOM";

export type AcademicPeriodType =
  | "TERM"
  | "SEMESTER"
  | "TRIMESTER"
  | "QUARTER"
  | "CUSTOM";

export interface SchoolConfiguration {
  id: string;
  schoolId: string;

  academicTemplateId?: string | null;

  schoolType?: string | null;
  curriculumType?: string | null;

  educationSystem: EducationSystem;

  academicPeriodType: AcademicPeriodType;
  academicPeriodLabel: string;

  levelLabel: string;

  programEnabled: boolean;
  programLabel: string;

  sectionEnabled: boolean;
onboardingCompleted: boolean;


onboardingSkippedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function getSchoolConfiguration(): Promise<SchoolConfiguration> {
  const response =
    await api<ApiResponse<SchoolConfiguration>>(
      "/school/configuration",
    );

  return response.data;
}