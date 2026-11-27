import {
  LayoutDashboard,
  GraduationCap,
  ClipboardCheck,
  FileText,
  BarChart3,
  CalendarDays,
  Megaphone,
  WalletCards,
} from "lucide-react";

import type { NavigationGroup } from "./navigation.types";

export const parentNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/parent",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "My Children",
    items: [
      {
        label: "Children",
        path: "/parent/children",
        icon: GraduationCap,
        permission: "SCHOOL.STUDENTS.VIEW",
      },
      {
        label: "Attendance",
        path: "/parent/attendance",
        icon: ClipboardCheck,
        permission: "SCHOOL.ATTENDANCE.VIEW",
      },
      {
        label: "Results",
        path: "/parent/results",
        icon: BarChart3,
        permission: "SCHOOL.RESULTS.VIEW",
      },
      {
        label: "Examinations",
        path: "/parent/examinations",
        icon: FileText,
        permission: "SCHOOL.EXAMINATIONS.VIEW",
      },
    ],
  },

  {
    label: "School",
    items: [
      {
        label: "Calendar",
        path: "/parent/calendar",
        icon: CalendarDays,
        permission: "SCHOOL.CALENDAR.VIEW",
      },
      {
        label: "Announcements",
        path: "/parent/announcements",
        icon: Megaphone,
        permission: "SCHOOL.ANNOUNCEMENTS.VIEW",
      },
    ],
  },

  {
    label: "Finance",
    items: [
      {
        label: "Fees & Payments",
        path: "/parent/fees",
        icon: WalletCards,
        permission: "SCHOOL.FINANCE.VIEW",
      },
    ],
  },
];