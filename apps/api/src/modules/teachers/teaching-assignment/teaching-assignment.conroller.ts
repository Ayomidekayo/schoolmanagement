import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./teaching-assignment.service.js";

import {
  createTeachingAssignmentSchema,
  teachingAssignmentIdParamSchema,
  teachingAssignmentListQuerySchema,
  updateTeachingAssignmentSchema,
} from "./teaching-assignment.schema.js";

/**
 * Extract campus context only from trusted server-side
 * authentication data. Never read it from req.query or req.body.
 *
 * This supports campusId when your authentication middleware
 * attaches an authorised campus to req.auth.
 */
function getAuthenticatedCampusId(
  auth: NonNullable<Request["auth"]>,
): string | undefined {
  const authenticatedContext = auth as typeof auth & {
    campusId?: string | null;
  };

  return authenticatedContext.campusId ?? undefined;
}

/* ============================================================
   LIST ASSIGNMENTS
============================================================ */

export async function listTeachingAssignments(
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
      teachingAssignmentListQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teaching assignment query",
        errors: result.error.flatten(),
      });
    }

    const campusId =
      getAuthenticatedCampusId(req.auth);

    const assignments =
      await service.listTeachingAssignments(
        req.auth.schoolId,
        result.data,
        campusId,
      );

    return res.status(200).json({
      success: true,
      message:
        "Teaching assignments retrieved successfully",
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
}

/* ============================================================
   CREATE ASSIGNMENT
============================================================ */

export async function createTeachingAssignment(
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

    if (!req.auth.membershipId) {
      return res.status(403).json({
        success: false,
        message:
          "An active school membership is required.",
      });
    }

    const result =
      createTeachingAssignmentSchema.safeParse(
        req.body,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid teaching assignment data",
        errors: result.error.flatten(),
      });
    }

    const campusId =
      getAuthenticatedCampusId(req.auth);

    const assignment =
      await service.createTeachingAssignment(
        req.auth.schoolId,
        req.auth.membershipId,
        result.data,
        campusId,
      );

    return res.status(201).json({
      success: true,
      message:
        "Teaching assignment created successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

/* ============================================================
   GET ASSIGNMENT
============================================================ */

export async function getTeachingAssignment(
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
      teachingAssignmentIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teaching assignment ID",
        errors: params.error.flatten(),
      });
    }

    const assignment =
      await service.getTeachingAssignmentById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Teaching assignment retrieved successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

/* ============================================================
   UPDATE ASSIGNMENT
============================================================ */

export async function updateTeachingAssignment(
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
      teachingAssignmentIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teaching assignment ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateTeachingAssignmentSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teaching assignment data",
        errors: body.error.flatten(),
      });
    }

    const assignment =
      await service.updateTeachingAssignment(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Teaching assignment updated successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

/* ============================================================
   DEACTIVATE ASSIGNMENT
============================================================ */

export async function deleteTeachingAssignment(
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
      teachingAssignmentIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid teaching assignment ID",
        errors: params.error.flatten(),
      });
    }

    await service.deleteTeachingAssignment(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message:
        "Teaching assignment deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
}