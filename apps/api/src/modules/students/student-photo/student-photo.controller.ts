import type { Request, Response } from "express";
import { prisma } from "../../../database/prisma.js";
import { createStudentProfilePhotoUploadSignature, deleteStudentProfilePhoto, verifyStudentProfilePhotoAsset } from "../../media/media.service.js";





export async function getStudentProfilePhotoUploadSignatureController(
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

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId: req.auth.schoolId,
      },
      select: {
        id: true,
      },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const signature = createStudentProfilePhotoUploadSignature(
      req.auth.schoolId,
      student.id,
    );

    return res.status(200).json({
      success: true,
      data: signature,
    });
  } catch (error) {
    console.error("Student profile photo signature error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create upload signature",
    });
  }
}

export async function updateStudentProfilePhotoController(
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

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const { profilePhotoUrl, profilePhotoKey } = req.body;

    if (
      typeof profilePhotoUrl !== "string" ||
      typeof profilePhotoKey !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Profile photo URL and key are required",
      });
    }

    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId: req.auth.schoolId,
      },
      select: {
        id: true,
        profilePhotoUrl: true,
        profilePhotoKey: true,
      },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await verifyStudentProfilePhotoAsset(
      req.auth.schoolId,
      student.id,
      profilePhotoKey,
      profilePhotoUrl,
    );

    const updated = await prisma.student.updateMany({
      where: {
        id: student.id,
        schoolId: req.auth.schoolId,
      },
      data: {
        profilePhotoUrl,
        profilePhotoKey,
      },
    });

    if (updated.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Student could not be updated",
      });
    }

    if (
      student.profilePhotoKey &&
      student.profilePhotoKey !== profilePhotoKey
    ) {
      try {
        await deleteStudentProfilePhoto(student.profilePhotoKey);
      } catch (error) {
        console.error(
          "Failed to delete old student profile photo:",
          error,
        );
      }
    }

    const result = await prisma.student.findFirst({
      where: {
        id: student.id,
        schoolId: req.auth.schoolId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Student profile photo updated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Update student profile photo error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update student profile photo",
    });
  }
}

export async function removeStudentProfilePhotoController(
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

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId: req.auth.schoolId,
      },
      select: {
        id: true,
        profilePhotoKey: true,
      },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const updated = await prisma.student.updateMany({
      where: {
        id: student.id,
        schoolId: req.auth.schoolId,
      },
      data: {
        profilePhotoUrl: null,
        profilePhotoKey: null,
      },
    });

    if (updated.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Student could not be updated",
      });
    }

    if (student.profilePhotoKey) {
      try {
        await deleteStudentProfilePhoto(student.profilePhotoKey);
      } catch (error) {
        console.error(
          "Failed to delete student profile photo from Cloudinary:",
          error,
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Student profile photo removed successfully",
    });
  } catch (error) {
    console.error("Remove student profile photo error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to remove student profile photo",
    });
  }
}