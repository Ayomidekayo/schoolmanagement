// import { useQuery } from "@tanstack/react-query";

// import {
//   getAcademicClasses,
//   getAcademicPrograms,
//   getAcademicSessions,
//   getSections,
//   getTerms,
// } from "../api/academic-placement.api";

// export const academicPlacementKeys = {
//   all: ["academic-placement"] as const,

//   sessions: () =>
//     [...academicPlacementKeys.all, "sessions"] as const,

//   terms: (sessionId: string) =>
//     [...academicPlacementKeys.all, "terms", sessionId] as const,

//   classes: () =>
//     [...academicPlacementKeys.all, "classes"] as const,

//   sections: (classId: string) =>
//     [...academicPlacementKeys.all, "sections", classId] as const,

//   programs: () =>
//     [...academicPlacementKeys.all, "programs"] as const,
// };

// export function useAcademicSessions() {
//   return useQuery({
//     queryKey: academicPlacementKeys.sessions(),

//     queryFn: getAcademicSessions,
//   });
// }

// export function useTerms(sessionId?: string) {
//   return useQuery({
//     queryKey: academicPlacementKeys.terms(sessionId ?? ""),

//     queryFn: () => getTerms(sessionId!),

//     enabled: Boolean(sessionId),
//   });
// }

// export function useAcademicClasses() {
//   return useQuery({
//     queryKey: academicPlacementKeys.classes(),

//     queryFn: getAcademicClasses,
//   });
// }

// export function useSections(classId?: string) {
//   return useQuery({
//     queryKey: academicPlacementKeys.sections(classId ?? ""),

//     queryFn: () => getSections(classId!),

//     enabled: Boolean(classId),
//   });
// }

// export function useAcademicPrograms(enabled = true) {
//   return useQuery({
//     queryKey: academicPlacementKeys.programs(),

//     queryFn: getAcademicPrograms,

//     enabled,
//   });
// }


