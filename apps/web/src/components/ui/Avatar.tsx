import { UserRound } from "lucide-react";

interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

function getInitials(name?: string | null) {
  if (!name?.trim()) {
    return "";
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function Avatar({
  name,
  src,
  size = "md",
  className = "",
}: AvatarProps) {
  const initials = getInitials(name);

  return (
    <div
      className={[
        "relative flex shrink-0 items-center justify-center",
        "overflow-hidden rounded-full",
        "bg-slate-100 text-slate-600",
        "ring-1 ring-slate-200",
        "dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
        sizeClasses[size],
        className,
      ].join(" ")}
    >
      {src ? (
        <img
          src={src}
          alt={
            name
              ? `${name}'s profile photo`
              : "Profile photo"
          }
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span className="font-semibold">
          {initials}
        </span>
      ) : (
        <UserRound className="h-1/2 w-1/2" />
      )}
    </div>
  );
}