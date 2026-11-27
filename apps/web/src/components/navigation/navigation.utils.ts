import type {
  NavigationGroup,
  NavigationItem,
} from "./navigation.types";

interface NavigationAccess {
  roles: string[];
  permissions: string[];
}

function canAccessItem(
  item: NavigationItem,
  access: NavigationAccess,
): boolean {
  if (item.roles && item.roles.length > 0) {
    const hasRole = item.roles.some((role) =>
      access.roles.includes(role),
    );

    if (!hasRole) {
      return false;
    }
  }

  if (item.permission) {
    return access.permissions.includes(item.permission);
  }

  return true;
}

export function filterNavigation(
  navigation: NavigationGroup[],
  access: NavigationAccess,
): NavigationGroup[] {
  return navigation
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        canAccessItem(item, access),
      ),
    }))
    .filter((group) => group.items.length > 0);
}