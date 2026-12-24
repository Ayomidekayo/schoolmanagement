// Add these imports near the other school-portal page imports in
// apps/web/src/routes/SchoolPortalRoutes.tsx.
import FinanceDashboardPage from "../features/finance/pages/FinanceDashboardPage";
import FeeCategoriesPage from "../features/finance/pages/FeeCategoriesPage";
import FeeItemsPage from "../features/finance/pages/FeeItemsPage";
import FeeStructuresPage from "../features/finance/pages/FeeStructuresPage";
import CreateFeeStructurePage from "../features/finance/pages/CreateFeeStructurePage";

// Inside the existing schoolPortalRoutes JSX, under the current
// <Route element={<AppLayout />}> block, DELETE the old /finance
// ModulePlaceholder route and insert these routes in its place.

<Route
  path="/finance"
  element={
    <PermissionRoute permission="SCHOOL.FINANCE.DASHBOARD.VIEW">
      <FinanceDashboardPage />
    </PermissionRoute>
  }
/>

<Route
  path="/finance/fee-categories"
  element={
    <PermissionRoute permission="SCHOOL.FINANCE.DASHBOARD.VIEW">
      <FeeCategoriesPage />
    </PermissionRoute>
  }
/>

<Route
  path="/finance/fee-items"
  element={
    <PermissionRoute permission="SCHOOL.FINANCE.DASHBOARD.VIEW">
      <FeeItemsPage />
    </PermissionRoute>
  }
/>

<Route
  path="/finance/fee-structures"
  element={
    <PermissionRoute permission="SCHOOL.FINANCE.DASHBOARD.VIEW">
      <FeeStructuresPage />
    </PermissionRoute>
  }
/>

<Route
  path="/finance/fee-structures/new"
  element={
    <PermissionRoute permission="SCHOOL.FINANCE.DASHBOARD.VIEW">
      <CreateFeeStructurePage />
    </PermissionRoute>
  }
/>

// Do not create another AppLayout or PortalRoute. These routes are children
// of the existing School portal layout.
