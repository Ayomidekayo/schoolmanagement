


// import type { NextFunction, Request, Response } from "express";
// import { prisma } from "../database/prisma.js";

// export function requirePermission(permissionName: string) {
//   return async (
//     req: Request,
//     res: Response,
//     next: NextFunction
//   ) => {
//     try {
//       if (!req.auth) {
//         return res.status(401).json({
//           success: false,
//           message: "Authentication required",
//         });
//       }

//       const now = new Date();

//       const membership = await prisma.schoolMembership.findFirst({
//         where: {
//           id: req.auth.membershipId,
//           userId: req.auth.userId,
//           schoolId: req.auth.schoolId,
//           status: "ACTIVE",
//           isDeleted: false,
//         },
//         select: {
//           id: true,

//           roles: {
//             select: {
//               role: {
//                 select: {
//                   isActive: true,
//                   isDeleted: true,

//                   permissions: {
//                     where: {
//                       schoolId: req.auth.schoolId,
//                       isEnabled: true,
//                     },
//                     select: {
//                       scope: true,
//                       permission: {
//                         select: {
//                           name: true,
//                           isActive: true,
//                         },
//                       },
//                     },
//                   },
//                 },
//               },
//             },
//           },

//           permissionOverrides: {
//             where: {
//               schoolId: req.auth.schoolId,
//               isActive: true,
//               OR: [
//                 { expiresAt: null },
//                 { expiresAt: { gt: now } },
//               ],
//             },
//             select: {
//               effect: true,
//               scope: true,
//               permission: {
//                 select: {
//                   name: true,
//                   isActive: true,
//                   isDelegable: true,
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

//       // 1. Collect enabled role permissions.
//       const roleScopes = membership.roles.flatMap(
//         ({ role }) => {
//           if (!role.isActive || role.isDeleted) {
//             return [];
//           }

//           return role.permissions
//             .filter(
//               (grant) =>
//                 grant.permission.name === permissionName &&
//                 grant.permission.isActive
//             )
//             .map((grant) => grant.scope);
//         }
//       );

//       // 2. Find applicable individual overrides.
//       const overrides = membership.permissionOverrides.filter(
//         (override) =>
//           override.permission.name === permissionName &&
//           override.permission.isActive
//       );

//       // 3. Explicit DENY takes precedence over role grants.
//       const hasExplicitDeny = overrides.some(
//         (override) => override.effect === "DENY"
//       );

//       if (hasExplicitDeny) {
//         return res.status(403).json({
//           success: false,
//           message: "This permission has been explicitly denied",
//         });
//       }

//       // 4. Individual GRANT is allowed only for delegable permissions.
//       const individualGrantScopes = overrides
//         .filter(
//           (override) =>
//             override.effect === "GRANT" &&
//             override.permission.isDelegable
//         )
//         .map((override) => override.scope);

//       const effectiveScopes = [
//         ...new Set([
//           ...roleScopes,
//           ...individualGrantScopes,
//         ]),
//       ];

//       if (effectiveScopes.length === 0) {
//         return res.status(403).json({
//           success: false,
//           message: "You do not have permission to perform this action",
//         });
//       }

//       // Make authorized scopes available to downstream controllers.
//       res.locals.permissionScopes = {
//         ...(res.locals.permissionScopes ?? {}),
//         [permissionName]: effectiveScopes,
//       };

//       return next();
//     } catch (error) {
//       return next(error);
//     }
//   };
// }


import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/prisma.js";

/**
 * Replace the existing requirePermission() function with this implementation.
 * Keep requirePlatformRole() and requireRole() as they are.
 *
 * SCHOOL_OWNER is an unconditional school-level super-admin. Individual
 * permission DENY overrides must never lock the owner out of their own school.
 * SCHOOL_ADMIN receives broad default access through the RBAC seed, while the
 * owner can still restrict a particular staff membership using overrides.
 */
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
                  // SchoolRole.code comes from the role seed (e.g. SCHOOL_OWNER).
                  code: true,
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

      const activeRoles = membership.roles.filter(
        ({ role }) => role.isActive && !role.isDeleted,
      );

      // The owner is the authority for the school and cannot be locked out by
      // role customization or an individual DENY override.
      const isSchoolOwner = activeRoles.some(
        ({ role }) => role.code === "SCHOOL_OWNER",
      );

      if (isSchoolOwner) {
        res.locals.permissionScopes = {
          ...(res.locals.permissionScopes ?? {}),
          [permissionName]: ["SCHOOL"],
        };
        return next();
      }

      // Collect matching permissions granted by the member's active school roles.
      const roleScopes = activeRoles.flatMap(({ role }) =>
        role.permissions
          .filter(
            (grant) =>
              grant.permission.name === permissionName &&
              grant.permission.isActive,
          )
          .map((grant) => grant.scope),
      );

      // Apply current individual overrides for this membership.
      const overrides = membership.permissionOverrides.filter(
        (override) =>
          override.permission.name === permissionName &&
          override.permission.isActive,
      );

      // Explicit DENY takes precedence over every non-owner role grant.
      if (overrides.some((override) => override.effect === "DENY")) {
        return res.status(403).json({
          success: false,
          message: "This permission has been restricted for your account",
        });
      }

      // Individual grants are permitted only where the catalogue marks the
      // permission as delegable. Role grants still work for non-delegable items.
      const individualGrantScopes = overrides
        .filter(
          (override) =>
            override.effect === "GRANT" &&
            override.permission.isDelegable,
        )
        .map((override) => override.scope);

      const effectiveScopes = [
        ...new Set([...roleScopes, ...individualGrantScopes]),
      ];

      if (effectiveScopes.length === 0) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action",
        });
      }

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
