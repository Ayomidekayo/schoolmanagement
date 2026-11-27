import {
  LayoutDashboard,
  CalendarDays,
  Megaphone,
  Settings,
  Users,
  FileText,
  WalletCards,
  BookOpen,
  GraduationCap,
  UserPlus,
} from "lucide-react";

import type { NavigationGroup } from "./navigation.types";

export const staffNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/staff",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "Work",
    items: [
      {
        label: "My Schedule",
        path: "/staff/schedule",
        icon: CalendarDays,
        permission: "SCHOOL.CALENDAR.VIEW",
      },
      {
        label: "Announcements",
        path: "/staff/announcements",
        icon: Megaphone,
        permission: "SCHOOL.ANNOUNCEMENTS.VIEW",
      },
    ],
  },

  {
    label: "Resources",
    items: [
      {
        label: "Documents",
        path: "/staff/documents",
        icon: FileText,
      },
      {
        label: "Directory",
        path: "/staff/directory",
        icon: Users,
        permission: "SCHOOL.STAFF.VIEW",
      },
    ],
  },
];



export const financeStaffNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/staff/finance",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "Finance",
    items: [
      {
        label: "Finance",
        path: "/finance",
        icon: WalletCards,
        permission: "SCHOOL.FINANCE.VIEW",
      },
      {
        label: "Fees & Payments",
        path: "/finance/fees",
        icon: WalletCards,
        permission: "SCHOOL.FINANCE.VIEW",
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
    ],
  },
];

export const informationOfficerNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/staff/information",
        icon: LayoutDashboard,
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
    label: "People",
    items: [
      {
        label: "Directory",
        path: "/staff/directory",
        icon: Users,
        permission: "SCHOOL.STAFF.VIEW",
      },
    ],
  },
];


export const administrativeOfficerNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/staff/administration",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "Administration",
    items: [
      {
        label: "Students",
        path: "/students",
        icon: GraduationCap,
        permission: "SCHOOL.STUDENTS.VIEW",
      },
      {
        label: "Staff",
        path: "/teachers",
        icon: Users,
        permission: "SCHOOL.STAFF.VIEW",
      },
      {
        label: "Parents",
        path: "/parents",
        icon: Users,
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
        label: "Academic Structure",
        path: "/academics",
        icon: BookOpen,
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
        permission: "SSCHOOL.CLASS_SUBJECTS.VIEW",
      }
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
    ],
  },
];


export const librarianNavigation: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/staff/library",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "Library",
    items: [
      {
        label: "Library",
        path: "/library",
        icon: BookOpen,
      },
      {
        label: "Borrowing",
        path: "/library/borrowing",
        icon: BookOpen,
      },
      {
        label: "Members",
        path: "/library/members",
        icon: Users,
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
    ],
  },
];