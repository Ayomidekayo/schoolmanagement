
import { Buffer } from "node:buffer";
import { cloudinary } from "../media/media.service.js";


const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

if (!cloudName) {
  throw new Error("CLOUDINARY_CLOUD_NAME is not configured");
}

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

function extractCloudinaryPublicId(
  secureUrl: string,
): string | null {
  try {
    const url = new URL(secureUrl);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "res.cloudinary.com"
    ) {
      return null;
    }

    const prefix = `/${cloudName}/image/upload/`;

    if (!url.pathname.startsWith(prefix)) {
      return null;
    }

    const parts = url.pathname
      .slice(prefix.length)
      .split("/")
      .filter(Boolean);

    // Cloudinary URLs may contain transformations before the version.
    const versionIndex = parts.findIndex((part) =>
      /^v\d+$/.test(part),
    );

    if (versionIndex === -1) return null;

    const publicIdParts = parts
      .slice(versionIndex + 1)
      .map(decodeURIComponent);

    if (!publicIdParts.length) return null;

    const lastIndex = publicIdParts.length - 1;
    const lastPart = publicIdParts[lastIndex]!;
    const extensionIndex = lastPart.lastIndexOf(".");

    if (extensionIndex > 0) {
      publicIdParts[lastIndex] = lastPart.slice(
        0,
        extensionIndex,
      );
    }

    return publicIdParts.join("/");
  } catch {
    return null;
  }
}

async function downloadPdfImage(
  publicId: string,
  expectedPrefix: string,
  expectedSecureUrl?: string,
): Promise<Buffer | null> {
  if (!publicId.startsWith(expectedPrefix)) {
    return null;
  }

  // Confirm that the asset exists and belongs to this
  // school's expected Cloudinary folder.
  const resource = await cloudinary.api.resource(
    publicId,
    {
      resource_type: "image",
      type: "upload",
    },
  );

  if (
    resource.public_id !== publicId ||
    resource.resource_type !== "image" ||
    resource.type !== "upload"
  ) {
    return null;
  }

  if (
    expectedSecureUrl &&
    resource.secure_url !== expectedSecureUrl
  ) {
    return null;
  }

  // Generate a JPEG delivery URL for PDFKit.
  const imageUrl = cloudinary.url(publicId, {
    secure: true,
    resource_type: "image",
    type: "upload",
    format: "jpg",
    transformation: [
      {
        width: 900,
        height: 900,
        crop: "limit",
        quality: "auto",
      },
    ],
  });

  const parsedUrl = new URL(imageUrl);

  // Only download from our configured Cloudinary account.
  if (
    parsedUrl.protocol !== "https:" ||
    parsedUrl.hostname !== "res.cloudinary.com" ||
    !parsedUrl.pathname.startsWith(
      `/${cloudName}/image/upload/`,
    )
  ) {
    return null;
  }

  const response = await fetch(parsedUrl, {
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(
      `Cloudinary image download failed: ${response.status}`,
    );
  }

  const contentType = response.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "image/jpeg") {
    throw new Error(
      `Expected a JPEG image but received ${contentType ?? "unknown content type"}`,
    );
  }

  const buffer = Buffer.from(
    await response.arrayBuffer(),
  );

  if (buffer.byteLength > MAX_IMAGE_SIZE) {
    throw new Error("PDF image exceeds the allowed size.");
  }

  return buffer;
}

/* =====================================================
   STUDENT PROFILE PHOTO
   ===================================================== */

export async function resolveStudentPhotoFromPrivateStorage(
  schoolId: string,
  storedPhotoReference: string | null,
  studentId: string,
): Promise<Buffer | null> {
  if (!storedPhotoReference) return null;

  const reference = storedPhotoReference.trim();

  if (!reference) return null;

  // Support the Cloudinary public_id as well as older
  // records that only contain the secure URL.
  const isUrl = /^https:\/\//i.test(reference);

  const publicId = isUrl
    ? extractCloudinaryPublicId(reference)
    : reference;

  if (!publicId) return null;

  const expectedPrefix =
    `schoolos/schools/${schoolId}/students/${studentId}/profile/`;

  return downloadPdfImage(
    publicId,
    expectedPrefix,
    isUrl ? reference : undefined,
  );
}

/* =====================================================
   SCHOOL LOGO
   ===================================================== */

export async function resolveSchoolLogoFromPrivateStorage(
  schoolId: string,
  storedLogoReference: string | null,
): Promise<Buffer | null> {
  if (!storedLogoReference) return null;

  const publicId = extractCloudinaryPublicId(
    storedLogoReference,
  );

  if (!publicId) return null;

  const expectedPrefix =
    `schoolos/schools/${schoolId}/branding/`;

  return downloadPdfImage(
    publicId,
    expectedPrefix,
    storedLogoReference,
  );
}
