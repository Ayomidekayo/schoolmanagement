import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  type ReactNode,
} from "react";
import { useAuth } from "../features/auth/useAuth";

interface SchoolBranding {
  primaryColor: string;
  secondaryColor: string;
  logoUrl: string | null;
}

const DEFAULT_PRIMARY = "#2563EB";
const DEFAULT_SECONDARY = "#0F172A";

const SchoolBrandingContext = createContext<SchoolBranding | null>(null);

interface SchoolBrandingProviderProps {
  children: ReactNode;
}

function normalizeHexColor(value: string | null | undefined, fallback: string) {
  return typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value.trim())
    ? value.trim().toUpperCase()
    : fallback;
}

function getContrastTextColor(background: string): "#FFFFFF" | "#000000" {
  const hex = normalizeHexColor(background, DEFAULT_PRIMARY);
  const channels = [1, 3, 5].map((offset) =>
    Number.parseInt(hex.slice(offset, offset + 2), 16) / 255,
  );
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  return contrastWithWhite >= contrastWithBlack ? "#FFFFFF" : "#000000";
}

function getHoverColor(color: string) {
  return `color-mix(in srgb, ${color} 82%, black)`;
}

function getSoftColor(color: string, strength: number) {
  return `color-mix(in srgb, ${color} ${strength}%, transparent)`;
}

export function SchoolBrandingProvider({ children }: SchoolBrandingProviderProps) {
  const { school } = useAuth();

  const primaryColor = normalizeHexColor(school?.primaryColor, DEFAULT_PRIMARY);
  const secondaryColor = normalizeHexColor(school?.secondaryColor, DEFAULT_SECONDARY);
  const logoUrl = school?.logoUrl ?? null;

  // The authenticated school's database record is the source of truth.
  // Apply branding before paint to avoid showing another school's colours briefly.
  useLayoutEffect(() => {
    const root = document.documentElement;

    root.style.setProperty("--color-primary", primaryColor);
    root.style.setProperty("--color-primary-foreground", getContrastTextColor(primaryColor));
    root.style.setProperty("--color-primary-hover", getHoverColor(primaryColor));
    root.style.setProperty("--color-primary-soft", getSoftColor(primaryColor, 10));

    root.style.setProperty("--color-secondary", secondaryColor);
    root.style.setProperty("--color-secondary-foreground", getContrastTextColor(secondaryColor));
    root.style.setProperty("--color-secondary-hover", getHoverColor(secondaryColor));
    root.style.setProperty("--color-secondary-soft", getSoftColor(secondaryColor, 8));
  }, [primaryColor, secondaryColor]);

  const value = useMemo(
    () => ({ primaryColor, secondaryColor, logoUrl }),
    [primaryColor, secondaryColor, logoUrl],
  );

  return (
    <SchoolBrandingContext.Provider value={value}>
      {children}
    </SchoolBrandingContext.Provider>
  );
}

export function useSchoolBranding() {
  const context = useContext(SchoolBrandingContext);
  if (!context) {
    throw new Error("useSchoolBranding must be used inside SchoolBrandingProvider");
  }
  return context;
}
