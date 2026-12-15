import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserRound,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Megaphone,
  WalletCards,
  Sparkles,
  Settings,
  UserPlus,
  BriefcaseBusiness,
  Layers,
} from "lucide-react";

export const navigationGroups = [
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
  {
    label: "Academics",
    items: [
      {
        label: "Academic Overview",
        path: "/academics/overview",
        icon: Layers,
        permission: "SCHOOL.ACADEMICS.VIEW",
      },
      {
        label: "Academic Sessions",
        path: "/academics/sessions",
        icon: CalendarDays,
        permission: "SCHOOL.ACADEMICS.VIEW",
      },
      {
        label: "Levels",
        path: "/academics/levels",
        icon: Layers,
        permission: "SCHOOL.ACADEMICS.VIEW",
      },
      {
        label: "Classes",
        path: "/classes",
        icon: GraduationCap,
        permission: "SCHOOL.CLASSES.VIEW",
      },
      {
        label: "Class Subjects",
        path: "/academic/class-subjects",
        icon: BookOpen,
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
        path: "/academic/timetable",
        icon: CalendarDays,
        permission: "SCHOOL.TIMETABLE.VIEW",
      },
    ],
  },
  {
    label: "Attendance & Assessment",
    items: [
      {
        label: "Attendance",
        path: "/academic/attendance",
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
        icon: ClipboardCheck,
        permission: "SCHOOL.RESULTS.VIEW",
      },
    ],
  },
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
  {
    label: "Operations",
    items: [
      {
        label: "Finance",
        path: "/finance",
        icon: WalletCards,
        permission: "SCHOOL.FINANCE.DASHBOARD.VIEW",
      },
    ],
  },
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
] as const;
