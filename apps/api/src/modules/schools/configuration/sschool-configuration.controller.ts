import type { NextFunction, Request, Response } from "express";

import {
  getSchoolConfiguration,
  updateSchoolConfiguration,
} from "./school-configuration.service.js";

import type {
  UpdateSchoolConfigurationInput,
} from "./school-configuration.schema.js";

export async function getSchoolConfigurationController(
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

    const configuration =
      await getSchoolConfiguration(
        req.auth.schoolId,
      );

    return res.status(200).json({
      success: true,
      data: configuration,
    });
  } catch (error) {
    console.error(
      "Get school configuration error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to retrieve school configuration",
    });
  }
}

export async function updateSchoolConfigurationController(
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

    const input =
      req.body as UpdateSchoolConfigurationInput;

    const configuration =
      await updateSchoolConfiguration(
        req.auth.schoolId,
        input,
      );

    return res.status(200).json({
      success: true,
      message: "School configuration updated successfully",
      data: configuration,
    });
  } catch (error) {
    console.error(
      "Update school configuration error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update school configuration",
    });
  }
}



import * as configurationService from "../configuration/school-configuration.service.js";

export async function skipSchoolOnboardingController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!req.auth.roles?.includes("SCHOOL_OWNER")) {
      return res.status(403).json({
        success: false,
        message: "Only the school owner can skip initial onboarding.",
      });
    }

    const data =
      await configurationService.skipSchoolOnboarding(
        req.auth.schoolId,
      );

    return res.status(200).json({
      success: true,
      message: "School onboarding skipped successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}