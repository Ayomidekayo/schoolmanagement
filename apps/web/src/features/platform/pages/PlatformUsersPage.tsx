import { useEffect, useState } from "react";
import { getPlatformUsers } from "../api/platform-user.api";
import type { PlatformUser } from "../api/platform-user.types";

export default function PlatformUsersPage() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("schoolos_platform_token");

    if (!token) return;

    getPlatformUsers(token)
      .then((response) => setUsers(response.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Platform users
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          People with access to the SchoolOS platform console.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                <tr>
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="px-5 py-4 font-medium">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="px-5 py-4 text-slate-500">{user.email}</td>
                    <td className="px-5 py-4">
                      {user.platformRoles.map((role) => role.role).join(", ")}
                    </td>
                    <td className="px-5 py-4">{user.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
