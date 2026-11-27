import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./academic-subject.service.js";

import {
  academicSubjectIdParamSchema,
  academicSubjectListQuerySchema,
  createAcademicSubjectSchema,
  updateAcademicSubjectSchema,
} from "./academic-subject.schema.js";

export async function createAcademicSubjectController(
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

    const result = createAcademicSubjectSchema.safeParse(
      req.body,
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject data",
        errors: result.error.flatten(),
      });
    }

    const subject = await service.createAcademicSubject(
      req.auth.schoolId,
      result.data,
    );

    return res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAcademicSubjectsController(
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
      academicSubjectListQuerySchema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject query",
        errors: result.error.flatten(),
      });
    }

    const subjects = await service.listAcademicSubjects(
      req.auth.schoolId,
      result.data,
    );

    return res.status(200).json({
      success: true,
      message: "Subjects retrieved successfully",
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAcademicSubjectByIdController(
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
      academicSubjectIdParamSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID",
        errors: params.error.flatten(),
      });
    }

    const subject =
      await service.getAcademicSubjectById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Subject retrieved successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAcademicSubjectController(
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
      academicSubjectIdParamSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateAcademicSubjectSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject data",
        errors: body.error.flatten(),
      });
    }

    const subject =
      await service.updateAcademicSubject(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
}

export async function deactivateAcademicSubjectController(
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
      academicSubjectIdParamSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID",
        errors: params.error.flatten(),
      });
    }

    const subject =
      await service.deactivateAcademicSubject(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Subject deactivated successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
}

export async function reactivateAcademicSubjectController(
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
      academicSubjectIdParamSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID",
        errors: params.error.flatten(),
      });
    }

    const subject =
      await service.reactivateAcademicSubject(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Subject reactivated successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
}