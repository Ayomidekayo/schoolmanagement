import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../../../features/auth/useAuth";
import {
  getMyStudentDashboard,
  getMyStudentEnrollments,
  getMyStudentAttendance,
  getMyStudentProfile,
  getMyStudentTimetable,
} from "../api/student-portal.api";

export const studentPortalKeys = {
  all: ["student-portal"] as const,
  account: (schoolId: string, userId: string) =>
    [...studentPortalKeys.all, schoolId, userId] as const,
  profile: (schoolId: string, userId: string) =>
    [...studentPortalKeys.account(schoolId, userId), "profile"] as const,
  dashboard: (schoolId: string, userId: string) =>
    [...studentPortalKeys.account(schoolId, userId), "dashboard"] as const,
  enrollments: (schoolId: string, userId: string) =>
    [...studentPortalKeys.account(schoolId, userId), "enrollments"] as const,
  attendance: (schoolId: string, userId: string) =>
    [...studentPortalKeys.account(schoolId, userId), "attendance"] as const,
};

function useStudentPortalAccount() {
  const { user, school, isAuthenticated } = useAuth();

  return {
    schoolId: school?.id ?? "",
    userId: user?.id ?? "",
    enabled: Boolean(isAuthenticated && school?.id && user?.id),
  };
}

export function useMyStudentProfile() {
  const account = useStudentPortalAccount();

  return useQuery({
    queryKey: studentPortalKeys.profile(account.schoolId, account.userId),
    queryFn: getMyStudentProfile,
    enabled: account.enabled,
    staleTime: 60_000,
  });
}

export function useStudentDashboard() {
  const account = useStudentPortalAccount();

  return useQuery({
    queryKey: studentPortalKeys.dashboard(account.schoolId, account.userId),
    queryFn: getMyStudentDashboard,
    enabled: account.enabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useMyStudentEnrollments() {
  const account = useStudentPortalAccount();

  return useQuery({
    queryKey: studentPortalKeys.enrollments(account.schoolId, account.userId),
    queryFn: getMyStudentEnrollments,
    enabled: account.enabled,
    staleTime: 60_000,
  });
}


export function useMyStudentAttendance() {
  const account = useStudentPortalAccount();

  return useQuery({
    queryKey: studentPortalKeys.attendance(account.schoolId, account.userId),
    queryFn: getMyStudentAttendance,
    enabled: account.enabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}


export const studentTimetableKeys = {
  all: ["student-portal", "timetable"] as const,
  account: (schoolId: string, userId: string) =>
    [...studentTimetableKeys.all, schoolId, userId] as const,
};

export function useMyStudentTimetable() {
  const { user, school, isAuthenticated } = useAuth();
  const schoolId = school?.id ?? "";
  const userId = user?.id ?? "";

  return useQuery({
    queryKey: studentTimetableKeys.account(schoolId, userId),
    queryFn: getMyStudentTimetable,
    enabled: Boolean(isAuthenticated && schoolId && userId),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}



