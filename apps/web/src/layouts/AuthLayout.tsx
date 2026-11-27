import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div
      className="
        min-h-screen
        bg-[var(--color-background)]
        text-[var(--color-text)]
      "
    >
      <Outlet />
    </div>
  );
}