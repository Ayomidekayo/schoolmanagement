# Finance frontend – first working milestone

This package adds a first usable Finance & Bursary frontend for the existing React + Vite + TypeScript application.

It follows the source conventions the developer shared:
- React Router school portal routes
- existing `AppLayout`
- existing `PermissionRoute`
- existing `useAuth` provider (no new auth context)
- existing `src/lib/api` HTTP client
- Tailwind utility classes and existing CSS variable theme tokens
- `lucide-react` icons

## Included pages

- Finance dashboard: `/finance`
- Fee categories: `/finance/fee-categories`
- Fee items: `/finance/fee-items`
- Fee structures: `/finance/fee-structures`
- Create fee structure: `/finance/fee-structures/new`

The dashboard shows configuration counts only. It does not claim billed revenue, collections, receivables or profit figures because invoicing and confirmed payments are not implemented yet.

## Installation

Copy the `finance` folder into:

`apps/web/src/features/finance/`

Then add the imports and route entries from `ROUTE-INTEGRATION.tsx` to the existing `apps/web/src/routes/SchoolPortalRoutes.tsx`.

Replace the existing `/finance` `ModulePlaceholder` route; do not add duplicate route paths. These routes belong inside the existing School `PortalRoute` and `AppLayout`.

## Sidebar

Your sidebar is driven by `navigationGroups` and permission filtering. Add a Finance navigation item to the existing school navigation configuration (usually `apps/web/src/components/navigation/navigation.ts`). Use:

- Label: `Finance`
- Path: `/finance`
- Icon: `Wallet` from `lucide-react`
- Permission: the same permission string used by your current `/finance` route, `SCHOOL.FINANCE.DASHBOARD.VIEW`

Match the exact property names and group structure already used by your `NavigationItem` type. The navigation configuration file/type was not included in the code supplied for this package, so this is an insertion instruction rather than a guessed full replacement.

## API assumptions

The API client is imported from `src/lib/api` and its base URL is assumed to end in `/api/v1`, matching the auth API usage in the supplied code. Requests use:

- `GET /finance/fee-categories`
- `POST /finance/fee-categories`
- `PATCH /finance/fee-categories/:id`
- `DELETE /finance/fee-categories/:id`
- `GET /finance/fee-items`
- `POST /finance/fee-items`
- `PATCH /finance/fee-items/:id`
- `DELETE /finance/fee-items/:id`
- `GET /finance/fee-structures`
- `POST /finance/fee-structures`
- `POST /finance/fee-structures/:id/publish`
- `POST /finance/fee-structures/:id/archive`
- `GET /finance/fee-structures/:id/preview`

The package expects the JSON envelope already used by the Express controllers:
`{ success, message, data, pagination? }`.

## Academic selector limitation in this first UI pass

The supplied files did not include the existing frontend API functions/response types for academic sessions, terms, campuses, levels, classes, sections and programs. The Create Fee Structure page therefore accepts academic reference UUIDs and has clear validation. It does not invent lookup endpoint URLs or response shapes. After you share the existing academic API service/types, these ID fields should be replaced with searchable, responsive selects. The fee-item selector is already connected to the finance API.

An empty target list means school-wide applicability, or the selected campus if a campus ID is entered. Specific targets can be added by level, class, section or program.

## Important permission alignment before testing

The existing frontend route currently checks `SCHOOL.FINANCE.DASHBOARD.VIEW`. The backend module ZIPs previously prepared use `finance.fees.view` and `finance.fees.manage` in their `requirePermission()` middleware. These are different strings. Ensure the database permission seed, backend route middleware and `/auth/me` permissions use a consistent convention. Do not assume the route guard's uppercase permission automatically grants the backend's lowercase permissions.

The backend routers must also be registered at the paths above and use the existing authenticate, requirePermission, validateBody and validateQuery middleware.

## Test sequence

1. Start API and web apps.
2. Sign in as an authenticated school owner/admin with the required finance permissions.
3. Open `/finance/fee-categories` and create a category such as `Tuition Fees` / `TUITION`.
4. Open `/finance/fee-items` and create an item linked to that category (e.g. Tuition Fee, 120000.00, PER_TERM, STUDENT).
5. Open `/finance/fee-structures/new`, enter an existing Academic Session UUID, select the fee item, enter the amount and save as draft.
6. Preview the draft from `/finance/fee-structures`.
7. Publish only after confirming the preview and target scope.

## Verification

Run in the web workspace:

```powershell
npx tsc --noEmit
npm run build
```

No build against the user's local repository was possible from this package; the actual web workspace, `lib/api` source and navigation type/config were not uploaded. Compile and test after copying the package.
