import type { PlatformRole } from "../generated/prisma/client.js";

declare module "express-serve-static-core" {
  interface Request {
    auth?: {
      userId: string;
      membershipId: string;
      schoolId: string;
      roles: string[];
    };

    platformAuth?: {
      userId: string;
      roles: PlatformRole[];
    };

    validatedQuery?: unknown;
  }
}

export {};