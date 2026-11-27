import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  academicClassIdParamSchema,
  academicClassListQuerySchema,
  createAcademicClassSchema,
  updateAcademicClassSchema,
} from "./academic-class.schema.js";

import * as service from "./academic-class.service.js";

export async function getAcademicClassesController(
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

    const query =
      academicClassListQuerySchema.safeParse(
        req.query,
      );

    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: query.error.flatten(),
      });
    }

    const result =
      await service.listAcademicClasses(
        req.auth.schoolId,
        query.data,
      );

    return res.status(200).json({
      success: true,
      message: "Academic classes retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAcademicClassByIdController(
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
      academicClassIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic class ID",
        errors: params.error.flatten(),
      });
    }

    const academicClass =
      await service.getAcademicClassById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Academic class retrieved successfully",
      data: academicClass,
    });
  } catch (error) {
  console.error(
    "[ACADEMIC_CLASS_CONTROLLER] Get class details failed",
    {
      schoolId: req.auth?.schoolId,
      classId: req.params.id,
      error,
    },
  );

  next(error);
}
}

export async function createAcademicClassController(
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

    const body =
      createAcademicClassSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic class data",
        errors: body.error.flatten(),
      });
    }

    const academicClass =
      await service.createAcademicClass(
        req.auth.schoolId,
        body.data,
      );

    return res.status(201).json({
      success: true,
      message: "Academic class created successfully",
      data: academicClass,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAcademicClassController(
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
      academicClassIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic class ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateAcademicClassSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic class data",
        errors: body.error.flatten(),
      });
    }

    const academicClass =
      await service.updateAcademicClass(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message: "Academic class updated successfully",
      data: academicClass,
    });
  } catch (error) {
    next(error);
  }
}

export async function deactivateAcademicClassController(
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
      academicClassIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic class ID",
      });
    }

    const academicClass =
      await service.deactivateAcademicClass(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Academic class deactivated successfully",
      data: academicClass,
    });
  } catch (error) {
    next(error);
  }
}

export async function reactivateAcademicClassController(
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
      academicClassIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic class ID",
      });
    }

    const academicClass =
      await service.reactivateAcademicClass(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Academic class reactivated successfully",
      data: academicClass,
    });
  } catch (error) {
    next(error);
  }
}