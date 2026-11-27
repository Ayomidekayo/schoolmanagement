import type { Request, Response } from "express";

import {
  activateGradingConfiguration,
  createGradingConfiguration,
  getGradingConfigurationById,
  getGradingConfigurations,
} from "./grading.service.js";

function getSchoolId(req: Request): string {
  if (!req.auth?.schoolId) {
    throw new Error("School context not found");
  }

  return req.auth.schoolId;
}

function getParamId(req: Request): string {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new Error("Invalid id");
  }

  return id;
}

export async function createGradingConfigurationController(
  req: Request,
  res: Response,
) {
  try {
    const result = await createGradingConfiguration(
      getSchoolId(req),
      req.body,
    );

    return res.status(201).json({
      success: true,
      message: "Grading configuration created successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create grading configuration",
    });
  }
}

export async function getGradingConfigurationsController(
  req: Request,
  res: Response,
) {
  try {
    const result = await getGradingConfigurations(
      getSchoolId(req),
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to get grading configurations",
    });
  }
}

export async function getGradingConfigurationByIdController(
  req: Request,
  res: Response,
) {
  try {
    const result =
      await getGradingConfigurationById(
        getSchoolId(req),
        getParamId(req),
      );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Grading configuration not found",
    });
  }
}

export async function activateGradingConfigurationController(
  req: Request,
  res: Response,
) {
  try {
    const result =
      await activateGradingConfiguration(
        getSchoolId(req),
        getParamId(req),
      );

    return res.status(200).json({
      success: true,
      message: "Grading configuration activated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to activate grading configuration",
    });
  }
}