import type { NextFunction, Request, Response } from "express";

import { prisma } from "../database/prisma.js";

export function requirePermission(permissionName: string) {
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

      const membership = await prisma.schoolMembership.findFirst({
        where: {
          id: req.auth.membershipId,
          userId: req.auth.userId,
          schoolId: req.auth.schoolId,
          status: "ACTIVE",
        },
        include: {
          roles: {
            include: {
              role: {
                include: {
                  permissions: {
                    include: {
                      permission: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "Active school membership required",
        });
      }

      const hasPermission = membership.roles.some((userRole) =>
        userRole.role.permissions.some(
          (rolePermission) =>
            rolePermission.permission.name === permissionName,
        ),
      );

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requirePlatformRole(
  requiredRole: "PLATFORM_ADMIN" | "PLATFORM_SUPPORT",
) {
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

      const platformRole =
        await prisma.platformUserRole.findUnique({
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



// **
//  * Temporary compatibility middleware.
//  *
//  * Existing modules still use role-based authorization.
//  * We will migrate them gradually to requirePermission().
//  */
export function requireRole(...allowedRoles: string[]) {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.auth) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const hasRole = req.auth.roles.some((role) =>
      allowedRoles.includes(role),
    );

    if (!hasRole) {
      return res.status(403).json({
        message: "Insufficient role",
      });
    }
next();
  };

}