import type { PlatformRole } from "../generated/prisma/client.js";

declare global {
  namespace Express {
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
}

export {};import type { PlatformRole } from "../generated/prisma/client.js";

declare global {
  namespace Express {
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
}

export {};