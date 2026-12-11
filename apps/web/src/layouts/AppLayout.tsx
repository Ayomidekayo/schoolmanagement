import {
  Search,
  Bell,
  MessageCircle,
  ChevronDown,
  LogOut,
  School,
} from "lucide-react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { useAuth } from "../features/auth/useAuth";
import Avatar from "../components/ui/Avatar";
import { AcademicContextProvider } from "../features/academic-context/AcademicContextProvider";

export default function AppLayout() {
  const {
    user,
    school,
    roles,
    portal,
    logout,
  } = useAuth();

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "User";

  const primaryRole = roles[0] ?? "USER";
  const roleLabel = primaryRole
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <AcademicContextProvider key={school?.id ?? "no-school"}>
      <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)] transition-colors">
      <Sidebar />

      <div className="lg:pl-[272px]">
        <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-xl">
          <div className="flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:h-[76px] lg:px-8">
            {/* Mobile school identity */}
            <div className="flex min-w-0 items-center gap-2.5 md:hidden">
              {school?.logoUrl ? (
                <img
                  src={school.logoUrl}
                  alt={`${school.name} logo`}
                  className="h-9 w-9 shrink-0 rounded-xl border border-[var(--color-border)] bg-white object-contain p-1"
                />
              ) : (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <School size={18} />
                </span>
              )}
              <div className="min-w-0">
                <p className="max-w-[150px] truncate text-xs font-bold text-[var(--color-text)]">
                  {school?.name || "SchoolOS"}
                </p>
                <p className="mt-0.5 truncate text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-subtle)]">
                  {roleLabel} workspace
                </p>
              </div>
            </div>

            {/* Desktop search */}
            <div className="relative hidden max-w-xl flex-1 md:block">
              <Search
                size={17}
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]"
              />
              <input
                type="search"
                placeholder="Search students, teachers, classes..."
                aria-label="Search"
                className="h-10 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:bg-[var(--color-surface)]"
              />
            </div>

            {/* Header actions */}
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                className="hidden h-9 w-9 place-items-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] sm:grid sm:h-10 sm:w-10"
                aria-label="Messages"
              >
                <MessageCircle size={18} />
              </button>

              <button
                type="button"
                className="relative grid h-9 w-9 place-items-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] sm:h-10 sm:w-10"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span aria-hidden="true" className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-primary)] ring-2 ring-[var(--color-surface)]" />
              </button>

              <div className="mx-1 h-7 w-px bg-[var(--color-border)] sm:mx-2" />
              <ThemeToggle />

              {/* Desktop user identity */}
              <div className="ml-1 hidden items-center gap-2.5 border-l border-[var(--color-border)] pl-3 sm:flex">
                <Avatar
                  name={displayName}
                  src={user?.profilePhotoUrl}
                  size="md"
                />
                <div className="max-w-[150px] min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--color-text)]">
                    {displayName}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-[var(--color-text-muted)]">
                    {roleLabel}
                  </p>
                </div>
                <ChevronDown size={15} className="text-[var(--color-text-subtle)]" />
              </div>

              <button
                type="button"
                onClick={logout}
                className="grid h-9 w-9 place-items-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)] sm:h-10 sm:w-10"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>

          {/* Compact mobile workspace context */}
          <div className="flex items-center justify-between border-t border-[var(--color-border)]/70 px-4 py-2 md:hidden">
            <span className="text-[10px] text-[var(--color-text-muted)]">
              Signed in as <span className="font-semibold text-[var(--color-text)]">{displayName}</span>
            </span>
            <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">
              {portal}
            </span>
          </div>
        </header>

        <main className="min-h-[calc(100dvh-103px)] px-4 pb-[calc(7.2rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pt-6 lg:min-h-[calc(100dvh-76px)] lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
    </AcademicContextProvider>
  );
}
