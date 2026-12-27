import type { Request, Response } from "express";

import * as service from "./onboarding.service.js";
import {
  completeSchoolOnboardingSchema,
} from "./onboarding.schema.js";


function isOnboardingBusinessError(message: string): boolean {
  return (
    message === "School not found" ||
    message.includes("already been completed") ||
    message === "Academic template not found" ||
    message.includes("does not exist in the selected template") ||
    message.includes("does not support school type") ||
    message.includes("does not support the") ||
    message.includes("already exists") ||
    message.includes("Duplicate department") ||
    message.includes("Department name is required") ||
    message.includes("must apply to at least one class") ||
    message.includes("references unknown class") ||
    message.includes("contains duplicate class") ||
    message.includes("Unable to resolve school class") ||
    message.includes("Add at least one department") ||
    message.includes("Department label cannot exceed") ||
    message.includes("Session end date must be after")
  );
}

export async function completeSchoolOnboardingController(
  req: Request,
  res: Response,
) {
  try {
    /*
     * --------------------------------------------------
     * 1. Verify authentication
     * --------------------------------------------------
     */
    if (!req.auth) {
      console.error(
        "[ONBOARDING] Authentication missing",
      );

      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { schoolId, userId } = req.auth;

    if (!schoolId) {
      return res.status(401).json({
        success: false,
        message: "School authentication context is missing",
      });
    }

    console.log(
      "[ONBOARDING] Starting school onboarding",
      {
        schoolId,
        userId,
      },
    );

    /*
     * --------------------------------------------------
     * 2. Validate request body
     * --------------------------------------------------
     */
    const validation =
      completeSchoolOnboardingSchema.safeParse(
        req.body,
      );

    if (!validation.success) {
      const errors = validation.error.issues.map(
        (issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        }),
      );

      console.warn(
        "[ONBOARDING] Request validation failed",
        errors,
      );

      return res.status(400).json({
        success: false,
        message: "Invalid onboarding information",
        errors,
      });
    }

    /*
     * --------------------------------------------------
     * 3. Pass validated input to service
     * --------------------------------------------------
     */
    const result =
      await service.completeSchoolOnboarding(
        schoolId,
        validation.data,
      );

    /*
     * --------------------------------------------------
     * 4. Return successful response
     * --------------------------------------------------
     */
    console.log(
      "[ONBOARDING] Completed successfully",
      {
        schoolId,
        userId,
      },
    );

    return res.status(201).json({
      success: true,
      message:
        "School onboarding completed successfully",
      data: result,
    });
  } catch (error) {
    /*
     * --------------------------------------------------
     * 5. Handle errors
     * --------------------------------------------------
     */
    console.error(
      "\n========== SCHOOL ONBOARDING ERROR ==========",
    );

    console.error("Error:", error);

    if (error instanceof Error) {
      console.error("Message:", error.message);
      console.error("Name:", error.name);
      console.error("Stack:", error.stack);
    }

    console.error(
      "=============================================\n",
    );

    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete school onboarding";

    /*
     * Known business errors
     */
    const isBusinessError = isOnboardingBusinessError(message);

    if (isBusinessError) {
      return res.status(400).json({
        success: false,
        message,
      });
    }

    /*
     * Unexpected server/database errors
     */
    return res.status(500).json({
      success: false,
      message:
        "Unable to complete school onboarding",
    });
  }
}
export async function getSchoolOnboardingSummaryController(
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

    const { schoolId, userId } = req.auth;

    if (!schoolId) {
      return res.status(401).json({
        success: false,
        message: "School authentication context is missing",
      });
    }

    console.log("[ONBOARDING] Fetching school summary", {
      schoolId,
      userId,
      timestamp: new Date().toISOString(),
    });

    const result =
      await service.getSchoolOnboardingSummary(schoolId);

    console.log("[ONBOARDING] Summary retrieved successfully", {
      schoolId,
      onboardingCompleted: result.onboardingCompleted,
      levels: result.levels.length,
      programs: result.programs.length,
      subjects: result.subjects.length,
    });

    return res.status(200).json({
      success: true,
      message: "School onboarding summary retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("[ONBOARDING] SUMMARY RETRIEVAL FAILED", {
      timestamp: new Date().toISOString(),
      schoolId: req.auth?.schoolId,
      error,
    });

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve school onboarding summary",
    });
  }
}