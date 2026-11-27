declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        membershipId: string;
        schoolId: string;
        roles: string[];
      };

      validatedQuery?: unknown;
    }
  }
}

export {};