export type ThemeMode =
  | "light"
  | "dark"
  | "system";

export interface SchoolTheme {
  primaryColor: string;
  secondaryColor: string;
}

export interface ResolvedSchoolTheme
  extends SchoolTheme {
  primaryTextColor: "#FFFFFF" | "#000000";
  secondaryTextColor: "#FFFFFF" | "#000000";
}