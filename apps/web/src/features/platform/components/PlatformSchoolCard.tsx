import { motion } from "framer-motion";
import { Users } from "lucide-react";

import type { PlatformSchool } from "../api/platform.types";
import { PlatformStatusBadge } from "./PlatformStatusBadge";
import { SchoolAvatar } from "./SchoolAvatar";

interface PlatformSchoolCardProps {
  school: PlatformSchool;
  index?: number;
}

export function PlatformSchoolCard({
  school,
  index = 0,
}: PlatformSchoolCardProps) {
  const location =
    [
      school.city,
      school.state,
      school.country,
    ]
      .filter(Boolean)
      .join(", ") || "—";

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.25,
        delay: index * 0.04,
      }}
      className="
        rounded-2xl
        border border-slate-200
        bg-white
        p-4
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex items-start gap-3">
        <SchoolAvatar name={school.name} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate font-semibold">
                {school.name}
              </h2>

              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {school.slug}
              </p>
            </div>

            <PlatformStatusBadge
              status={school.status}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Location
          </p>

          <p className="mt-1 text-sm">
            {location}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Students
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-sm">
            <Users
              size={14}
              className="text-slate-400"
            />

            {school._count.students}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Created
          </p>

          <p className="mt-1 text-sm">
            {new Date(
              school.createdAt,
            ).toLocaleDateString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}