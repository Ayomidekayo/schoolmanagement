// import { api } from "../../../lib/api";

// export interface ApiResponse<T> {
//   success: boolean;
//   message?: string;
//   data: T;
// }

// export interface AcademicSession {
//   id: string;
//   name: string;
//   startDate?: string | null;
//   endDate?: string | null;
//   isCurrent: boolean;
//   isActive: boolean;
// }

// export interface AcademicTerm {
//   id: string;
//   name: string;
//   startDate?: string | null;
//   endDate?: string | null;
//   sequence: number;
//   isCurrent: boolean;
//   isActive: boolean;
// }

// export interface AcademicClass {
//   id: string;
//   name: string;
//   code: string;
//   levelId: string;
//   sequence?: number | null;
//   isActive: boolean;
// }

// export interface AcademicSection {
//   id: string;
//   name: string;
//   code: string;
//   classId: string;
//   capacity?: number | null;
//   isActive: boolean;
// }

// export interface AcademicProgram {
//   id: string;
//   name: string;
//   code: string;
//   description?: string | null;
//   isActive: boolean;
// }

// export async function getAcademicSessions(): Promise<
//   AcademicSession[]
// > {
//   const response =
//     await api<
//       ApiResponse<{
//         items: AcademicSession[];
//         pagination: {
//           page: number;
//           limit: number;
//           total: number;
//           totalPages: number;
//         };
//       }>
//     >("/academic-sessions?isActive=true&page=1&limit=100");

//   return response.data.items;
// }

// export async function getAcademicTerms(
//   academicSessionId: string,
// ): Promise<AcademicTerm[]> {
//   const response =
//     await api<
//       ApiResponse<{
//         terms: AcademicTerm[];
//       }>
//     >(
//       `/academic-terms/session/${academicSessionId}`,
//     );

//   return response.data.terms;
// }

// export async function getAcademicClasses(): Promise<
//   AcademicClass[]
// > {
//   const response =
//     await api<
//       ApiResponse<{
//         classes: AcademicClass[];
//       }>
//     >("/academic-classes");

//   return response.data.classes;
// }

// export async function getAcademicSections(
//   classId: string,
// ): Promise<AcademicSection[]> {
//   const params = new URLSearchParams({
//     classId,
//   });

//   const response =
//     await api<
//       ApiResponse<{
//         sections: AcademicSection[];
//       }>
//     >(`/sections?${params.toString()}`);

//   return response.data.sections;
// }

// export async function getAcademicPrograms(): Promise<
//   AcademicProgram[]
// > {
//   const response =
//     await api<
//       ApiResponse<{
//         programs: AcademicProgram[];
//       }>
//     >("/programs?isActive=true&limit=100");

//   return response.data.programs;
// }

import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AcademicSession {
  id: string;
  name: string;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent: boolean;
  isActive: boolean;
}

export interface AcademicTerm {
  id: string;
  name: string;
  startDate?: string | null;
  endDate?: string | null;
  sequence: number;
  isCurrent: boolean;
  isActive: boolean;
}

export interface AcademicClass {
  id: string;
  name: string;
  code: string;
  levelId: string;
  sequence?: number | null;
  isActive: boolean;
}

export interface AcademicSection {
  id: string;
  name: string;
  code: string;
  classId: string;
  capacity?: number | null;
  isActive: boolean;
}

export interface AcademicProgram {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
}

export interface CurrentAcademicContext {
  academicSessionId: string;
  academicSessionName: string;
  termId: string;
  termName: string;
  campusId: string | null;
}

/* These list endpoints remain available for other academic screens. */
export async function getAcademicSessions(): Promise<AcademicSession[]> {
  const response = await api<ApiResponse<{
    items: AcademicSession[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>>("/academic-sessions?isActive=true&page=1&limit=100");

  return response.data.items;
}

export async function getAcademicTerms(
  academicSessionId: string,
): Promise<AcademicTerm[]> {
  const response = await api<ApiResponse<{ terms: AcademicTerm[] }>>(
    `/academic-terms/session/${academicSessionId}`,
  );

  return response.data.terms;
}




export async function getAcademicClasses(): Promise<
  AcademicClass[]
> {
  const response = await api<
    ApiResponse<{
      items: AcademicClass[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
      academicContext: {
        academicSessionId: string;
        academicSessionName: string;
        termId: string;
        termName: string;
      };
    }>
  >("/academic-classes");

  return response.data.items;
}

export async function getAcademicSections(
  classId: string,
): Promise<AcademicSection[]> {
  const params = new URLSearchParams({
    classId,
  });

  const response = await api<
    ApiResponse<{
      items: AcademicSection[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
      academicContext: {
        academicSessionId: string;
        academicSessionName: string;
        termId: string;
        termName: string;
      };
    }>
  >(`/sections?${params.toString()}`);

  return response.data.items ?? [];
}

/**
 * Departments/programs are class-specific. Do not request the whole
 * school program list for a student's placement form.
 */
export async function getAcademicProgramsForClass(
  classId: string,
): Promise<AcademicProgram[]> {
  const response = await api<ApiResponse<{ programs: AcademicProgram[] }>>(
    `/programs/by-class/${classId}`,
  );

  return response.data.programs;
}
