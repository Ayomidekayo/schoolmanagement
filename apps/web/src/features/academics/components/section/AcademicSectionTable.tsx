import {
  Eye,
  MoreHorizontal,
  Pencil,
  Power,
  PowerOff,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

import type { AcademicSection } from "../../types/academic-section.types";

interface AcademicSectionTableProps {
  sections: AcademicSection[];
  onView: (section: AcademicSection) => void;
  onEdit: (section: AcademicSection) => void;
  onDeactivate: (section: AcademicSection) => void;
  onReactivate: (section: AcademicSection) => void;
}

const rowVariants = {
  hidden: { opacity: 0, y: 4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.18,
      ease: "easeOut" as const,
    },
  },
};

export function AcademicSectionTable({
  sections,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicSectionTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/25">
              <TableHeader>Section</TableHeader>
              <TableHeader>Class</TableHeader>
              <TableHeader>Level</TableHeader>
              <TableHeader>Code</TableHeader>
              <TableHeader align="center">Sequence</TableHeader>
              <TableHeader align="center">Capacity</TableHeader>
              <TableHeader align="center">Students</TableHeader>
              <TableHeader align="center">Status</TableHeader>
              <TableHeader align="right">Actions</TableHeader>
            </tr>
          </thead>

          <tbody>
            {sections.map((section, index) => (
              <motion.tr
                key={section.id}
                variants={rowVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: Math.min(index * 0.02, 0.12) }}
                className="group border-b border-[var(--color-border)]/70 last:border-b-0 transition-colors duration-150 hover:bg-[var(--color-primary-soft)]/20"
              >
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onView(section)}
                    className="flex min-w-0 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/20"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                      {section.name.trim().charAt(0).toUpperCase() || "S"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--color-text)] transition-colors group-hover:text-[var(--color-primary)]">
                        {section.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                        {section.class.name}
                      </p>
                    </div>
                  </button>
                </td>

                <td className="px-5 py-4">
                  <p className="truncate font-medium text-[var(--color-text)]">
                    {section.class.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {section.class.code}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="truncate font-medium text-[var(--color-text)]">
                    {section.class.level.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {section.class.level.code}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <span className="inline-flex rounded-lg bg-[var(--color-primary-soft)] px-2 py-1 font-mono text-xs font-semibold text-[var(--color-primary)]">
                    {section.code}
                  </span>
                </td>

                <td className="px-5 py-4 text-center font-medium text-[var(--color-text)]">
                  {section.sequence ?? "—"}
                </td>

                <td className="px-5 py-4 text-center font-medium text-[var(--color-text)]">
                  {section.capacity ?? "—"}
                </td>

                <td className="px-5 py-4 text-center font-semibold text-[var(--color-text)]">
                  {(section._count?.enrollments ?? 0).toLocaleString()}
                </td>

                <td className="px-5 py-4 text-center">
                  <StatusBadge isActive={section.isActive} />
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton label="View" onClick={() => onView(section)}>
                      <Eye className="h-4 w-4" />
                    </ActionButton>

                    <ActionButton label="Edit" onClick={() => onEdit(section)}>
                      <Pencil className="h-4 w-4" />
                    </ActionButton>

                    <details className="relative">
                      <summary
                        className="flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/20"
                        aria-label={`More actions for ${section.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </summary>

                      <div className="absolute right-0 z-30 mt-2 w-44 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-lg">
                        {section.isActive ? (
                          <button
                            type="button"
                            onClick={() => onDeactivate(section)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/20"
                          >
                            <PowerOff className="h-4 w-4" />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onReactivate(section)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-emerald-600 transition-colors hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/20"
                          >
                            <Power className="h-4 w-4" />
                            Reactivate
                          </button>
                        )}
                      </div>
                    </details>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TableHeader({
  children,
  align = "left",
}: {
  children: ReactNode;
  align?: "left" | "center" | "right";
}) {
  const alignment =
    align === "center"
      ? "text-center"
      : align === "right"
        ? "text-right"
        : "text-left";

  return (
    <th
      className={`px-5 py-3.5 ${alignment} text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--color-text-muted)]`}
    >
      {children}
    </th>
  );
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={
        isActive
          ? "inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          : "inline-flex items-center rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function ActionButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/20"
    >
      {children}
    </motion.button>
  );
}
