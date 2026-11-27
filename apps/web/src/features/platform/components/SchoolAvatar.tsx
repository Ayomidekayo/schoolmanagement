interface SchoolAvatarProps {
  name: string;
  logo?: string | null;
}

export function SchoolAvatar({
  name,
  logo,
}: SchoolAvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  if (logo) {
    return (
      <img
        src={logo}
        alt=""
        className="h-11 w-11 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
      />
    );
  }

  return (
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
      {initials || "S"}
    </div>
  );
}