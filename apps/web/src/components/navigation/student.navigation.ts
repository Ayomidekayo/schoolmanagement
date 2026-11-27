import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  FileText,
  BarChart3,
  CalendarDays,
  Megaphone,
} from "lucide-react";

import type { NavigationGroup } from "./navigation.types";

export const studentNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard/student",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "My Learning",
    items: [
      {
        label: "My Classes",
        path: "/student/classes",
        icon: GraduationCap,
      },
      {
        label: "My Subjects",
        path: "/student/subjects",
        icon: BookOpen,
      },
      {
        label: "Timetable",
        path: "/student/timetable",
        icon: CalendarDays,
      },
    ],
  },

  {
    label: "Academic Progress",
    items: [
      {
        label: "Attendance",
        path: "/student/attendance",
        icon: ClipboardCheck,
      },
      {
        label: "Examinations",
        path: "/student/examinations",
        icon: FileText,
      },
      {
        label: "Results",
        path: "/student/results",
        icon: BarChart3,
      },
    ],
  },

  {
    label: "Communication",
    items: [
      {
        label: "Announcements",
        path: "/student/announcements",
        icon: Megaphone,
      },
      {
        label: "Calendar",
        path: "/student/calendar",
        icon: CalendarDays,
      },
    ],
  },
];