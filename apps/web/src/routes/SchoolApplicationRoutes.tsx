
import {
  createRoutesFromElements,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

import SchoolOnboardingPage from "../features/onboarding/pages/SchoolOnboardingPage";

import DashboardRedirect from "../pages/dashboard/DashboardRedirect";

import { schoolPortalRoutes } from "./SchoolPortalRoutes";
import { teacherPortalRoutes } from "./TeacherPortalRoutes";

import { parentPortalRoutes } from "./ParentPortalRoutes";

import type { RouteObject } from "react-router-dom";
import { studentPortalRoutes } from "./StudentPortalRoutes";
import AcceptInvitationPage from "../features/auth/pages/AcceptInvitationPage";
import CompleteSchoolProfilePage from "../features/schools/CompleteSchoolProfilePage";
import CheckEmailPage from "../features/auth/pages/CheckEmailPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import SchoolOSLandingPage from "../features/academics/pages/SchoolOSLandingPage";


const protectedBaseRoutes = createRoutesFromElements(
  <>


<Route
  path="/register"
  element={<RegisterPage />}
/>
  <Route
  path="/check-email"
  element={<CheckEmailPage />}
/>
    <Route
      path="/onboarding"
      element={<SchoolOnboardingPage />}
    />

    

        <Route
          path="/accept-invitation"
          element={<AcceptInvitationPage />}
        />


    
  <Route
      // path="/school/complete-profile"
      
       path="/settings"
      element={<CompleteSchoolProfilePage />}
    />

    <Route
      path="/dashboard"
      element={<DashboardRedirect />}
    />

    {/* Legacy portal URLs */}
    <Route
      path="/teacher"
      element={<Navigate to="/dashboard/teacher" replace />}
    />

    <Route
      path="/student"
      element={<Navigate to="/dashboard/student" replace />}
    />

    <Route
      path="/parent"
      element={<Navigate to="/dashboard/parent" replace />}
    />
  </>
);

export const schoolApplicationRoutes: RouteObject[] = [
  // Public route: accessible without authentication
  {
    path: "/",
    element: <SchoolOSLandingPage />,
  },

  // Protected routes: authentication required
  {
    element: <ProtectedRoute />,
    children: [
      ...protectedBaseRoutes,
      ...schoolPortalRoutes,
      ...teacherPortalRoutes,
      ...studentPortalRoutes,
      ...parentPortalRoutes,
    ],
  },
];