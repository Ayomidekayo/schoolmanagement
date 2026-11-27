import type { ReactNode } from "react";

interface PageShellProps {
  children: ReactNode;
  className?: string;
}

export function PageShell({
  children,
  className = "",
}: PageShellProps) {
  return (
    <main
      className={[
        "w-full",
        "px-4 py-5",
        "sm:px-6 sm:py-6",
        "lg:px-8 lg:py-8",
        className,
      ].join(" ")}
    >
      <div className="mx-auto w-full max-w-[1600px]">
        {children}
      </div>
    </main>
  );
}