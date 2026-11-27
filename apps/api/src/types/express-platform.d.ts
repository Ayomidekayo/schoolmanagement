import type { PlatformRole } from "../generated/prisma/client.js";

declare global {
  namespace Express {
    interface Request {
      platformAuth?: {
        userId: string;
        roles: PlatformRole[];
      };
    }
  }
}

export {};
