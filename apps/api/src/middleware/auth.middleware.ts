import type {} from "../types/express.js";


import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { prisma } from "../database/prisma.js";
import { authConfig } from "../config/auth.js";

type SchoolJwtPayload = jwt.JwtPayload & {
  membershipId?: string;
  schoolId?: string;
};

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const token = authorization.slice(7).trim();

  let decoded: SchoolJwtPayload;

  // Verify the JWT separately from database operations.
  try {
    const verified = jwt.verify(
      token,
      authConfig.jwtSecret
    );

    if (typeof verified === "string") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    decoded = verified as SchoolJwtPayload;
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }

  const { sub: userId, membershipId, schoolId } = decoded;

  if (
    !userId ||
    !membershipId ||
    !schoolId
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token",
    });
  }

  try {
    const membership = await prisma.schoolMembership.findFirst({
      where: {
        id: membershipId,
        userId,
        schoolId,
        status: "ACTIVE",
        isDeleted: false,
      },
      select: {
        id: true,
        userId: true,
        schoolId: true,
        roles: {
          select: {
            role: {
              select: {
                code: true,
                isActive: true,
                isDeleted: true,
              },
            },
          },
        },
      },
    });

    if (!membership) {
      return res.status(401).json({
        success: false,
        message: "Active school membership not found",
      });
    }

    // Always use stable role codes, never display names.
    const roles = membership.roles
      .filter(
        ({ role }) =>
          role.isActive && !role.isDeleted
      )
      .map(({ role }) => role.code);

    req.auth = {
      userId,
      membershipId: membership.id,
      schoolId: membership.schoolId,
      roles,
    };

    return next();
  } catch (error) {
    // Database errors are server errors, not invalid credentials.
    return next(error);
  }
}