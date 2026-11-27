// import type { ReactNode } from "react";
// import { Navigate } from "react-router-dom";

// import { useAuth } from "../features/auth/useAuth";

// interface RoleRouteProps {
//   allowedRoles: string[];
//   children: ReactNode;
// }

// export default function RoleRoute({
//   allowedRoles,
//   children,
// }: RoleRouteProps) {
//   const { roles, isLoading } = useAuth();

//   if (isLoading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
//       </div>
//     );
//   }

//   const hasAllowedRole = roles.some((role) =>
//     allowedRoles.includes(role),
//   );

//   if (!hasAllowedRole) {
//     return <Navigate to="/dashboard" replace />;
//   }

//   return <>{children}</>;
// }


import type { ReactNode } from "react";
import { useAuth } from "../features/auth/useAuth";

interface RoleRouteProps {
  allowedRoles: string[];
  children: ReactNode;
}

export default function RoleRoute({
  allowedRoles,
  children,
}: RoleRouteProps) {
  const { roles, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
      </div>
    );
  }

  const hasAllowedRole = roles.some((role) =>
    allowedRoles.includes(role),
  );

  if (!hasAllowedRole) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold">
            Access denied
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Your account does not have the required
            role to access this page. Contact your
            school administrator for assistance.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}