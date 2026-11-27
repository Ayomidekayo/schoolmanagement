import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/prisma.js";

type PlatformRole = "PLATFORM_ADMIN" | "PLATFORM_SUPPORT";

export function requirePlatformRole(requiredRole: PlatformRole) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.auth) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const platformRole = await prisma.platformUserRole.findUnique({
        where: {
          userId_role: {
            userId: req.auth.userId,
            role: requiredRole,
          },
        },
      });

      if (!platformRole) {
        return res.status(403).json({
          success: false,
          message: "Platform authorization required",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}