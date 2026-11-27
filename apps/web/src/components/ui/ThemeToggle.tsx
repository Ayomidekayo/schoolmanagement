import {
  Moon,
  Sun,
} from "lucide-react";

import { useTheme } from "../../features/theme/useTheme";

export function ThemeToggle() {
  const {
    mode,
    setMode,
  } = useTheme();

  const isDark =
    mode === "dark";

  return (
    <button
      type="button"
      onClick={() =>
        setMode(
          isDark
            ? "light"
            : "dark",
        )
      }
      className="
        inline-flex
        h-10
        w-10
        items-center
        justify-center
        rounded-xl
        border
        border-[var(--color-border)]
        bg-[var(--color-surface)]
        text-[var(--color-text-muted)]
        transition
        hover:bg-[var(--color-surface-muted)]
        hover:text-[var(--color-text)]
      "
      aria-label={
        isDark
          ? "Switch to light mode"
          : "Switch to dark mode"
      }
      title={
        isDark
          ? "Light mode"
          : "Dark mode"
      }
    >
      {isDark ? (
        <Sun size={17} />
      ) : (
        <Moon size={17} />
      )}
    </button>
  );
}