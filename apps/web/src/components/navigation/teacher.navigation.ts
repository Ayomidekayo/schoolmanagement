import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  FileText,
  BarChart3,
  CalendarDays,
  Megaphone,
} from "lucide-react";

import type { NavigationGroup } from "./navigation.types";

export const teacherNavigation:
  NavigationGroup[] = [
    {
      label: "Overview",
      items: [
        {
          label: "Dashboard",
          path: "/teacher",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      label: "Teaching",
      items: [
        {
          label: "My Classes",
          path: "/teacher/classes",
          icon: GraduationCap,
          permission:
            "SCHOOL.CLASSES.VIEW",
        },

        {
          label: "My Students",
          path: "/teacher/students",
          icon: Users,
          permission:
            "SCHOOL.STUDENTS.VIEW",
        },

        {
          label: "Subjects",
          path: "/teacher/subjects",
          icon: BookOpen,
          permission:
            "SCHOOL.SUBJECTS.VIEW",
        },

        {
          label: "Timetable",
          path: "/teacher/timetable",
          icon: CalendarDays,
          permission:
            "SCHOOL.CALENDAR.VIEW",
        },
      ],
    },

    {
      label: "Assessment",
      items: [
        {
          label: "Attendance",
          path: "/teacher/attendance",
          icon: ClipboardCheck,
          permission:
            "SCHOOL.ATTENDANCE.VIEW",
        },

        {
          label: "Examinations",
          path: "/teacher/examinations",
          icon: FileText,
          permission:
            "SCHOOL.EXAMINATIONS.VIEW",
        },

        {
          label: "Results",
          path: "/teacher/results",
          icon: BarChart3,
          permission:
            "SCHOOL.RESULTS.VIEW",
        },
      ],
    },

    {
      label: "Communication",
      items: [
        {
          label: "Announcements",
          path: "/teacher/announcements",
          icon: Megaphone,
          permission:
            "SCHOOL.ANNOUNCEMENTS.VIEW",
        },
      ],
    },
  ];