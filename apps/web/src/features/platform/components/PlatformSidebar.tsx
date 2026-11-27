import {
  BarChart3,
  Building2,
  CreditCard,
  FileStack,
  Settings,
  Users,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";

interface PlatformSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const navigation = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        to: "/platform/dashboard",
        icon: BarChart3,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        label: "Schools",
        to: "/platform/schools",
        icon: Building2,
      },
      {
        label: "Users",
        to: "/platform/users",
        icon: Users,
      },
      {
        label: "Academic Templates",
        to: "/platform/templates",
        icon: FileStack,
      },
    ],
  },
  {
    label: "Commercial",
    items: [
      {
        label: "Plans",
        to: "/platform/plans",
        icon: CreditCard,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        label: "Settings",
        to: "/platform/settings",
        icon: Settings,
      },
    ],
  },
];

export function PlatformSidebar({
  mobileOpen = false,
  onClose,
}: PlatformSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 w-[270px]",
          "border-r border-slate-200/80",
          "bg-white",
          "dark:border-slate-800",
          "dark:bg-slate-950",
          "transition-transform duration-300",
          "lg:translate-x-0",
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full",
        ].join(" ")}
      >
        <div className="flex h-full flex-col">
          {/* Brand */}
          <div className="flex h-[76px] items-center justify-between border-b border-slate-200/80 px-5 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-secondary)] text-white shadow-sm dark:bg-white dark:text-slate-950">
                <span className="text-sm font-black">
                  S
                </span>
              </div>

              <div>
                <p className="text-[15px] font-bold tracking-tight">
                  SchoolOS
                </p>

                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Platform Console
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 lg:hidden"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-3 py-6">
            {navigation.map((group) => (
              <div
                key={group.label}
                className="mb-7 last:mb-0"
              >
                <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {group.label}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onClose}
                        className={({ isActive }) =>
                          [
                            "group flex items-center gap-3 rounded-xl px-3 py-2.5",
                            "text-[13px] font-medium",
                            "transition-all duration-200",
                            isActive
                              ? "bg-[var(--color-secondary)] text-white shadow-sm dark:bg-white dark:text-slate-950"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white",
                          ].join(" ")
                        }
                      >
                        <Icon
                          size={18}
                          strokeWidth={1.8}
                        />

                        <span>
                          {item.label}
                        </span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="border-t border-slate-200/80 p-4 dark:border-slate-800">
            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-900">
              <p className="text-xs font-semibold">
                SchoolOS Platform
              </p>

              <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                Manage the SchoolOS ecosystem from one place.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}