import type { Request, Response } from "express";
import { createProfilePhotoUploadSignature, deleteProfilePhoto, verifyProfilePhotoAsset } from "../../media/media.service.js";
import { prisma } from "../../database/prisma.js";





export function getProfilePhotoUploadSignatureController(
  req: Request,
  res: Response,
) {
  if (!req.auth) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const signature =
    createProfilePhotoUploadSignature(
      req.auth.userId,
    );

  return res.status(200).json({
    success: true,
    message:
      "Upload signature generated successfully",
    data: signature,
  });
}

export async function updateProfilePhotoController(
  req: Request,
  res: Response,
) {
  if (!req.auth) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const {
    profilePhotoUrl,
    profilePhotoKey,
  } = req.body;

  if (
    typeof profilePhotoUrl !== "string" ||
    typeof profilePhotoKey !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Profile photo URL and key are required",
    });
  }

  try {
    /*
     * ---------------------------------------------------
     * VERIFY CLOUDINARY ASSET
     * ---------------------------------------------------
     */

    await verifyProfilePhotoAsset(
      req.auth.userId,
      profilePhotoKey,
      profilePhotoUrl,
    );

    /*
     * ---------------------------------------------------
     * GET CURRENT PHOTO
     * ---------------------------------------------------
     */

    const currentUser =
      await prisma.user.findUnique({
        where: {
          id: req.auth.userId,
        },
        select: {
          profilePhotoKey: true,
        },
      });

    /*
     * ---------------------------------------------------
     * UPDATE DATABASE
     * ---------------------------------------------------
     */

    const updatedUser =
      await prisma.user.update({
        where: {
          id: req.auth.userId,
        },

        data: {
          profilePhotoUrl,
          profilePhotoKey,
        },

        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          profilePhotoUrl: true,
          profilePhotoKey: true,
        },
      });

    /*
     * ---------------------------------------------------
     * DELETE OLD CLOUDINARY PHOTO
     * ---------------------------------------------------
     *
     * Only after the database has successfully
     * been updated.
     */

    if (
      currentUser?.profilePhotoKey &&
      currentUser.profilePhotoKey !== profilePhotoKey
    ) {
      try {
        await deleteProfilePhoto(
          currentUser.profilePhotoKey,
        );
      } catch (error) {
        /*
         * Do not fail the successful database update
         * just because deleting the old image failed.
         *
         * We can clean orphaned media later.
         */
        console.error(
          "Failed to delete old profile photo:",
          error,
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Profile photo updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error(
      "Profile photo verification failed:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Invalid profile photo",
    });
  }
}

export async function removeProfilePhotoController(
  req: Request,
  res: Response,
) {
  if (!req.auth) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    /*
     * Get current photo.
     */
    const user =
      await prisma.user.findUnique({
        where: {
          id: req.auth.userId,
        },
        select: {
          profilePhotoKey: true,
        },
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    /*
     * Remove photo reference from database first.
     */
    await prisma.user.update({
      where: {
        id: req.auth.userId,
      },

      data: {
        profilePhotoUrl: null,
        profilePhotoKey: null,
      },
    });

    /*
     * Then remove the actual Cloudinary asset.
     */
    if (user.profilePhotoKey) {
      try {
        await deleteProfilePhoto(
          user.profilePhotoKey,
        );
      } catch (error) {
        console.error(
          "Failed to delete Cloudinary profile photo:",
          error,
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Profile photo removed successfully",
      data: null,
    });
  } catch (error) {
    console.error(
      "Remove profile photo error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to remove profile photo",
    });
  }
}