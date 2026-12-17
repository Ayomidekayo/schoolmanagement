import { useQuery } from "@tanstack/react-query";
import {
  lookupParents,
  lookupRoles,
  lookupStaff,
  lookupStudents,
  type StudentLookupFilters,
} from "../api/invitations.api";

export function useTeacherLookup(search: string, enabled = true) {
  return useQuery({
    queryKey: ["invitation-teacher-lookup", search],
    queryFn: async () => {
      const response = await lookupStaff(search, "TEACHER");
      // Defensively enforce the requested category on the client as well as
      // on the API. A misconfigured lookup must never mix staff categories.
      return {
        ...response,
        data: response.data.filter((person) => person.staffType === "TEACHER"),
      };
    },
    enabled,
    staleTime: 30_000,
  });
}

const NON_TEACHING_STAFF_TYPES = [
  "ADMINISTRATIVE",
  "ACCOUNTING",
  "SUPPORT",
  "OTHER",
] as const;

/**
 * Load eligible non-teaching profiles by their actual Staff.staffType.
 * The SchoolRole selected in the modal is the role the new account will
 * receive; it is not a field on an unlinked Staff profile.
 */
export function useStaffLookup(search: string, enabled = true) {
  return useQuery({
    queryKey: ["invitation-staff-lookup", search, NON_TEACHING_STAFF_TYPES],
    queryFn: async () => {
      const responses = await Promise.all(
        NON_TEACHING_STAFF_TYPES.map((staffType) =>
          lookupStaff(search, staffType),
        ),
      );

      const uniqueStaff = new Map<string, (typeof responses)[number]["data"][number]>();
      responses.forEach((response, index) => {
        const expectedType = NON_TEACHING_STAFF_TYPES[index];
        for (const person of response.data) {
          // Each response is checked against the exact category requested.
          // The allowed categories above exclude TEACHER, so a second
          // TEACHER comparison is both redundant and rejected by TypeScript.
          if (person.staffType !== expectedType) {
            continue;
          }
          uniqueStaff.set(person.id, person);
        }
      });

      const data = Array.from(uniqueStaff.values()).sort((left, right) => {
        const surname = left.lastName.localeCompare(right.lastName, undefined, {
          sensitivity: "base",
        });
        if (surname !== 0) return surname;

        const firstName = left.firstName.localeCompare(right.firstName, undefined, {
          sensitivity: "base",
        });
        if (firstName !== 0) return firstName;

        return (left.staffNumber ?? "").localeCompare(right.staffNumber ?? "");
      });

      return {
        success: responses.every((response) => response.success),
        message: "Eligible non-teaching staff retrieved successfully",
        data,
      };
    },
    enabled,
    staleTime: 30_000,
  });
}

export function useStudentLookup(
  search: string,
  enabled = true,
  filters: StudentLookupFilters = {},
) {
  return useQuery({
    queryKey: ["invitation-student-lookup", search, filters],
    queryFn: () => lookupStudents(search, filters),
    enabled,
    staleTime: 30_000,
  });
}

export function useParentLookup(search: string, enabled = true) {
  return useQuery({
    queryKey: ["invitation-parent-lookup", search],
    queryFn: () => lookupParents(search),
    enabled,
    staleTime: 30_000,
  });
}

export function useRoleLookup(search: string, enabled = true) {
  return useQuery({
    queryKey: ["invitation-active-school-role-lookup", search],
    queryFn: () => lookupRoles(search),
    enabled,
    staleTime: 5_000,
    refetchOnWindowFocus: true,
  });
}
