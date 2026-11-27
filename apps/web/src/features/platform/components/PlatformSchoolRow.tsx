import { motion } from "framer-motion";
import { Users } from "lucide-react";

import type { PlatformSchool } from "../api/platform.types";
import { PlatformStatusBadge } from "./PlatformStatusBadge";
import { SchoolAvatar } from "./SchoolAvatar";

interface PlatformSchoolRowProps {
  school: PlatformSchool;
  index?: number;
}

export function PlatformSchoolRow({
  school,
  index = 0,
}: PlatformSchoolRowProps) {
  const location =
    [
      school.city,
      school.state,
      school.country,
    ]
      .filter(Boolean)
      .join(", ") || "—";

  const createdDate = new Date(
    school.createdAt,
  ).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.2,
        delay: index * 0.04,
      }}
      className="
        border-b
        border-slate-100
        transition-colors
        last:border-0
        hover:bg-slate-50/80
        dark:border-slate-800
        dark:hover:bg-slate-800/40
      "
    >
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <SchoolAvatar name={school.name} />

          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900 dark:text-white">
              {school.name}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {school.slug}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
        {location}
      </td>

      <td className="px-5 py-4">
        <PlatformStatusBadge
          status={school.status}
        />
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Users
            size={15}
            className="text-slate-400"
          />

          {school._count.students}
        </div>
      </td>

      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
        {createdDate}
      </td>
    </motion.tr>
  );
}