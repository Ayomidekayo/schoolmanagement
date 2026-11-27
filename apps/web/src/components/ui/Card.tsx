import type {
  HTMLAttributes,
  ReactNode,
} from "react";

interface CardProps
  extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export function Card({
  children,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={[
        "rounded-2xl border border-slate-200/80",
        "bg-white shadow-[var(--shadow-card)]",
        "dark:border-slate-800 dark:bg-slate-950",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps
  extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export function CardHeader({
  children,
  className = "",
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={[
        "flex items-center justify-between gap-4",
        "px-5 pt-5",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardTitleProps
  extends HTMLAttributes<HTMLHeadingElement> {
  children?: ReactNode;
}

export function CardTitle({
  children,
  className = "",
  ...props
}: CardTitleProps) {
  return (
    <h2
      className={[
        "text-sm font-semibold tracking-tight",
        "text-slate-950 dark:text-white",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </h2>
  );
}

interface CardDescriptionProps
  extends HTMLAttributes<HTMLParagraphElement> {
  children?: ReactNode;
}

export function CardDescription({
  children,
  className = "",
  ...props
}: CardDescriptionProps) {
  return (
    <p
      className={[
        "mt-1 text-xs text-slate-500",
        "dark:text-slate-400",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </p>
  );
}

interface CardContentProps
  extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export function CardContent({
  children,
  className = "",
  ...props
}: CardContentProps) {
  return (
    <div
      className={[
        "px-5 pb-5 pt-4",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardFooterProps
  extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export function CardFooter({
  children,
  className = "",
  ...props
}: CardFooterProps) {
  return (
    <div
      className={[
        "border-t border-slate-100 px-5 py-4",
        "dark:border-slate-800",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}