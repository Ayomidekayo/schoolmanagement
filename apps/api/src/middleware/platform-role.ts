import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/prisma.js";

export function requirePlatformRole(
  requiredRole: "PLATFORM_ADMIN" | "PLATFORM_SUPPORT",
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.platformAuth) {
        return res.status(401).json({
          success: false,
          message: "Platform authentication required",
        });
      }

      const userRoles = await prisma.platformUserRole.findMany({
        where: {
          userId: req.platformAuth.userId,
        },
        select: {
          role: true,
        },
      });

      const roles = userRoles.map((item) => item.role);

      // PLATFORM_ADMIN has access to everything PLATFORM_SUPPORT can access.
      const hasPermission =
        roles.includes(requiredRole) ||
        (requiredRole === "PLATFORM_SUPPORT" &&
          roles.includes("PLATFORM_ADMIN"));

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "Insufficient platform permissions",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}