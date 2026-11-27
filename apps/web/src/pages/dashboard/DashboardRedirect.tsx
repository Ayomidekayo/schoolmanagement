// // src/pages/dashboard/DashboardRedirect.tsx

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

//   if (roles.includes("PLATFORM_ADMIN") || roles.includes("PLATFORM_SUPPORT")) {
//     return <Navigate to="/platform" replace />;
//   }

//   if (roles.includes("SCHOOL_OWNER") || roles.includes("SCHOOL_ADMIN")) {
//     return <Navigate to="/dashboard/admin" replace />;
//   }

//   if (roles.includes("TEACHER")) {
//     return <Navigate to="/dashboard/teacher" replace />;
//   }

//   if (roles.includes("STUDENT")) {
//     return <Navigate to="/dashboard/student" replace />;
//   }

//   if (roles.includes("PARENT")) {
//     return <Navigate to="/dashboard/parent" replace />;
//   }

//   if (
//     roles.includes("BURSAR") ||
//     roles.includes("FINANCE_OFFICER")
//   ) {
//     return <Navigate to="/dashboard/staff/finance" replace />;
//   }

//   if (roles.includes("INFORMATION_OFFICER")) {
//     return <Navigate to="/dashboard/staff/information" replace />;
//   }

//   if (roles.includes("ADMINISTRATIVE_OFFICER")) {
//     return <Navigate to="/dashboard/staff/administration" replace />;
//   }

//   if (roles.includes("LIBRARIAN")) {
//     return <Navigate to="/dashboard/staff/library" replace />;
//   }

//   if (roles.includes("STAFF")) {
//     return <Navigate to="/dashboard/staff" replace />;
//   }

//   return <Navigate to="/login" replace />;
// }



import { Navigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";

export default function DashboardRedirect() {
  const { roles, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
      </div>
    );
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
    return <Navigate to="/dashboard/admin" replace />;
  }

  // Teacher
  if (roles.includes("TEACHER")) {
    return <Navigate to="/dashboard/teacher" replace />;
  }

  // Student
  if (roles.includes("STUDENT")) {
    return <Navigate to="/dashboard/student" replace />;
  }

  // Parent
  if (roles.includes("PARENT")) {
    return <Navigate to="/dashboard/parent" replace />;
  }

  // Finance
  if (
    roles.includes("BURSAR") ||
    roles.includes("FINANCE_OFFICER")
  ) {
    return <Navigate to="/dashboard/staff/finance" replace />;
  }

  // Information
  if (roles.includes("INFORMATION_OFFICER")) {
    return <Navigate to="/dashboard/staff/information" replace />;
  }

  // Administration
  if (roles.includes("ADMINISTRATIVE_OFFICER")) {
    return <Navigate to="/dashboard/staff/administration" replace />;
  }

  // Library
  if (roles.includes("LIBRARIAN")) {
    return <Navigate to="/dashboard/staff/library" replace />;
  }

  // General staff
  if (roles.includes("STAFF")) {
    return <Navigate to="/dashboard/staff" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
}