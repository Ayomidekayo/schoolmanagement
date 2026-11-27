import type {
  SchoolTheme,
  ThemeMode,
} from "./theme.types";

export function isThemeMode(
  value: string | null,
): value is ThemeMode {
  return (
    value === "light" ||
    value === "dark" ||
    value === "system"
  );
}

export function isHexColor(
  value: string,
): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(value);
}

export function normalizeHexColor(
  color: string,
): string {
  const value = color.trim();

  if (isHexColor(value)) {
    return value.toUpperCase();
  }

  return "#2563EB";
}

export function hexToRgb(
  hex: string,
): [number, number, number] {
  const normalized =
    normalizeHexColor(hex);

  return [
    parseInt(normalized.slice(1, 3), 16),
    parseInt(normalized.slice(3, 5), 16),
    parseInt(normalized.slice(5, 7), 16),
  ];
}

export function getContrastTextColor(
  background: string,
): "#FFFFFF" | "#000000" {
  const [r, g, b] =
    hexToRgb(background);

  const luminance =
    (0.299 * r +
      0.587 * g +
      0.114 * b) /
    255;

  return luminance > 0.6
    ? "#000000"
    : "#FFFFFF";
}

export function sanitizeSchoolTheme(
  value: unknown,
  fallback: SchoolTheme,
): SchoolTheme {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return fallback;
  }

  const candidate =
    value as Record<string, unknown>;

  const primaryColor =
    typeof candidate.primaryColor ===
      "string" &&
    isHexColor(candidate.primaryColor)
      ? normalizeHexColor(
          candidate.primaryColor,
        )
      : fallback.primaryColor;

  const secondaryColor =
    typeof candidate.secondaryColor ===
      "string" &&
    isHexColor(candidate.secondaryColor)
      ? normalizeHexColor(
          candidate.secondaryColor,
        )
      : fallback.secondaryColor;

  return {
    primaryColor,
    secondaryColor,
  };
}