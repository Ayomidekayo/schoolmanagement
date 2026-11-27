import type { NavigationGroup } from "./navigation.types";

import { schoolNavigation } from "./school.navigation";
import { teacherNavigation } from "./teacher.navigation";
import { studentNavigation } from "./student.navigation";
import { parentNavigation } from "./parent.navigation";
import { staffNavigation } from "./staff.navigation";

import { financeStaffNavigation ,informationOfficerNavigation,librarianNavigation,administrativeOfficerNavigation} from "./staff.navigation";

export function getNavigationForRoles(
  roles: string[],
): NavigationGroup[] {
  /*
   * Platform roles are handled by the
   * platform console, not school navigation.
   */

  if (
    roles.includes("PLATFORM_ADMIN") ||
    roles.includes("PLATFORM_SUPPORT")
  ) {
    return [];
  }

  /*
   * Stable school portals.
   */

  if (roles.includes("STUDENT")) {
    return studentNavigation;
  }

  if (roles.includes("PARENT")) {
    return parentNavigation;
  }

  if (roles.includes("TEACHER")) {
    return teacherNavigation;
  }

  /*
   * School administration.
   */

  if (
    roles.includes("SCHOOL_OWNER") ||
    roles.includes("SCHOOL_ADMIN")
  ) {
    return schoolNavigation;
  }

  /*
   * Specialized staff.
   */

  if (
    roles.includes("BURSAR") ||
    roles.includes("FINANCE_OFFICER")
  ) {
    return financeStaffNavigation;
  }

  if (roles.includes("INFORMATION_OFFICER")) {
    return informationOfficerNavigation;
  }

  if (
    roles.includes(
      "ADMINISTRATIVE_OFFICER",
    )
  ) {
    return administrativeOfficerNavigation;
  }

  if (roles.includes("LIBRARIAN")) {
    return librarianNavigation;
  }

  /*
   * Generic STAFF.
   */

  if (roles.includes("STAFF")) {
    return staffNavigation;
  }

  return [];
}