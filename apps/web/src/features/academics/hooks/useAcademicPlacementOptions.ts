import { useQuery } from "@tanstack/react-query";

import {
  getAcademicClasses,
  getAcademicPrograms,
  getAcademicProgramsForClass,
  getAcademicSessions,
  getAcademicSessionsForResults,
  getAcademicTerms,
  getSections,
 
} from "../api/academic-placement.api.js";

export const academicPlacementKeys = {
  all: ["academic-placement"] as const,

  sessions: () =>
    [...academicPlacementKeys.all, "sessions"] as const,

  terms: (sessionId: string) =>
    [...academicPlacementKeys.all, "terms", sessionId] as const,

  classes: () =>
    [...academicPlacementKeys.all, "classes"] as const,

  sections: (classId: string) =>
    [...academicPlacementKeys.all, "sections", classId] as const,

  programs: () =>
    [...academicPlacementKeys.all, "programs"] as const,
};

export function useAcademicSessions() {
  return useQuery({
    queryKey: academicPlacementKeys.sessions(),

    queryFn: getAcademicSessions,
  });
}

// export function useTerms(sessionId?: string) {
//   return useQuery({
//     queryKey: academicPlacementKeys.terms(sessionId ?? ""),

//     queryFn: () => getTerms(sessionId!),

//     enabled: Boolean(sessionId),
//   });
// }



export function useAcademicClasses() {
  return useQuery({
    queryKey: academicPlacementKeys.classes(),

    queryFn: getAcademicClasses,
  });
}

export function useSections(classId?: string) {
  return useQuery({
    queryKey: academicPlacementKeys.sections(classId ?? ""),

    queryFn: () => getSections(classId!),

    enabled: Boolean(classId),
  });
}

export function useAcademicPrograms(enabled = true) {
  return useQuery({
    queryKey: academicPlacementKeys.programs(),

    queryFn: getAcademicPrograms,

    enabled,
  });
}



export function useAcademicProgramsForClass(
  classId?: string,
  programsEnabled = true,
) {
  const query = useQuery({
    queryKey: [
      "academic-placement",
      "programs",
      "by-class",
      classId ?? "",
    ],

    queryFn: () => getAcademicProgramsForClass(classId!),

    enabled: Boolean(classId) && programsEnabled,

    staleTime: 5 * 60 * 1000,
  });

  return {
    ...query,
    data: programsEnabled ? query.data : [],
  };
}







export function useAcademicTerms(sessionId?: string) {
  return useQuery({
    queryKey: academicPlacementKeys.terms(sessionId ?? ""),

    queryFn: () => getAcademicTerms(sessionId!),

    enabled: Boolean(sessionId),

    staleTime: 5 * 60 * 1000,
  });
}

// Keep the old hook name working for existing screens.
export function useTerms(sessionId?: string) {
  return useAcademicTerms(sessionId);
}




export function useAcademicSessionsForResults() {
  return useQuery({
    queryKey: [
      "academic-context",
      "results",
      "sessions",
      "historical",
    ],
    queryFn: getAcademicSessionsForResults,
    staleTime: 5 * 60 * 1000,
  });
}
