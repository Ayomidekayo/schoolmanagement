import type { LucideIcon } from "lucide-react";

export type Portal =
  | "PLATFORM"
  | "SCHOOL"
  | "TEACHER"
  | "STUDENT"
  | "PARENT"
  | "STAFF";

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;

  /**
   * Permission required to see this item.
   * Items without a permission are available
   * to the entire portal.
   */
  permission?: string;

  /**
   * Optional roles for portal-specific items.
   */
  roles?: string[];
}

export interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}