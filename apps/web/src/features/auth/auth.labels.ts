export function getRoleLabel(
  roles: string[],
): string {
  const labels: Record<string, string> = {
    SCHOOL_OWNER: "School Owner",
    SCHOOL_ADMIN: "School Administrator",
    TEACHER: "Teacher",
    STUDENT: "Student",
    PARENT: "Parent",
    BURSAR: "Bursar",
    FINANCE_OFFICER: "Finance Officer",
    INFORMATION_OFFICER: "Information Officer",
    ADMINISTRATIVE_OFFICER:
      "Administrative Officer",
    LIBRARIAN: "Librarian",
    PLATFORM_ADMIN: "Platform Administrator",
    PLATFORM_SUPPORT: "Platform Support",
  };

  const role = roles[0];

  return (
    labels[role] ??
    "SchoolOS User"
  );
}