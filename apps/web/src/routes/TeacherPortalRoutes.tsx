
import { createRoutesFromElements, Route } from "react-router-dom";

import AppLayout from "../layouts/AppLayout";
import PortalRoute from "./PortalRoute";
import RoleRoute from "./RoleRoute";

import TeacherDashboard from "../pages/dashboard/TeacherDashboard";

import { ModulePlaceholder } from "./routeComponents";

export const teacherPortalRoutes = createRoutesFromElements(
  <Route element={<PortalRoute allowedPortals={["TEACHER"]} />}>
    <Route element={<AppLayout />}>

      <Route
        path="/dashboard/teacher"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <TeacherDashboard />
          </RoleRoute>
        }
      />

      <Route
        path="/teacher/classes"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="My Classes"
              description="View your assigned classes."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/teacher/students"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="My Students"
              description="View students in your assigned classes."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/teacher/subjects"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="My Subjects"
              description="View subjects assigned to you."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/teacher/timetable"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="My Timetable"
              description="View your teaching schedule."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/teacher/attendance"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="Attendance"
              description="Manage attendance for your assigned classes."
            />
          </RoleRoute>
        }
      />

     {/* <Route
  path="/teacher/examinations"
  element={
    <RoleRoute allowedRoles={["TEACHER"]}>
      <TeacherExaminationsPage />
    </RoleRoute>
  }
/> */}

      <Route
        path="/teacher/results"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="Results"
              description="Manage student assessment results."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/teacher/announcements"
        element={
          <RoleRoute allowedRoles={["TEACHER"]}>
            <ModulePlaceholder
              title="Announcements"
              description="View relevant school announcements."
            />
          </RoleRoute>
        }
      />

    </Route>
  </Route>
);