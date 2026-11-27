import {
  createContext,
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  SchoolTheme,
  ThemeMode,
} from "./theme.types";

import {
  DEFAULT_SCHOOL_THEME,
  THEME_STORAGE_KEYS,
} from "./theme.constants";

import {
  getContrastTextColor,
  isThemeMode,
  sanitizeSchoolTheme,
} from "./theme.utils";

interface ThemeContextValue {
  mode: ThemeMode;

  setMode: (
    mode: ThemeMode,
  ) => void;

  schoolTheme: SchoolTheme;

  setSchoolTheme: (
    theme: SchoolTheme,
  ) => void;
}

export const ThemeContext =
  createContext<ThemeContextValue | null>(
    null,
  );

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({
  children,
}: ThemeProviderProps) {
  /*
   * =====================================================
   * DISPLAY MODE
   * =====================================================
   */

  const [mode, setModeState] =
    useState<ThemeMode>(() => {
      const storedMode =
        localStorage.getItem(
          THEME_STORAGE_KEYS.mode,
        );

      if (isThemeMode(storedMode)) {
        return storedMode;
      }

      return "system";
    });

  /*
   * =====================================================
   * SCHOOL BRANDING
   * =====================================================
   *
   * localStorage is only a cache.
   * The database remains the source of truth.
   */

  const [
    schoolTheme,
    setSchoolThemeState,
  ] = useState<SchoolTheme>(() => {
    const stored =
      localStorage.getItem(
        THEME_STORAGE_KEYS.school,
      );

    if (!stored) {
      return DEFAULT_SCHOOL_THEME;
    }

    try {
      const parsed: unknown =
        JSON.parse(stored);

      return sanitizeSchoolTheme(
        parsed,
        DEFAULT_SCHOOL_THEME,
      );
    } catch {
      return DEFAULT_SCHOOL_THEME;
    }
  });

  /*
   * =====================================================
   * LIGHT / DARK / SYSTEM MODE
   * =====================================================
   */

  useEffect(() => {
    const root =
      document.documentElement;

    const mediaQuery =
      window.matchMedia(
        "(prefers-color-scheme: dark)",
      );

    const applyThemeMode = () => {
      const shouldUseDark =
        mode === "dark" ||
        (mode === "system" &&
          mediaQuery.matches);

      root.classList.toggle(
        "dark",
        shouldUseDark,
      );
    };

    applyThemeMode();

    if (mode === "system") {
      mediaQuery.addEventListener(
        "change",
        applyThemeMode,
      );

      return () => {
        mediaQuery.removeEventListener(
          "change",
          applyThemeMode,
        );
      };
    }
  }, [mode]);

  /*
   * =====================================================
   * SCHOOL BRANDING → CSS VARIABLES
   * =====================================================
   */

  useEffect(() => {
    const root =
      document.documentElement;

    const primary =
      normalizeThemeColor(
        schoolTheme.primaryColor,
      );

    const secondary =
      normalizeThemeColor(
        schoolTheme.secondaryColor,
      );

    /*
     * Main school branding
     */

    root.style.setProperty(
      "--color-primary",
      primary,
    );

    root.style.setProperty(
      "--color-secondary",
      secondary,
    );

    /*
     * Readable text over brand colors
     */

    root.style.setProperty(
      "--color-primary-foreground",
      getContrastTextColor(primary),
    );

    root.style.setProperty(
      "--color-secondary-foreground",
      getContrastTextColor(secondary),
    );

    /*
     * Soft brand backgrounds
     */

    root.style.setProperty(
      "--color-primary-soft",
      `color-mix(in srgb, ${primary} 10%, transparent)`,
    );

    root.style.setProperty(
      "--color-secondary-soft",
      `color-mix(in srgb, ${secondary} 8%, transparent)`,
    );

    /*
     * Hover colors
     */

    root.style.setProperty(
      "--color-primary-hover",
      `color-mix(in srgb, ${primary} 85%, black)`,
    );

    root.style.setProperty(
      "--color-secondary-hover",
      `color-mix(in srgb, ${secondary} 85%, black)`,
    );
  }, [schoolTheme]);

  /*
   * =====================================================
   * CHANGE DISPLAY MODE
   * =====================================================
   */

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      setModeState(nextMode);

      localStorage.setItem(
        THEME_STORAGE_KEYS.mode,
        nextMode,
      );
    },
    [],
  );

  /*
   * =====================================================
   * CHANGE SCHOOL BRANDING
   * =====================================================
   */

  const setSchoolTheme = useCallback(
    (nextTheme: SchoolTheme) => {
      const sanitizedTheme =
        sanitizeSchoolTheme(
          nextTheme,
          DEFAULT_SCHOOL_THEME,
        );

      setSchoolThemeState(
        sanitizedTheme,
      );

      /*
       * Cache only.
       *
       * The backend/database remains
       * the authoritative source.
       */

      localStorage.setItem(
        THEME_STORAGE_KEYS.school,
        JSON.stringify(
          sanitizedTheme,
        ),
      );
    },
    [],
  );

  /*
   * =====================================================
   * CONTEXT VALUE
   * =====================================================
   */

  const value =
    useMemo<ThemeContextValue>(
      () => ({
        mode,
        setMode,
        schoolTheme,
        setSchoolTheme,
      }),
      [
        mode,
        setMode,
        schoolTheme,
        setSchoolTheme,
      ],
    );

  return createElement(
    ThemeContext.Provider,
    {
      value,
    },
    children,
  );
}

/*
 * =======================================================
 * INTERNAL COLOR NORMALIZATION
 * =======================================================
 */

function normalizeThemeColor(
  color: string,
): string {
  if (
    /^#[0-9A-Fa-f]{6}$/.test(
      color,
    )
  ) {
    return color.toUpperCase();
  }

  return "#2563EB";
}