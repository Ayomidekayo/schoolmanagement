import type {} from "../types/express.js";

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import type { PlatformRole } from "../generated/prisma/client.js";
import { authConfig } from "../config/auth.js";
import { prisma } from "../database/prisma.js";

type PlatformJwtPayload = {
  sub: string;
  platformRoles?: PlatformRole[];
  tokenType?: string;
};

export async function authenticatePlatform(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authorization.slice("Bearer ".length).trim();

    const decoded = jwt.verify(
      token,
      authConfig.jwtSecret,
    ) as PlatformJwtPayload;

    if (!decoded.sub || decoded.tokenType !== "PLATFORM") {
      return res.status(401).json({
        success: false,
        message: "Invalid platform token",
      });
    }

    const roles = await prisma.platformUserRole.findMany({
      where: {
        userId: decoded.sub,
      },
      select: {
        role: true,
      },
    });

    if (roles.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Platform access denied",
      });
    }

    req.platformAuth = {
      userId: decoded.sub,
      roles: roles.map((item) => item.role),
    };

    return next();
  } catch (error) {
    return next(error);
  }
}