import {
  Menu,
  Moon,
  Sun,
} from "lucide-react";

import { useTheme } from "../../theme/useTheme";

interface PlatformHeaderProps {
  onMenuClick: () => void;
}

export function PlatformHeader({
  onMenuClick,
}: PlatformHeaderProps) {
  const { mode, setMode } = useTheme();

  const isDark =
    mode === "dark" ||
    (mode === "system" &&
      window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches);

  function toggleTheme() {
    setMode(isDark ? "light" : "dark");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex h-[76px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 lg:hidden"
          >
            <Menu size={19} />
          </button>

          <div>
            <p className="text-sm font-semibold">
              Platform administration
            </p>

            <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
              Manage your SchoolOS ecosystem
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(
                "schoolos_platform_token",
              );

              window.location.href =
                "/platform/login";
            }}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
          >
            <span className="hidden sm:inline">
              Sign out
            </span>

            <span className="sm:hidden">
              Exit
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}