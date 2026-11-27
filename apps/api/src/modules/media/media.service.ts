import { v2 as cloudinary } from "cloudinary";

const cloudNameEnv = process.env.CLOUDINARY_CLOUD_NAME;
const apiKeyEnv = process.env.CLOUDINARY_API_KEY;
const apiSecretEnv = process.env.CLOUDINARY_API_SECRET;

if (!cloudNameEnv) {
  throw new Error(
    "CLOUDINARY_CLOUD_NAME is not configured",
  );
}

if (!apiKeyEnv) {
  throw new Error(
    "CLOUDINARY_API_KEY is not configured",
  );
}

if (!apiSecretEnv) {
  throw new Error(
    "CLOUDINARY_API_SECRET is not configured",
  );
}

// After the checks above, these are guaranteed strings.
const cloudName: string = cloudNameEnv;
const apiKey: string = apiKeyEnv;
const apiSecret: string = apiSecretEnv;

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

export { cloudinary };

/* =====================================================
   STUDENT PROFILE PHOTO
   ===================================================== */

export function createStudentProfilePhotoUploadSignature(
  schoolId: string,
  studentId: string,
) {
  const timestamp = Math.floor(Date.now() / 1000);

  const folder =
    `schoolos/schools/${schoolId}/students/${studentId}/profile`;

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    apiSecret,
  );

  return {
    timestamp,
    signature,
    folder,
    cloudName,
    apiKey,
  };
}

export async function verifyStudentProfilePhotoAsset(
  schoolId: string,
  studentId: string,
  publicId: string,
  secureUrl: string,
) {
  const expectedPrefix =
    `schoolos/schools/${schoolId}/students/${studentId}/profile/`;

  if (!publicId.startsWith(expectedPrefix)) {
    throw new Error(
      "Profile photo does not belong to this student",
    );
  }

  const resource = await cloudinary.api.resource(
    publicId,
    {
      resource_type: "image",
    },
  );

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

export async function deleteStudentProfilePhoto(
  publicId: string,
) {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
}

/* =====================================================
   SCHOOL LOGO
   ===================================================== */

export function createSchoolLogoUploadSignature(
  schoolId: string,
) {
  const timestamp = Math.floor(Date.now() / 1000);

  const folder =
    `schoolos/schools/${schoolId}/branding`;

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    apiSecret,
  );

  return {
    timestamp,
    signature,
    folder,
    cloudName,
    apiKey,
  };
}

export async function verifySchoolLogoAsset(
  schoolId: string,
  publicId: string,
  secureUrl: string,
) {
  const expectedPrefix =
    `schoolos/schools/${schoolId}/branding/`;

  if (!publicId.startsWith(expectedPrefix)) {
    throw new Error(
      "School logo does not belong to this school",
    );
  }

  const resource = await cloudinary.api.resource(
    publicId,
    {
      resource_type: "image",
    },
  );

  if (!resource) {
    throw new Error(
      "School logo was not found in Cloudinary",
    );
  }

  if (resource.resource_type !== "image") {
    throw new Error(
      "School logo must be an image",
    );
  }

  if (resource.public_id !== publicId) {
    throw new Error(
      "Invalid Cloudinary public ID",
    );
  }

  if (resource.secure_url !== secureUrl) {
    throw new Error(
      "School logo URL does not match the Cloudinary asset",
    );
  }

  return resource;
}

export async function deleteSchoolLogo(
  publicId: string,
) {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
}