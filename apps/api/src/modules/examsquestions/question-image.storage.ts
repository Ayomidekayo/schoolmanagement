import { randomUUID } from "node:crypto";
import { cloudinary } from "../media/media.service.js";


// IMPORTANT: Change this one import path to the location of your EXISTING
// shared Cloudinary service. Do not create a second Cloudinary configuration.


export const MAX_QUESTION_IMAGE_BYTES = 5 * 1024 * 1024;
export const QUESTION_IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "gif"] as const;
export type QuestionImageFormat = (typeof QUESTION_IMAGE_FORMATS)[number];

const MIME_TO_FORMAT: Record<string, QuestionImageFormat> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured. Check the existing CLOUDINARY_* backend environment variables.");
  }

  return { cloudName, apiKey, apiSecret };
}

export function questionImagePublicIdPrefix(
  schoolId: string,
  examId: string,
  examSubjectId: string,
) {
  return `schoolos/schools/${schoolId}/exams/${examId}/subjects/${examSubjectId}/questions/`;
}

/**
 * imageKey is retained as the existing database/API field name, but its value
 * is now a Cloudinary public_id (never a URL or an S3 object key).
 */
export function isQuestionImageKeyOwnedBySubject(
  imageKey: string,
  schoolId: string,
  examId: string,
  examSubjectId: string,
) {
  const prefix = questionImagePublicIdPrefix(schoolId, examId, examSubjectId);
  const fileId = imageKey.startsWith(prefix) ? imageKey.slice(prefix.length) : "";
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(fileId);
}

export function getQuestionImageFormatFromMimeType(contentType: string): QuestionImageFormat {
  const format = MIME_TO_FORMAT[contentType];
  if (!format) {
    throw new Error("Choose a JPEG, PNG, WebP or GIF image.");
  }
  return format;
}

export async function createQuestionImageUploadUrl(
  schoolId: string,
  examId: string,
  examSubjectId: string,
  contentType: string,
  sizeBytes: number,
) {
  const format = getQuestionImageFormatFromMimeType(contentType);

  if (!Number.isInteger(sizeBytes) || sizeBytes < 1 || sizeBytes > MAX_QUESTION_IMAGE_BYTES) {
    throw new Error("Question images must be 5 MB or smaller.");
  }

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = questionImagePublicIdPrefix(schoolId, examId, examSubjectId).replace(/\/$/, "");
  const imageKey = `${folder}/${randomUUID()}`;
  const allowedFormats = QUESTION_IMAGE_FORMATS.join(",");

  // `public_id` fixes the ownership prefix in both Cloudinary folder modes.
  // `asset_folder` also keeps the Media Library organised in Dynamic folders.
  // Every signed parameter is sent unchanged by the browser.
  const signedParams = {
    timestamp,
    public_id: imageKey,
    asset_folder: folder,
    type: "authenticated",
    overwrite: false,
    allowed_formats: allowedFormats,
  };

  const signature = cloudinary.utils.api_sign_request(signedParams, apiSecret);

  // Authenticated media cannot be fetched through its ordinary delivery URL.
  // Generate a one-hour private download URL for the editor preview instead.
  const previewUrl = createQuestionImageReadUrl(imageKey, format);

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    cloudName,
    apiKey,
    signature,
    timestamp,
    imageKey,
    imageFormat: format,
    assetFolder: folder,
    deliveryType: "authenticated" as const,
    allowedFormats,
    previewUrl,
    maxBytes: MAX_QUESTION_IMAGE_BYTES,
  };
}

export function createQuestionImageReadUrl(
  publicId: string,
  format: QuestionImageFormat | string,
) {
  getCloudinaryConfig();
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;

  // This URL expires after one hour. It is generated server-side and the API
  // returns it only after checking that the requester can access the paper.
  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: "image",
    type: "authenticated",
    expires_at: expiresAt,
    attachment: false,
  });
}

export async function verifyQuestionImageAsset(
  publicId: string,
  schoolId: string,
  examId: string,
  examSubjectId: string,
) {
  if (!isQuestionImageKeyOwnedBySubject(publicId, schoolId, examId, examSubjectId)) {
    throw new Error("The selected image does not belong to this examination subject.");
  }

  let resource: {
    public_id?: string;
    resource_type?: string;
    type?: string;
    format?: string;
    bytes?: number;
  };

  try {
    resource = await cloudinary.api.resource(publicId, {
      resource_type: "image",
      type: "authenticated",
    });
  } catch {
    throw new Error("The uploaded question image could not be verified. Upload it again.");
  }

  if (
    resource.public_id !== publicId ||
    resource.resource_type !== "image" ||
    resource.type !== "authenticated"
  ) {
    throw new Error("The uploaded asset is not a valid authenticated examination image.");
  }

  if (!resource.format || !QUESTION_IMAGE_FORMATS.includes(resource.format as QuestionImageFormat)) {
    await deleteQuestionImageAsset(publicId).catch(() => undefined);
    throw new Error("The uploaded image format is not supported.");
  }

  if (typeof resource.bytes !== "number" || resource.bytes < 1 || resource.bytes > MAX_QUESTION_IMAGE_BYTES) {
    await deleteQuestionImageAsset(publicId).catch(() => undefined);
    throw new Error("Question images must be 5 MB or smaller.");
  }

  return {
    publicId: resource.public_id,
    format: resource.format as QuestionImageFormat,
    bytes: resource.bytes,
  };
}

export async function deleteQuestionImageAsset(publicId: string) {
  if (!publicId) return;
  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    type: "authenticated",
    invalidate: true,
  });
}
