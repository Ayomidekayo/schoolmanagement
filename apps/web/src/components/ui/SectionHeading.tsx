import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function SectionHeading({
  title,
  description,
  action,
}: SectionHeadingProps) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2
          className="
            text-base
            font-semibold
            tracking-tight
            text-[var(--color-text)]
          "
        >
          {title}
        </h2>

        {description && (
          <p
            className="
              mt-1
              text-xs
              text-[var(--color-text-muted)]
            "
          >
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}