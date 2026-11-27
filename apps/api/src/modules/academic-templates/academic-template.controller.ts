import type {
  Request,
  Response,
} from "express";

import * as service from "./academic-template.service.js";

import {
  academicTemplateFiltersSchema,
  createAcademicTemplateSchema,
} from "./academic-template.schema.js";

export async function getAcademicTemplatesController(
  req: Request,
  res: Response,
) {
  try {
    const parsedFilters = academicTemplateFiltersSchema.safeParse(
      req.query,
    );

    if (!parsedFilters.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic template filters",
        errors: parsedFilters.error.flatten(),
      });
    }

    const templates =
      await service.getActiveAcademicTemplates(
        parsedFilters.data,
      );

    return res.status(200).json({
      success: true,
      data: templates,
    });
  } catch (error) {
    console.error(
      "Failed to fetch academic templates:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch academic templates",
    });
  }
}

export async function getAcademicTemplateByCodeController(
  req: Request,
  res: Response,
) {
  try {
    const { code } = req.params;

    if (typeof code !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid academic template code",
      });
    }

    const template =
      await service.getAcademicTemplateByCode(code);

    return res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Academic template not found";

    if (message === "Academic template not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    console.error(
      "Failed to fetch academic template:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch academic template",
    });
  }
}

export async function createAcademicTemplateController(
  req: Request,
  res: Response,
) {
  try {
    // 1. Validate the incoming request
    const validation = createAcademicTemplateSchema.safeParse(
      req.body,
    );

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic template information",
        errors: validation.error.flatten(),
      });
    }

    // 2. Pass validated data to the service
    const template = await service.createAcademicTemplate(
      validation.data,
    );

    // 3. Return successful response
    return res.status(201).json({
      success: true,
      message: "Academic template created successfully",
      data: template,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create academic template";

    if (
      message.includes("already exists") ||
      message.includes("Duplicate")
    ) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    console.error(
      "Failed to create academic template:",
      error,
    );

    return res.status(400).json({
      success: false,
      message,
    });
  }
}