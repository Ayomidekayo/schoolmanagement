import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./teacher.service.js";

import {
  teacherIdParamSchema,
  teacherListQuerySchema,
  teacherLookupQuerySchema,
} from "./teacher.schema.js";

export async function listTeachers(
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
      teacherListQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher query",
        errors: result.error.flatten(),
      });
    }

    const teachers =
      await service.listTeachers(
        req.auth.schoolId,
        result.data,
      );

    return res.status(200).json({
      success: true,
      message: "Teachers retrieved successfully",
      data: teachers,
    });
  } catch (error) {
    next(error);
  }
}


export async function getTeacher(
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

    const params =
      teacherIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher ID",
      });
    }

    const teacher =
      await service.getTeacherById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Teacher retrieved successfully",
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
}

export async function lookupTeachers(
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
      teacherLookupQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher lookup query",
        errors: result.error.flatten(),
      });
    }

    const teachers =
      await service.lookupTeachers(
        req.auth.schoolId,
        result.data,
      );

    return res.status(200).json({
      success: true,
      message: "Teacher lookup successful",
      data: teachers,
    });
  } catch (error) {
    next(error);
  }
}