export interface PlatformUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  createdAt: string;
  platformRoles: Array<{
    role: "PLATFORM_ADMIN" | "PLATFORM_SUPPORT";
  }>;
}
