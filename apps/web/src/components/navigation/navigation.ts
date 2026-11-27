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
        label: "Classes",
        path: "/academics/classes",
        icon: BookOpen,
      },
      {
        label: "Timetable",
        path: "/academics/timetable",
        icon: CalendarDays,
      },
      {
        label: "Attendance",
        path: "/attendance",
        icon: ClipboardCheck,
      },
    ],
  },

  {
    label: "Assessment",
    items: [
      {
        label: "Examinations",
        path: "/examinations",
        icon: FileText,
      },
      {
        label: "Results",
        path: "/results",
        icon: ClipboardCheck,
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
      },
      {
        label: "Calendar & Events",
        path: "/calendar",
        icon: CalendarDays,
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
      },
    ],
  },
];