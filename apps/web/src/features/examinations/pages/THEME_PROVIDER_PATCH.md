# Theme provider adjustment

Your current `ThemeProvider` and `SchoolBrandingProvider` both write the same school-branding CSS variables.

For database-backed multi-tenancy, keep the light/dark/system mode effect in `ThemeProvider`, but remove only its `SCHOOL BRANDING -> CSS VARIABLES` `useEffect` block (the effect whose dependency is `[schoolTheme]` and sets `--color-primary`, `--color-secondary`, their foreground, soft and hover variables).

Use `SchoolBrandingProvider.theme-ready.tsx` as the single writer for those branding CSS variables. Keep the global CSS variables for surface, border, body text and muted text in your existing light/dark stylesheet.

Do not remove `setMode`, the `dark` class effect, or the global light/dark theme definitions.
