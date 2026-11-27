# SchoolOS Examination — Stage 1 school-branding refresh

This package updates the existing Stage 1 examination list and examination details pages so they follow each school's saved brand colours and the active light/dark mode.

## Files to replace

Replace the existing Stage 1 page components in the same folder where they currently live (expected: `apps/web/src/features/exams/pages/`):

- `ExamsPage.tsx`
- `ExamDetailsPage.tsx`

Keep the filenames and locations unchanged. The existing imports to `../hooks/exams.hooks` and `../types/exams.types` are retained.

## What changes

- Uses `--color-primary`, `--color-primary-hover`, `--color-primary-soft`, and `--color-primary-foreground` for school-branded accents and primary actions.
- Uses `--color-surface`, `--color-border`, `--color-text`, and `--color-text-muted` for surfaces and readable content in both light and dark modes.
- Uses the school's computed foreground colour for primary buttons, so a light brand colour can use dark button text and a dark brand colour can use white text.
- Inputs, focus indicators, dialogs, cards, pagination and action buttons follow the active theme.
- Keeps the existing React Query hooks, API payloads, routes and examination functionality.
- No Prisma changes, migrations, new API endpoints or npm packages are required.

## School branding provider

`SchoolBrandingProvider.theme-ready.tsx` is an updated version of the provider you shared. It reads `primaryColor`, `secondaryColor` and `logoUrl` from the authenticated school's record, validates the hex colours, and applies both brand colours plus accessible foreground colours to CSS variables.

If you use this provider file, place it at the same path as your existing `SchoolBrandingProvider` (adjust the `useAuth` import only if your provider lives in a different folder).

### Important: avoid two providers writing the same variables

Your current `ThemeProvider` and `SchoolBrandingProvider` both write `--color-primary`, `--color-secondary`, their hover colours and soft colours. That creates two competing sources of truth.

For the database-backed multi-tenant setup:

1. Keep the light/dark/system mode effect in `ThemeProvider`.
2. Remove only the `SCHOOL BRANDING -> CSS VARIABLES` effect in `ThemeProvider` that writes the school colour variables from its local-storage `schoolTheme` state.
3. Let `SchoolBrandingProvider` be the single writer of school branding variables from `useAuth().school`.
4. After school colours are changed in Settings, save them to the backend and refresh/invalidate the authenticated school data. The provider will then apply the saved values.

Do not remove the ThemeProvider's display-mode effect or the global CSS definitions for `--color-surface`, `--color-border`, `--color-text`, and `--color-text-muted`. Those belong to light/dark mode, not school branding.

The provider must remain inside the authentication provider so `useAuth()` can access the current school.

## Verification

From `apps/web`, run the build script defined by your package:

```bash
npm run build
```

Then verify both light and dark mode, and test with at least two schools that have different primary and secondary colours. Confirm that changing the active school changes the UI branding without requiring a hard refresh.

This package was syntax-transpiled locally. It has not been compiled against your complete monorepo or tested against your actual provider tree.
