import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./role.service.js";

import {
  roleLookupQuerySchema,
} from "./role.schema.js";

export async function lookupRoles(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result =
      roleLookupQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid role lookup query",
        errors: result.error.flatten(),
      });
    }

    const roles =
      await service.lookupRoles(result.data);

    return res.status(200).json({
      success: true,
      message: "Role lookup successful",
      data: roles,
    });
  } catch (error) {
    next(error);
  }
}