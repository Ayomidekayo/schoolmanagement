// import type { NextFunction, Request, Response } from "express";
// import { prisma } from "../database/prisma.js";

// export function requirePermission(permissionName: string) {
//   return async (
//     req: Request,
//     res: Response,
//     next: NextFunction,
//   ) => {
//     try {
//       if (!req.auth) {
//         return res.status(401).json({
//           success: false,
//           message: "Authentication required",
//         });
//       }

//       const membership = await prisma.schoolMembership.findFirst({
//         where: {
//           id: req.auth.membershipId,
//           userId: req.auth.userId,
//           schoolId: req.auth.schoolId,
//           status: "ACTIVE",
//         },
//         include: {
//           roles: {
//             include: {
//               role: {
//                 include: {
//                   permissions: {
//                     include: {
//                       permission: true,
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       });

//       if (!membership) {
//         return res.status(403).json({
//           success: false,
//           message: "Active school membership required",
//         });
//       }

//       const hasPermission = membership.roles.some((userRole) =>
//         userRole.role.permissions.some(
//           (rolePermission) =>
//             rolePermission.permission.name === permissionName,
//         ),
//       );

//       if (!hasPermission) {
//         return res.status(403).json({
//           success: false,
//           message: "You do not have permission to perform this action",
//         });
//       }

//       next();
//     } catch (error) {
//       next(error);
//     }
//   };
// }



import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/prisma.js";

export function requirePermission(permissionName: string) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.auth) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const now = new Date();

      const membership = await prisma.schoolMembership.findFirst({
        where: {
          id: req.auth.membershipId,
          userId: req.auth.userId,
          schoolId: req.auth.schoolId,
          status: "ACTIVE",
          isDeleted: false,
        },
        select: {
          id: true,

          roles: {
            select: {
              role: {
                select: {
                  isActive: true,
                  isDeleted: true,

                  permissions: {
                    where: {
                      schoolId: req.auth.schoolId,
                      isEnabled: true,
                    },
                    select: {
                      scope: true,
                      permission: {
                        select: {
                          name: true,
                          isActive: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },

          permissionOverrides: {
            where: {
              schoolId: req.auth.schoolId,
              isActive: true,
              OR: [
                { expiresAt: null },
                { expiresAt: { gt: now } },
              ],
            },
            select: {
              effect: true,
              scope: true,
              permission: {
                select: {
                  name: true,
                  isActive: true,
                  isDelegable: true,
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

      // 1. Collect enabled role permissions.
      const roleScopes = membership.roles.flatMap(
        ({ role }) => {
          if (!role.isActive || role.isDeleted) {
            return [];
          }

          return role.permissions
            .filter(
              (grant) =>
                grant.permission.name === permissionName &&
                grant.permission.isActive
            )
            .map((grant) => grant.scope);
        }
      );

      // 2. Find applicable individual overrides.
      const overrides = membership.permissionOverrides.filter(
        (override) =>
          override.permission.name === permissionName &&
          override.permission.isActive
      );

      // 3. Explicit DENY takes precedence over role grants.
      const hasExplicitDeny = overrides.some(
        (override) => override.effect === "DENY"
      );

      if (hasExplicitDeny) {
        return res.status(403).json({
          success: false,
          message: "This permission has been explicitly denied",
        });
      }

      // 4. Individual GRANT is allowed only for delegable permissions.
      const individualGrantScopes = overrides
        .filter(
          (override) =>
            override.effect === "GRANT" &&
            override.permission.isDelegable
        )
        .map((override) => override.scope);

      const effectiveScopes = [
        ...new Set([
          ...roleScopes,
          ...individualGrantScopes,
        ]),
      ];

      if (effectiveScopes.length === 0) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action",
        });
      }

      // Make authorized scopes available to downstream controllers.
      res.locals.permissionScopes = {
        ...(res.locals.permissionScopes ?? {}),
        [permissionName]: effectiveScopes,
      };

      return next();
    } catch (error) {
      return next(error);
    }
  };
}