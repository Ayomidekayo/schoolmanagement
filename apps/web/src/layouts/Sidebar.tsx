import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  School,
  LifeBuoy,
  MoreHorizontal,
  X,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../features/auth/useAuth";
import { filterNavigation } from "../components/navigation/navigation.utils";
import { getNavigationForRoles } from "../components/navigation/navigation.resolver";

import type {
  NavigationGroup,
  NavigationItem,
  Portal,
} from "../components/navigation/navigation.types";
import { navigationGroups } from "../components/navigation/navigation";

/**
 * Keep the bottom navigation focused on the four most frequently used
 * destinations for each workspace. Remaining links live in the More sheet.
 */
const MOBILE_PRIMARY_BY_PORTAL: Partial<Record<Portal, string[]>> = {
  STUDENT: ["dashboard", "timetable", "examinations", "results"],
  TEACHER: ["dashboard", "my classes", "timetable", "attendance"],
  PARENT: ["dashboard", "children", "attendance", "results"],
  SCHOOL: ["dashboard", "students", "classes", "attendance"],
  STAFF: ["dashboard", "tasks", "timetable", "attendance"],
  PLATFORM: ["dashboard", "schools", "users", "analytics"],
};

function normalizeLabel(label: string): string {
  return label.trim().toLowerCase();
}

function isDashboardItem(item: NavigationItem): boolean {
  return normalizeLabel(item.label) === "dashboard";
}

function getMobilePrimaryItems(
  groups: NavigationGroup[],
  portal: Portal,
): NavigationItem[] {
  const allItems = groups.flatMap((group) => group.items);
  const preferredLabels = MOBILE_PRIMARY_BY_PORTAL[portal] ?? ["dashboard"];
  const selected: NavigationItem[] = [];

  for (const label of preferredLabels) {
    const match = allItems.find((item) => normalizeLabel(item.label) === label);

    if (match && !selected.some((item) => item.path === match.path)) {
      selected.push(match);
    }
  }

  // Fill missing slots from the portal's actual navigation, not hard-coded routes.
  for (const item of allItems) {
    if (selected.length >= 4) break;
    if (!selected.some((selectedItem) => selectedItem.path === item.path)) {
      selected.push(item);
    }
  }

  return selected.slice(0, 4);
}

function isRouteWithinItem(pathname: string, itemPath: string): boolean {
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

export default function Sidebar() {
  const { roles, permissions, school, portal } = useAuth();
  const location = useLocation();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  // School management roles (including custom SchoolRole codes such as
  // ACADEMIC_ADMIN) must use the school's permission-driven navigation.
  // Student, parent, teacher and generic staff portals keep their own menus.
  const hasSchoolManagementRole = roles.some(
    (role) => !["TEACHER", "STUDENT", "PARENT", "STAFF"].includes(role),
  );
  const isSchoolManagementWorkspace =
    Boolean(school) && hasSchoolManagementRole;

  const navigationPortal: Portal = isSchoolManagementWorkspace
    ? "SCHOOL"
    : portal;

  const navigationConfig = isSchoolManagementWorkspace
    ? navigationGroups.map((group) => ({
        ...group,
        // Copy readonly config items into mutable menu data before filtering.
        items: group.items.map((item) => ({ ...item })),
      }))
    : getNavigationForRoles(roles);

  const navigation = filterNavigation(navigationConfig, {
    roles,
    permissions,
  });

  const mobilePrimaryItems = useMemo(
    () => getMobilePrimaryItems(navigation, navigationPortal),
    [navigation, navigationPortal],
  );

  const mobilePrimaryPaths = useMemo(
    () => new Set(mobilePrimaryItems.map((item) => item.path)),
    [mobilePrimaryItems],
  );

  const remainingGroups = useMemo(
    () =>
      navigation
        .map((group) => ({
          ...group,
          items: group.items.filter(
            (item) => !mobilePrimaryPaths.has(item.path),
          ),
        }))
        .filter((group) => group.items.length > 0),
    [navigation, mobilePrimaryPaths],
  );

  const hasMoreItems = remainingGroups.length > 0;
  const isCurrentRouteInMore = remainingGroups.some((group) =>
    group.items.some((item) => isRouteWithinItem(location.pathname, item.path)),
  );

  // Close the More sheet after route changes and lock background scrolling while open.
  useEffect(() => {
    setIsMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMoreOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMoreOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMoreOpen]);

  return (
    <>
      {/* Desktop workspace sidebar */}
      <aside
        className="
          fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col
          border-r border-[var(--color-border)]
          bg-[var(--color-surface)] lg:flex
        "
      >
        <div className="flex h-[78px] shrink-0 items-center border-b border-[var(--color-border)] px-5">
          <div className="flex min-w-0 items-center gap-3">
            {school?.logoUrl ? (
              <img
                src={school.logoUrl}
                alt={`${school.name} logo`}
                className="h-10 w-10 shrink-0 rounded-2xl border border-[var(--color-border)] bg-white object-contain p-1"
              />
            ) : (
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <School size={20} strokeWidth={1.9} />
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-[var(--color-text)]">
                {school?.name || "SchoolOS"}
              </p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-subtle)]">
                School workspace
              </p>
            </div>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex-1 overflow-y-auto px-3 py-6"
        >
          {navigation.length === 0 ? (
            <div className="mx-2 rounded-2xl border border-dashed border-[var(--color-border)] px-4 py-6 text-center text-xs text-[var(--color-text-muted)]">
              No navigation items available.
            </div>
          ) : (
            navigation.map((group) => (
              <div key={group.label} className="mb-7 last:mb-0">
                <p className="px-3 pb-2.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-subtle)]">
                  {group.label}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={isDashboardItem(item)}
                        className={({ isActive }) =>
                          [
                            "group relative flex items-center gap-3 rounded-xl px-3.5 py-3",
                            "text-[13px] font-medium transition-all duration-200",
                            isActive
                              ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                              : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]",
                          ].join(" ")
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              className={[
                                "absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-r-full transition-opacity",
                                isActive ? "bg-[var(--color-primary)] opacity-100" : "opacity-0",
                              ].join(" ")}
                            />
                            <Icon
                              size={18}
                              strokeWidth={isActive ? 2.15 : 1.8}
                              className="shrink-0"
                            />
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {isActive ? (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" />
                            ) : null}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </nav>

        <div className="shrink-0 border-t border-[var(--color-border)] p-4">
          <div className="group flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/70 p-3 transition hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm transition group-hover:text-[var(--color-primary)]">
              <LifeBuoy size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-[var(--color-text)]">Need help?</span>
              <span className="mt-0.5 block text-[10px] leading-4 text-[var(--color-text-muted)]">
                Visit the SchoolOS help centre
              </span>
            </span>
            <ArrowUpRight size={15} className="shrink-0 text-[var(--color-text-subtle)] transition group-hover:text-[var(--color-primary)]" />
          </div>
        </div>
      </aside>

      {/* Premium floating mobile dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(env(safe-area-inset-bottom)+0.65rem)] pt-3 lg:hidden">
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto mx-auto grid h-[72px] max-w-[520px] items-stretch rounded-[26px] border border-[var(--color-border)]/80 bg-[var(--color-surface)]/95 p-1.5 shadow-[0_12px_40px_rgba(15,23,42,0.16)] backdrop-blur-2xl"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, mobilePrimaryItems.length + (hasMoreItems ? 1 : 0))}, minmax(0, 1fr))`,
          }}
        >
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={isDashboardItem(item)}
                className={({ isActive }) =>
                  [
                    "relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-1",
                    "text-[10px] font-semibold transition-all duration-200 active:scale-[0.97]",
                    isActive
                      ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                      : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={20} strokeWidth={isActive ? 2.25 : 1.8} />
                    <span className="max-w-full truncate leading-3">{item.label}</span>
                    {isActive ? (
                      <span className="absolute bottom-1 h-0.5 w-4 rounded-full bg-[var(--color-primary)]" />
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}

          {hasMoreItems ? (
            <button
              type="button"
              aria-label="Open more navigation options"
              aria-expanded={isMoreOpen}
              aria-controls="mobile-more-navigation"
              onClick={() => setIsMoreOpen((open) => !open)}
              className={[
                "flex min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-1",
                "text-[10px] font-semibold transition-all duration-200 active:scale-[0.97]",
                isMoreOpen || isCurrentRouteInMore
                  ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]",
              ].join(" ")}
            >
              {isMoreOpen ? <X size={20} /> : <MoreHorizontal size={20} />}
              <span className="leading-3">More</span>
            </button>
          ) : null}
        </nav>
      </div>

      {/* More sheet */}
      {isMoreOpen && hasMoreItems ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMoreOpen(false)}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-[3px]"
          />

          <section
            id="mobile-more-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="More navigation options"
            className="absolute inset-x-2 bottom-[calc(5.9rem+env(safe-area-inset-bottom))] max-h-[min(72dvh,620px)] overflow-y-auto rounded-[28px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[0_24px_80px_rgba(15,23,42,0.28)]"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[var(--color-border)]" />

            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                  Workspace menu
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-[var(--color-text)]">
                  Explore SchoolOS
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  All your workspace tools in one place.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMoreOpen(false)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5">
              {remainingGroups.map((group) => (
                <div key={group.label}>
                  <p className="mb-2.5 px-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-subtle)]">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={isDashboardItem(item)}
                          className={({ isActive }) =>
                            [
                              "flex min-h-[60px] items-center gap-3 rounded-2xl border px-3 py-3 transition-all duration-200 active:scale-[0.98]",
                              isActive
                                ? "border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]",
                            ].join(" ")
                          }
                        >
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-surface-muted)]">
                            <Icon size={17} strokeWidth={1.9} />
                          </span>
                          <span className="min-w-0 truncate text-xs font-semibold">{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
