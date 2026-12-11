import type { Portal } from "../../components/navigation/navigation.types";

export function hasRole(
  roles: string[],
  role: string,
): boolean {
  return roles.includes(role);
}

export function hasAnyRole(
  roles: string[],
  allowedRoles: string[],
): boolean {
  return allowedRoles.some((role) =>
    roles.includes(role),
  );
}

export function hasPermission(
  permissions: string[],
  permission: string,
): boolean {
  return permissions.includes(permission);
}

// export function getPortalFromRoles(
//   roles: string[],
// ): Portal {
//   if (
//     hasAnyRole(roles, [
//       "PLATFORM_ADMIN",
//       "PLATFORM_SUPPORT",
//     ])
//   ) {
//     return "PLATFORM";
//   }

//   if (roles.includes("STUDENT")) {
//     return "STUDENT";
//   }

//   if (roles.includes("PARENT")) {
//     return "PARENT";
//   }

//   if (roles.includes("TEACHER")) {
//     return "TEACHER";
//   }

//   return "SCHOOL";
// }

export function getPortalFromRoles(
  roles: string[],
): Portal {
  // Platform workspace takes priority.
  if (
    hasAnyRole(roles, [
      "PLATFORM_ADMIN",
      "PLATFORM_SUPPORT",
    ])
  ) {
    return "PLATFORM";
  }

  // School administrators always use the School Portal.
  if (
    hasAnyRole(roles, [
      "SCHOOL_OWNER",
      "SCHOOL_ADMIN",
    ])
  ) {
    return "SCHOOL";
  }

  // Individual portals.
  if (hasRole(roles, "STUDENT")) {
    return "STUDENT";
  }

  if (hasRole(roles, "PARENT")) {
    return "PARENT";
  }

  if (hasRole(roles, "TEACHER")) {
    return "TEACHER";
  }

  return "SCHOOL";
}