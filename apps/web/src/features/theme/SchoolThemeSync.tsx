import { useEffect } from "react";

import { useSchool } from "../schools/SchoolContext";
import { useTheme } from "./useTheme";

import {
  DEFAULT_SCHOOL_THEME,
} from "./theme.constants";

export function SchoolThemeSync() {
  const { school } = useSchool();
  const { setSchoolTheme } = useTheme();

  useEffect(() => {
    /*
     * No authenticated school:
     * return to the platform default.
     */
    if (!school) {
      setSchoolTheme(
        DEFAULT_SCHOOL_THEME,
      );

      return;
    }

    /*
     * The authenticated school's
     * branding becomes the active
     * SchoolOS theme.
     */
    setSchoolTheme({
      primaryColor:
        school.primaryColor ??
        DEFAULT_SCHOOL_THEME.primaryColor,

      secondaryColor:
        school.secondaryColor ??
        DEFAULT_SCHOOL_THEME.secondaryColor,
    });
  }, [
    school,
    setSchoolTheme,
  ]);

  return null;
}