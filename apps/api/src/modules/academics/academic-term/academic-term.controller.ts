import type { Request, Response } from "express";

import {
  createTerm,
  getTerms,
  getTermById,
  updateTerm,
  deactivateTerm,
} from "./academic-term.service.js";

export async function createTermController(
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

    const term = await createTerm(
      req.auth.schoolId,
      req.body,
    );

    return res.status(201).json({
      success: true,
      message: "Term created successfully",
      data: term,
    });
  } catch (error) {
    console.error("Create term error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create term",
    });
  }
}

export async function getTermsController(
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

    const { academicSessionId } = req.params;

    if (Array.isArray(academicSessionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
      });
    }

    const terms = await getTerms(
      req.auth.schoolId,
      academicSessionId,
    );

    return res.status(200).json({
      success: true,
      message: "Terms retrieved successfully",
      data: terms,
    });
  } catch (error) {
    console.error("Get terms error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unable to retrieve terms";

    return res.status(
      message === "Academic session not found"
        ? 404
        : 500,
    ).json({
      success: false,
      message,
    });
  }
}

export async function getTermByIdController(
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

    const { id } = req.params;

    if (Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid term ID",
      });
    }

    const term = await getTermById(
      req.auth.schoolId,
      id,
    );

    if (!term) {
      return res.status(404).json({
        success: false,
        message: "Term not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Term retrieved successfully",
      data: term,
    });
  } catch (error) {
    console.error("Get term error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve term",
    });
  }
}

export async function updateTermController(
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

    const { id } = req.params;

    if (Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid term ID",
      });
    }

    const term = await updateTerm(
      req.auth.schoolId,
      id,
      req.body,
    );

    return res.status(200).json({
      success: true,
      message: "Term updated successfully",
      data: term,
    });
  } catch (error) {
    console.error("Update term error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unable to update term";

    return res.status(
      message === "Term not found" ? 404 : 400,
    ).json({
      success: false,
      message,
    });
  }
}

export async function deactivateTermController(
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

    const { id } = req.params;

    if (Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid term ID",
      });
    }

    await deactivateTerm(
      req.auth.schoolId,
      id,
    );

    return res.status(200).json({
      success: true,
      message: "Term deactivated successfully",
    });
  } catch (error) {
    console.error(
      "Deactivate term error:",
      error,
    );

    const message =
      error instanceof Error
        ? error.message
        : "Unable to deactivate term";

    return res.status(
      message === "Term not found" ? 404 : 400,
    ).json({
      success: false,
      message,
    });
  }
}