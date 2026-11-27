
import { createRoutesFromElements, Navigate, Route } from "react-router-dom";

import AppLayout from "../layouts/AppLayout";
import PortalRoute from "./PortalRoute";
import RoleRoute from "./RoleRoute";
import PermissionRoute from "./PermissionRoute";

import StudentExamsPage from "../features/examinations/pages/StudentExamsPage";
import StudentExamAttemptPage from "../features/examinations/pages/StudentExamAttemptPage";

import { ModulePlaceholder } from "./routeComponents";

export const studentPortalRoutes = createRoutesFromElements(
  <Route element={<PortalRoute allowedPortals={["STUDENT"]} />}>
    <Route element={<AppLayout />}>

      {/* STUDENT DASHBOARD */}
      <Route
        path="/dashboard/student"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <ModulePlaceholder
              title="Student Dashboard"
              description="Your student dashboard will show your classes, subjects, timetable, attendance, examinations, results and announcements."
            />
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
            <ModulePlaceholder
              title="My Timetable"
              description="View your timetable and scheduled lessons."
            />
          </RoleRoute>
        }
      />

      {/* STUDENT ATTENDANCE */}
      <Route
        path="/student/attendance"
        element={
          <RoleRoute allowedRoles={["STUDENT"]}>
            <ModulePlaceholder
              title="My Attendance"
              description="View your attendance records and history."
            />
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
            <ModulePlaceholder
              title="My Results"
              description="View your published academic results."
            />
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


























// /*
//  * Add these imports in the main AppRoutes file (not inside schoolPortalRoutes):
//  */
// import StudentExamsPage from "../features/examinations/pages/StudentExamsPage";
// import StudentExamAttemptPage from "../features/examinations/pages/StudentExamAttemptPage";
// import { Navigate, Route } from "react-router-dom";

// /*
//  * This exported fragment is a route-elements snippet for the existing
//  * STUDENT portal's nested route tree. Insert its children into that tree.
//  */
// export const studentPortalExaminationRouteElements = (
//   <>
//   <Route
//     path="/student/examinations"
//     element={
//       <RoleRoute allowedRoles={["STUDENT"]}>
//         <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
//           <StudentExamsPage />
//         </PermissionRoute>
//       </RoleRoute>
//     }
//   />

//   <Route
//     path="/student/examinations/attempts/:attemptId"
//     element={
//       <RoleRoute allowedRoles={["STUDENT"]}>
//         <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
//           <StudentExamAttemptPage />
//         </PermissionRoute>
//       </RoleRoute>
//     }
//   />

//   {/* Legacy paths used by the supplied student exam pages. */}
//   <Route
//     path="/student/exams"
//     element={<Navigate to="/student/examinations" replace />}
//   />

//   <Route
//     path="/student/exams/attempts/:attemptId"
//     element={
//       <RoleRoute allowedRoles={["STUDENT"]}>
//         <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
//           <StudentExamAttemptPage />
//         </PermissionRoute>
//       </RoleRoute>
//     }
//   />
//   </>
// );
