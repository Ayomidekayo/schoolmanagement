import { api } from "../../../lib/api";
import type { PlatformUser } from "./platform-user.types";

export async function getPlatformUsers(token: string) {
  return api<{ success: boolean; data: PlatformUser[] }>(
    "/platform/users",
    {
      method: "GET",
      auth: token,
    },
  );
}
