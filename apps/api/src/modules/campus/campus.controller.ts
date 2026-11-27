import type { Request, Response } from "express";

import {
  createCampusSchema,
  updateCampusSchema,
} from "./campus.schema.js";

import {
  createCampus,
  getCampuses,
  getCampusById,
  updateCampus,
  deactivateCampus,
} from "./campus.service.js";

export async function createCampusController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = createCampusSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    const campus = await createCampus(
      req.auth.schoolId,
      result.data
    );

    return res.status(201).json({
      success: true,
      message: "Campus created successfully",
      data: campus,
    });
  } catch (error) {
    console.error("Create campus error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create campus",
    });
  }
}

export async function getCampusesController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const campuses = await getCampuses(
      req.auth.schoolId
    );

    return res.status(200).json({
      success: true,
      message: "Campuses retrieved successfully",
      data: campuses,
    });
  } catch (error) {
    console.error("Get campuses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve campuses",
    });
  }
}

export async function getCampusByIdController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const campusId = req.params.id;

    if (Array.isArray(campusId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campus ID",
      });
    }

    const campus = await getCampusById(
      req.auth.schoolId,
      campusId
    );

    if (!campus) {
      return res.status(404).json({
        success: false,
        message: "Campus not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Campus retrieved successfully",
      data: campus,
    });
  } catch (error) {
    console.error("Get campus error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve campus",
    });
  }
}

export async function updateCampusController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const campusId = req.params.id;

    if (Array.isArray(campusId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campus ID",
      });
    }

    const result = updateCampusSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    const campus = await updateCampus(
      req.auth.schoolId,
      campusId,
      result.data
    );

    return res.status(200).json({
      success: true,
      message: "Campus updated successfully",
      data: campus,
    });
  } catch (error) {
    console.error("Update campus error:", error);

    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Campus not found",
    });
  }
}

export async function deactivateCampusController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const campusId = req.params.id;

    if (Array.isArray(campusId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campus ID",
      });
    }

    await deactivateCampus(
      req.auth.schoolId,
      campusId
    );

    return res.status(200).json({
      success: true,
      message: "Campus deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate campus error:", error);

    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Campus not found",
    });
  }
}