import type { NextFunction, Request, Response } from "express";
import { prisma } from "../../database/prisma.js";

const permissionByType: Record<string, string> = {
  TEACHER: "SCHOOL.TEACHERS.CREATE",
  STUDENT: "SCHOOL.STUDENTS.CREATE",
  PARENT: "SCHOOL.PARENTS.CREATE",
  STAFF: "SCHOOL.TEACHERS.CREATE",
};

export async function requireInvitationCreatePermission(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const permissionName = permissionByType[req.body?.type];

    if (!permissionName) {
      return res.status(400).json({
        success: false,
        message: "A valid invitation type is required",
      });
    }

    const membership = await prisma.schoolMembership.findFirst({
      where: {
        id: req.auth.membershipId,
        userId: req.auth.userId,
        schoolId: req.auth.schoolId,
        status: "ACTIVE",
        isDeleted: false,
      },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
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
        message: "You do not have permission to send this invitation",
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
}
