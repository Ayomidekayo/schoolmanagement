


import { useQuery } from "@tanstack/react-query";
import { lookupParents, lookupRoles, lookupStaff, lookupStudents } from "../api/invitations.api";


export function useStaffLookup(
  search: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      "invitation-staff-lookup",
      search,
    ],
     queryFn: () => lookupStaff(search),
    enabled,
    staleTime: 30_000,
  });
}

export function useTeacherLookup(
  search: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      "invitation-teacher-lookup",
      search,
    ],
    queryFn: () =>
      lookupStaff(search, "TEACHER"),
    enabled,
    staleTime: 30_000,
  });
}

export function useStudentLookup(
  search: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      "invitation-student-lookup",
      search,
    ],
    queryFn: () => lookupStudents(search),
    enabled,
    staleTime: 30_000,
  });
}

export function useParentLookup(
  search: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      "invitation-parent-lookup",
      search,
    ],
    queryFn: () => lookupParents(search),
    enabled,
    staleTime: 30_000,
  });
}

export function useRoleLookup(
  search: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      "invitation-role-lookup",
      search,
    ],
    queryFn: () => lookupRoles(search),
    enabled,
    staleTime: 30_000,
  });
}