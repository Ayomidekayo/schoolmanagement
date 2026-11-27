
import { createRoutesFromElements, Route } from "react-router-dom";

import AppLayout from "../layouts/AppLayout";
import PortalRoute from "./PortalRoute";
import RoleRoute from "./RoleRoute";

import { ModulePlaceholder } from "./routeComponents";

export const parentPortalRoutes = createRoutesFromElements(
  <Route element={<PortalRoute allowedPortals={["PARENT"]} />}>
    <Route element={<AppLayout />}>

      <Route
        path="/dashboard/parent"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="Parent Dashboard"
              description="View your children, attendance, results, examinations, fees and announcements."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/parent/children"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="My Children"
              description="View your linked children's profiles."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/parent/attendance"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="Attendance"
              description="Monitor your children's attendance."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/parent/results"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="Academic Results"
              description="View your children's published results."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/parent/fees"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="School Fees"
              description="View fee statements and payment records."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/parent/examinations"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="Examinations"
              description="View examination schedules and information."
            />
          </RoleRoute>
        }
      />

      <Route
        path="/parent/announcements"
        element={
          <RoleRoute allowedRoles={["PARENT"]}>
            <ModulePlaceholder
              title="Announcements"
              description="View school announcements relevant to your children."
            />
          </RoleRoute>
        }
      />

    </Route>
  </Route>
);