import type { Request, Response } from "express";

import {
  createEnrollment,
  getEnrollments,
  getEnrollmentById,
  updateEnrollment,
  deactivateEnrollment,
  changeEnrollment,
} from "./enrollment.service.js";

import {
  createEnrollmentSchema,
  updateEnrollmentSchema,
  changeEnrollmentSchema,
} from "./enrollment.schema.js";

import type {
  EnrollmentListQuery,
} from "./enrollment.schema.js";

// ============================================================
// CREATE ENROLLMENT
// ============================================================

export async function createEnrollmentController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Validate request body.
    const parsed =
      createEnrollmentSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment details",
        errors: parsed.error.flatten(),
      });
    }

    const enrollment =
      await createEnrollment(
        req.auth.schoolId,
        parsed.data,
      );

    return res.status(201).json({
      success: true,
      message: "Student enrolled successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error(
      "Create enrollment error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create enrollment",
    });
  }
}

// ============================================================
// GET ENROLLMENTS
// ============================================================

export async function getEnrollmentsController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const query =
      req.validatedQuery as EnrollmentListQuery;

    const enrollments =
      await getEnrollments(
        req.auth.schoolId,
        query,
      );

    return res.status(200).json({
      success: true,
      message: "Enrollments retrieved successfully",
      data: enrollments,
    });
  } catch (error) {
    console.error(
      "Get enrollments error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch enrollments",
    });
  }
}

// ============================================================
// GET ENROLLMENT BY ID
// ============================================================

export async function getEnrollmentByIdController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const enrollmentId = req.params.id;

    if (typeof enrollmentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID",
      });
    }

    const enrollment =
      await getEnrollmentById(
        req.auth.schoolId,
        enrollmentId,
      );

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: enrollment,
    });
  } catch (error) {
    console.error(
      "Get enrollment error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to retrieve enrollment",
    });
  }
}

// ============================================================
// UPDATE ENROLLMENT
// ============================================================

export async function updateEnrollmentController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const enrollmentId = req.params.id;

    if (typeof enrollmentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID",
      });
    }

    // Validate request body.
    const parsed =
      updateEnrollmentSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment update details",
        errors: parsed.error.flatten(),
      });
    }

    const enrollment =
      await updateEnrollment(
        req.auth.schoolId,
        enrollmentId,
        parsed.data,
      );

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enrollment updated successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error(
      "Update enrollment error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update enrollment",
    });
  }
}

// ============================================================
// DEACTIVATE / WITHDRAW ENROLLMENT
// ============================================================

export async function deactivateEnrollmentController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const enrollmentId = req.params.id;

    if (typeof enrollmentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID",
      });
    }

    const enrollment =
      await deactivateEnrollment(
        req.auth.schoolId,
        enrollmentId,
      );

    return res.status(200).json({
      success: true,
      message: "Enrollment withdrawn successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error(
      "Deactivate enrollment error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to withdraw enrollment",
    });
  }
}

// ============================================================
// CHANGE STUDENT PLACEMENT
// ============================================================

export async function changeEnrollmentController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const enrollmentId = req.params.id;

    if (typeof enrollmentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID",
      });
    }

    // Validate placement-change request.
    const parsed =
      changeEnrollmentSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement details",
        errors: parsed.error.flatten(),
      });
    }

    const enrollment =
      await changeEnrollment(
        req.auth.schoolId,
        enrollmentId,
        parsed.data,
      );

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student placement changed successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error(
      "Change enrollment error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to change student placement",
    });
  }
}