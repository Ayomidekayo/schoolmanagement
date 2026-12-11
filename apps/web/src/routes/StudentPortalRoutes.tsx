
import { createRoutesFromElements, Navigate, Route } from "react-router-dom";

import AppLayout from "../layouts/AppLayout";
import PortalRoute from "./PortalRoute";
import RoleRoute from "./RoleRoute";


import StudentExamsPage from "../features/examinations/pages/StudentExamsPage";
import StudentExamAttemptPage from "../features/examinations/pages/StudentExamAttemptPage";

import { ModulePlaceholder } from "./routeComponents";
import StudentProfilePage from "../portal/student-portal/pages/StudentProfilePage";

import StudentAttendancePage from "../portal/student-portal/pages/StudentAttendancePage";
import StudentDashboardPage from "../portal/student-portal/pages/StudentDashboardPage";
import StudentTimetablePage from "../portal/student-portal/pages/StudentTimetablePage";
import StudentResultsPage from "../portal/student-portal/pages/StudentresultsPage";

export const studentPortalRoutes = createRoutesFromElements(
  <Route element={<PortalRoute allowedPortals={["STUDENT"]} />}>
    <Route element={<AppLayout />}>

      {/* STUDENT DASHBOARD */}
   
<Route
  path="/dashboard/student"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentDashboardPage />
    </RoleRoute>
  }
/>

3. Add the profile route inside the existing STUDENT PortalRoute + AppLayout:

<Route
  path="/student/profile"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentProfilePage />
    </RoleRoute>
  }
/>

      {/* STUDENT CLASSES */}
      <Route
        path="/student/classes"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <ModulePlaceholder
              title="My Classes"
              description="View your enrolled classes and class information."
            />
          </RoleRoute>
        }
      />

      {/* STUDENT SUBJECTS */}
      <Route
        path="/student/subjects"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <ModulePlaceholder
              title="My Subjects"
              description="View subjects assigned to your current class enrolment."
            />
          </RoleRoute>
        }
      />

      {/* STUDENT TIMETABLE */}

   <Route
     path="/student/timetable"
     element={
       <RoleRoute allowedRoles={["STUDENT"]}>
         <StudentTimetablePage />
       </RoleRoute>
     }
   />

      {/* STUDENT ATTENDANCE */}
   <Route
  path="/student/attendance"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentAttendancePage />
    </RoleRoute>
  }
/>

      {/* STUDENT EXAMINATIONS */}
  {/* STUDENT EXAMINATIONS */}
<Route
  path="/student/examinations"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentExamsPage />
    </RoleRoute>
  }
/>

<Route
  path="/student/examinations/attempts/:attemptId"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentExamAttemptPage />
    </RoleRoute>
  }
/>

{/* BACKWARD COMPATIBILITY */}
<Route
  path="/student/exams"
  element={
    <Navigate to="/student/examinations" replace />
  }
/>

<Route
  path="/student/exams/attempts/:attemptId"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentExamAttemptPage />
    </RoleRoute>
  }
/>

      {/* BACKWARD COMPATIBILITY */}
      <Route
        path="/student/exams"
        element={
          <Navigate to="/student/examinations" replace />
        }
      />

      {/* <Route
        path="/student/exams/attempts/:attemptId"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
              <StudentExamAttemptPage />
            </PermissionRoute>
          </RoleRoute>
        }
      /> */}

      {/* STUDENT RESULTS */}
 <Route
  path="/student/results"
  element={
    <RoleRoute allowedRoles={["STUDENT"]}>
      <StudentResultsPage />
    </RoleRoute>
  }
/>

      {/* STUDENT ANNOUNCEMENTS */}
      <Route
        path="/student/announcements"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <ModulePlaceholder
              title="Announcements"
              description="View announcements shared with students."
            />
          </RoleRoute>
        }
      />

      {/* STUDENT CALENDAR */}
      <Route
        path="/student/calendar"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <ModulePlaceholder
              title="School Calendar"
              description="View academic dates and school events."
            />
          </RoleRoute>
        }
      />

    </Route>
  </Route>
);

















