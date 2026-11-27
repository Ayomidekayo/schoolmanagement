export interface AcademicTemplateSection {
  id: string;
  name: string;
  code: string;
  capacity: number | null;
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

export interface AcademicTemplate {
  id: string;
  name: string;
  code: string;
  country: string;
  description: string | null;
  isActive: boolean;
  terms: AcademicTemplateTerm[];
  levels: AcademicTemplateLevel[];
  createdAt: string;
  updatedAt: string;
}

export interface AcademicTemplateListResponse {
  items: AcademicTemplate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
