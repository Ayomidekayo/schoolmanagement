
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getAcademicClasses,
  getAcademicProgramsForClass,
  getAcademicSections,
  getAcademicSessions,
  getAcademicTerms,
} from "../api/academic-placement.api";

export const academicPlacementKeys = {
  all: ["academic-placement"] as const,
  sessions: () => [...academicPlacementKeys.all, "sessions"] as const,
  terms: (sessionId: string) =>
    [...academicPlacementKeys.all, "terms", sessionId] as const,
  classes: () => [...academicPlacementKeys.all, "classes"] as const,
  sections: (classId: string) =>
    [...academicPlacementKeys.all, "sections", classId] as const,
  programs: (classId: string) =>
    [...academicPlacementKeys.all, "programs", "class", classId] as const,
};

function usePlacementQueryError(error: unknown, message: string) {
  useEffect(() => {
    if (!error) return;

    console.error(message, error);
    toast.error(message, {
      description:
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
    });
  }, [error, message]);
}

export function useAcademicSessions() {
  const query = useQuery({
    queryKey: academicPlacementKeys.sessions(),
    queryFn: getAcademicSessions,
    staleTime: 5 * 60 * 1000,
  });

  usePlacementQueryError(query.error, "Unable to load academic sessions");
  return query;
}

export function useAcademicTerms(sessionId?: string) {
  const query = useQuery({
    queryKey: academicPlacementKeys.terms(sessionId ?? ""),
    queryFn: () => getAcademicTerms(sessionId!),
    enabled: Boolean(sessionId),
    staleTime: 5 * 60 * 1000,
  });

  usePlacementQueryError(query.error, "Unable to load academic terms");
  return query;
}

export function useAcademicClasses() {
  const query = useQuery({
    queryKey: academicPlacementKeys.classes(),
    queryFn: getAcademicClasses,
    staleTime: 5 * 60 * 1000,
  });

  usePlacementQueryError(query.error, "Unable to load academic classes");
  return query;
}

export function useAcademicSections(classId?: string) {
  const query = useQuery({
    queryKey: academicPlacementKeys.sections(classId ?? ""),
    queryFn: () => getAcademicSections(classId!),
    enabled: Boolean(classId),
    staleTime: 5 * 60 * 1000,
  });

  usePlacementQueryError(query.error, "Unable to load class sections");
  return query;
}

/**
 * `enabled` is separated from `classId` so callers can keep the query
 * disabled until SchoolConfiguration confirms that programs are enabled.
 */
export function useAcademicPrograms(
  classId?: string,
  enabled = true,
) {
  const query = useQuery({
    queryKey: academicPlacementKeys.programs(classId ?? ""),
    queryFn: () => getAcademicProgramsForClass(classId!),
    enabled: Boolean(classId) && enabled,
    staleTime: 5 * 60 * 1000,
  });

  usePlacementQueryError(query.error, "Unable to load class departments");
  return query;
}
