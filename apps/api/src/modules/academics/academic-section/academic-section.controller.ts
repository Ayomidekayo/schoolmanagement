import type {
  NextFunction,
  Request,
  Response,
} from "express";

import {
  createSectionSchema,
  sectionIdParamSchema,
  sectionListQuerySchema,
  updateSectionSchema,
} from "./academic-section.schema.js";

import * as service from "./academic-section.service.js";

export async function listSections(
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
      sectionListQuerySchema.safeParse(
        req.query,
      );

    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section query",
        errors: query.error.flatten(),
      });
    }

    const result =
      await service.listSections(
        req.auth.schoolId,
        query.data,
      );

    return res.status(200).json({
      success: true,
      message: "Sections retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSection(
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
      sectionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section ID",
        errors: params.error.flatten(),
      });
    }

    const section =
      await service.getSectionById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message: "Section retrieved successfully",
      data: section,
    });
  } catch (error) {
    next(error);
  }
}

export async function createSection(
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
      createSectionSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section data",
        errors: body.error.flatten(),
      });
    }

    const section =
      await service.createSection(
        req.auth.schoolId,
        body.data,
      );

    return res.status(201).json({
      success: true,
      message: "Section created successfully",
      data: section,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSection(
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
      sectionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateSectionSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section data",
        errors: body.error.flatten(),
      });
    }

    const section =
      await service.updateSection(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message: "Section updated successfully",
      data: section,
    });
  } catch (error) {
    next(error);
  }
}

export async function deactivateSection(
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
      sectionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section ID",
        errors: params.error.flatten(),
      });
    }

    await service.deactivateSection(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Section deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function reactivateSection(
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
      sectionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid section ID",
        errors: params.error.flatten(),
      });
    }

    await service.reactivateSection(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Section reactivated successfully",
    });
  } catch (error) {
    next(error);
  }
}