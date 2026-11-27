import type { Request, Response } from "express";
import { listPlatformSchoolsSchema } from "./platform-school.schema.js";
import {
  getPlatformSchoolById,
  listPlatformSchools,
} from "./platform-school.repository.js";

export async function listPlatformSchoolsController(
  req: Request,
  res: Response,
) {
  const parsed = listPlatformSchoolsSchema.safeParse(req.query);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters",
      errors: parsed.error.flatten(),
    });
  }

  const result = await listPlatformSchools(parsed.data);

  return res.status(200).json({
    success: true,
    data: result,
  });
}

export async function getPlatformSchoolController(
  req: Request,
  res: Response,
) {
  const school = await getPlatformSchoolById(req.params.id);

  if (!school) {
    return res.status(404).json({
      success: false,
      message: "School not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: school,
  });
}
