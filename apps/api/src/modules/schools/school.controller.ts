import type { Request, Response } from "express";

import { updateSchoolSchema } from "./school.schema.js";
import {
  getMySchool,
  updateMySchool,
} from "./school.service.js";
import { createSchoolLogoUploadSignature, verifySchoolLogoAsset } from "../media/media.service.js";

export async function getMySchoolController(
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

    const school = await getMySchool(
      req.auth.schoolId,
    );

    return res.status(200).json({
      success: true,
      message: "School retrieved successfully",
      data: school,
    });
  } catch (error) {
    console.error("Get school error:", error);

    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "School not found",
    });
  }
}

export async function updateMySchoolController(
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

    const result = updateSchoolSchema.safeParse(
      req.body,
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    const school = await updateMySchool(
      req.auth.schoolId,
      result.data,
    );

    return res.status(200).json({
      success: true,
      message: "School updated successfully",
      data: school,
    });
  } catch (error) {
    console.error("Update school error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update school",
    });
  }
}




export async function getSchoolLogoUploadSignatureController(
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

    const signature =
      createSchoolLogoUploadSignature(
        req.auth.schoolId,
      );

    return res.status(200).json({
      success: true,
      message: "Upload signature created successfully",
      data: signature,
    });
  } catch (error) {
    console.error(
      "School logo signature error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Unable to prepare logo upload",
    });
  }
}



export async function updateSchoolLogoController(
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

    const { publicId, secureUrl } = req.body;

    if (
      typeof publicId !== "string" ||
      typeof secureUrl !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Cloudinary publicId and secureUrl are required",
      });
    }

    // Verify that the uploaded asset belongs
    // to this school before saving the URL.
    await verifySchoolLogoAsset(
      req.auth.schoolId,
      publicId,
      secureUrl,
    );

    // Update through the school service.
    const updatedSchool = await updateMySchool(
      req.auth.schoolId,
      {
        logoUrl: secureUrl,
      },
    );

    return res.status(200).json({
      success: true,
      message: "School logo updated successfully",
      data: updatedSchool,
    });
  } catch (error) {
    console.error(
      "Update school logo error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update school logo",
    });
  }
}