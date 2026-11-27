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

export interface AcademicTemplateFilters {
  schoolType?: SchoolType;
  educationSystem?: EducationSystem;
}

export interface CreateAcademicTemplateSectionInput {
  name: string;
  code: string;
  sequence: number;
}

export interface CreateAcademicTemplateClassInput {
  name: string;
  code: string;
  sequence: number;
  sections: CreateAcademicTemplateSectionInput[];
}

export interface CreateAcademicTemplateLevelInput {
  name: string;
  code: string;
  sequence: number;
  classes: CreateAcademicTemplateClassInput[];
}

export interface CreateAcademicTemplateTermInput {
  name: string;
  code: string;
  sequence: number;
}

export interface CreateAcademicTemplateProgramInput {
  name: string;
  code: string;
  sequence: number;
  classCodes: string[];
}

export interface CreateAcademicTemplateInput {
  name: string;
  code: string;
  description?: string;

  supportedSchoolTypes: SchoolType[];
  supportedEducationSystems: EducationSystem[];
  supportedCurriculumTypes?: string[];

  levels: CreateAcademicTemplateLevelInput[];
  terms: CreateAcademicTemplateTermInput[];
  programs?: CreateAcademicTemplateProgramInput[];
}