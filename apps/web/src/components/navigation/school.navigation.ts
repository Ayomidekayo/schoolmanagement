import {
  LayoutDashboard,
  GraduationCap,
  Users,
  UserRound,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  BarChart3,
  Megaphone,
  WalletCards,
  Sparkles,
  Settings,
  UserPlus,
  BriefcaseBusiness,
  Layers3,
} from "lucide-react";

import type { NavigationGroup } from "./navigation.types";

export const schoolNavigation: NavigationGroup[] = [
  // ============================================================
  // OVERVIEW
  // ============================================================

  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },

  // ============================================================
  // PEOPLE
  // ============================================================

  {
    label: "People",
    items: [
      {
        label: "Students",
        path: "/students",
        icon: GraduationCap,
        permission: "SCHOOL.STUDENTS.DIRECTORY.VIEW",
      },

      {
        label: "Teachers",
        path: "/teachers",
        icon: Users,
        permission: "SCHOOL.STAFF.VIEW",
      },

      {
        label: "Staff",
        path: "/staff",
        icon: BriefcaseBusiness,
        permission: "SCHOOL.STAFF.VIEW",
      },

      {
        label: "Parents",
        path: "/parents",
        icon: UserRound,
        permission: "SCHOOL.PARENTS.VIEW",
      },

      {
        label: "Invitations",
        path: "/invitations",
        icon: UserPlus,
        permission: "SCHOOL.INVITATIONS.VIEW",
      },
    ],
  },

  // ============================================================
  // ACADEMICS
  // ============================================================

  {
    label: "Academics",
    items: [
      {
        label: "Academic Sessions",
        path: "/academics/sessions",
        icon: CalendarDays,
        permission: "SCHOOL.ACADEMICS.VIEW",
      },

      {
        label: "Levels",
        path: "/academics/levels",
        icon: Layers3,
        permission: "SCHOOL.ACADEMICS.VIEW",
      },

      {
        label: "Classes",
        path: "/classes",
        icon: GraduationCap,
        permission: "SCHOOL.CLASSES.VIEW",
      },
       {
        label: "Classes subject",
        path: "/academic/class-subjects",
        icon: GraduationCap,
        permission: "SCHOOL.CLASS_SUBJECTS.VIEW",
      },

      {
        label: "Subjects",
        path: "/subjects",
        icon: BookOpen,
        permission: "SCHOOL.SUBJECTS.VIEW",
      },

      {
        label: "Timetable",
        path: "/academics/timetable",
        icon: CalendarDays,
        permission: "SCHOOL.CALENDAR.VIEW",
      },
    ],
  },

  // ============================================================
  // ATTENDANCE & ASSESSMENT
  // ============================================================

  {
    label: "Attendance & Assessment",
    items: [
      {
        label: "Attendance",
        path: "/attendance",
        icon: ClipboardCheck,
        permission: "SCHOOL.ATTENDANCE.VIEW",
      },

      {
        label: "Examinations",
        path: "/examinations",
        icon: FileText,
        permission: "SCHOOL.EXAMINATIONS.VIEW",
      },

      {
        label: "Results",
        path: "/results",
        icon: BarChart3,
        permission: "SCHOOL.RESULTS.VIEW",
      },
    ],
  },

  // ============================================================
  // COMMUNICATION
  // ============================================================

  {
    label: "Communication",
    items: [
      {
        label: "Announcements",
        path: "/announcements",
        icon: Megaphone,
        permission: "SCHOOL.ANNOUNCEMENTS.VIEW",
      },

      {
        label: "Calendar & Events",
        path: "/calendar",
        icon: CalendarDays,
        permission: "SCHOOL.CALENDAR.VIEW",
      },
    ],
  },

  // ============================================================
  // OPERATIONS
  // ============================================================

  {
    label: "Operations",
    items: [
      {
        label: "Finance",
        path: "/finance",
        icon: WalletCards,
        permission: "SCHOOL.FINANCE.VIEW",
      },
    ],
  },

  // ============================================================
  // INTELLIGENCE
  // ============================================================

  {
    label: "Intelligence",
    items: [
      {
        label: "AI Insights",
        path: "/admin/ai",
        icon: Sparkles,
        permission: "SCHOOL.AI.VIEW",
      },
    ],
  },

  // ============================================================
  // SYSTEM
  // ============================================================

  {
    label: "System",
    items: [
      {
        label: "Settings",
        path: "/settings",
        icon: Settings,
        permission: "SCHOOL.SETTINGS.VIEW",
      },
    ],
  },
];