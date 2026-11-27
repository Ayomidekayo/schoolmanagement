import type { SchoolTheme } from "./theme.types";

export const DEFAULT_SCHOOL_THEME: SchoolTheme = {
  primaryColor: "#2563EB",
  secondaryColor: "#0F172A",
};

export const THEME_STORAGE_KEYS = {
  mode: "schoolos-theme",
  school: "schoolos-school-theme",
} as const;