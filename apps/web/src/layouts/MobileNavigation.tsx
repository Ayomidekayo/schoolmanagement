import { NavLink } from "react-router-dom";
import {
  X,
  School,
} from "lucide-react";

import { useAuth } from "../features/auth/useAuth";
import { filterNavigation } from "../components/navigation/navigation.utils";
import { getNavigationForRoles } from "../components/navigation/navigation.resolver";

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileNavigation({
  open,
  onClose,
}: MobileNavigationProps) {
  const {
    roles,
    permissions,
    school,
  } = useAuth();

  if (!open) {
    return null;
  }

  /*
   * Resolve navigation from the authenticated user's roles.
   *
   * Examples:
   * STUDENT              → student navigation
   * TEACHER              → teacher navigation
   * PARENT               → parent navigation
   * SCHOOL_ADMIN         → school navigation
   * SCHOOL_OWNER         → school navigation
   * BURSAR               → finance staff navigation
   * LIBRARIAN            → librarian navigation
   */
  const navigationConfig =
    getNavigationForRoles(roles);

  /*
   * Remove items the user does not have permission
   * to access.
   */
  const navigation =
    filterNavigation(
      navigationConfig,
      {
        roles,
        permissions,
      },
    );

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="
          absolute
          inset-0
          bg-black/40
          backdrop-blur-sm
        "
      />

      {/* Drawer */}
      <aside
        className="
          relative
          flex
          h-full
          w-[min(86vw,320px)]
          flex-col
          bg-[var(--color-surface)]
          shadow-2xl
        "
      >
        {/* Header */}
        <div
          className="
            flex
            h-[72px]
            items-center
            justify-between
            border-b
            border-[var(--color-border)]
            px-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            {school?.logoUrl ? (
              <img
                src={school.logoUrl}
                alt={`${school.name} logo`}
                className="
                  h-9
                  w-9
                  shrink-0
                  rounded-xl
                  object-contain
                "
              />
            ) : (
              <div
                className="
                  grid
                  h-9
                  w-9
                  shrink-0
                  place-items-center
                  rounded-xl
                  bg-[var(--color-primary)]
                  text-[var(--color-primary-foreground)]
                "
              >
                <School size={18} />
              </div>
            )}

            <span
              className="
                truncate
                font-bold
                text-[var(--color-text)]
              "
            >
              {school?.name || "SchoolOS"}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="
              grid
              h-9
              w-9
              place-items-center
              rounded-xl
              text-[var(--color-text-muted)]
              transition
              hover:bg-[var(--color-surface-muted)]
              hover:text-[var(--color-text)]
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          className="
            flex-1
            overflow-y-auto
            px-3
            py-5
          "
        >
          {navigation.length === 0 ? (
            <div
              className="
                px-3
                py-6
                text-sm
                text-[var(--color-text-muted)]
              "
            >
              No navigation items available.
            </div>
          ) : (
            navigation.map((group) => (
              <div
                key={group.label}
                className="mb-6 last:mb-0"
              >
                <p
                  className="
                    px-3
                    pb-2
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--color-text-subtle)]
                  "
                >
                  {group.label}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          [
                            "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition",
                            isActive
                              ? [
                                  "bg-[var(--color-primary)]",
                                  "text-[var(--color-primary-foreground)]",
                                ].join(" ")
                              : [
                                  "text-[var(--color-text-muted)]",
                                  "hover:bg-[var(--color-surface-muted)]",
                                  "hover:text-[var(--color-text)]",
                                ].join(" "),
                          ].join(" ")
                        }
                      >
                        <Icon
                          size={18}
                          strokeWidth={1.8}
                        />

                        <span className="truncate">
                          {item.label}
                        </span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </nav>
      </aside>
    </div>
  );
}