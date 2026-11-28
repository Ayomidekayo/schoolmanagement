


// import { Navigate } from "react-router-dom";
// import { useAuth } from "../../features/auth/useAuth";

// export default function DashboardRedirect() {
//   const { roles, isLoading } = useAuth();

//   if (isLoading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
//       </div>
//     );
//   }

//   // Platform
//   if (
//     roles.includes("PLATFORM_ADMIN") ||
//     roles.includes("PLATFORM_SUPPORT")
//   ) {
//     return <Navigate to="/platform/dashboard" replace />;
//   }

//   // School administration
//   if (
//     roles.includes("SCHOOL_OWNER") ||
//     roles.includes("SCHOOL_ADMIN")
//   ) {
//     return <Navigate to="/dashboard/admin" replace />;
//   }

//   // Teacher
//   if (roles.includes("TEACHER")) {
//     return <Navigate to="/dashboard/teacher" replace />;
//   }

//   // Student
//   if (roles.includes("STUDENT")) {
//     return <Navigate to="/dashboard/student" replace />;
//   }

//   // Parent
//   if (roles.includes("PARENT")) {
//     return <Navigate to="/dashboard/parent" replace />;
//   }

//   // Finance
//   if (
//     roles.includes("BURSAR") ||
//     roles.includes("FINANCE_OFFICER")
//   ) {
//     return <Navigate to="/dashboard/staff/finance" replace />;
//   }

//   // Information
//   if (roles.includes("INFORMATION_OFFICER")) {
//     return <Navigate to="/dashboard/staff/information" replace />;
//   }

//   // Administration
//   if (roles.includes("ADMINISTRATIVE_OFFICER")) {
//     return <Navigate to="/dashboard/staff/administration" replace />;
//   }

//   // Library
//   if (roles.includes("LIBRARIAN")) {
//     return <Navigate to="/dashboard/staff/library" replace />;
//   }

//   // General staff
//   if (roles.includes("STAFF")) {
//     return <Navigate to="/dashboard/staff" replace />;
//   }

//   return <Navigate to="/unauthorized" replace />;
// }


import { Navigate } from "react-router-dom";

import { useAuth } from "../../features/auth/useAuth";
import { useSchoolConfiguration } from "../../features/students/hooks/useSchoolConfiguration";

function RedirectLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
    </div>
  );
}

function SchoolDashboardRedirect() {
  const configurationQuery = useSchoolConfiguration();
  const configuration = configurationQuery.data;

  if (configurationQuery.isLoading) {
    return <RedirectLoading />;
  }

  // Do not trap an owner in onboarding if the configuration
  // endpoint itself is temporarily unavailable.
  if (configurationQuery.isError) {
    return <Navigate to="/dashboard/admin" replace />;
  }

  const onboardingCompleted =
    configuration?.onboardingCompleted === true;

  const onboardingSkipped =
    Boolean(configuration?.onboardingSkippedAt);

  if (!onboardingCompleted && !onboardingSkipped) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Navigate to="/dashboard/admin" replace />;
}

export default function DashboardRedirect() {
  const { roles, isLoading } = useAuth();

  if (isLoading) {
    return <RedirectLoading />;
  }

  // Platform
  if (
    roles.includes("PLATFORM_ADMIN") ||
    roles.includes("PLATFORM_SUPPORT")
  ) {
    return <Navigate to="/platform/dashboard" replace />;
  }

  // School administration
  if (
    roles.includes("SCHOOL_OWNER") ||
    roles.includes("SCHOOL_ADMIN")
  ) {
    return <SchoolDashboardRedirect />;
  }

  if (roles.includes("TEACHER")) {
    return <Navigate to="/dashboard/teacher" replace />;
  }

  if (roles.includes("STUDENT")) {
    return <Navigate to="/dashboard/student" replace />;
  }

  if (roles.includes("PARENT")) {
    return <Navigate to="/dashboard/parent" replace />;
  }

  if (
    roles.includes("BURSAR") ||
    roles.includes("FINANCE_OFFICER")
  ) {
    return <Navigate to="/dashboard/staff/finance" replace />;
  }

  if (roles.includes("INFORMATION_OFFICER")) {
    return <Navigate to="/dashboard/staff/information" replace />;
  }

  if (roles.includes("ADMINISTRATIVE_OFFICER")) {
    return <Navigate to="/dashboard/staff/administration" replace />;
  }

  if (roles.includes("LIBRARIAN")) {
    return <Navigate to="/dashboard/staff/library" replace />;
  }

  if (roles.includes("STAFF")) {
    return <Navigate to="/dashboard/staff" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
}