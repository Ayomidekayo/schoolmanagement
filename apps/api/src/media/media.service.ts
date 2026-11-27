import { cloudinary } from "./cloudinary.service.js";

export function createProfilePhotoUploadSignature(
  userId: string,
) {
  const timestamp = Math.floor(Date.now() / 1000);

  const folder = `schoolos/users/${userId}/profile`;

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    process.env.CLOUDINARY_API_SECRET!,
  );

  return {
    timestamp,
    signature,
    folder,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
  };
}

/**
 * Verify that a Cloudinary asset:
 * - exists
 * - is an image
 * - belongs to the authenticated user's folder
 * - has the expected public ID
 */
export async function verifyProfilePhotoAsset(
  userId: string,
  publicId: string,
  secureUrl: string,
) {
  const expectedPrefix =
    `schoolos/users/${userId}/profile/`;

  if (!publicId.startsWith(expectedPrefix)) {
    throw new Error(
      "Profile photo does not belong to this user",
    );
  }

  const resource =
    await cloudinary.api.resource(publicId, {
      resource_type: "image",
    });

  if (!resource) {
    throw new Error(
      "Profile photo was not found in Cloudinary",
    );
  }

  if (resource.resource_type !== "image") {
    throw new Error(
      "Profile photo must be an image",
    );
  }

  if (resource.public_id !== publicId) {
    throw new Error(
      "Invalid Cloudinary public ID",
    );
  }

  if (resource.secure_url !== secureUrl) {
    throw new Error(
      "Profile photo URL does not match the Cloudinary asset",
    );
  }

  return resource;
}

/**
 * Delete a Cloudinary profile photo.
 */
export async function deleteProfilePhoto(
  publicId: string,
) {
  return cloudinary.uploader.destroy(
    publicId,
    {
      resource_type: "image",
      invalidate: true,
    },
  );
}