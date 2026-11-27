import type {
  CloudinaryUploadSignature,
} from "./profile.api";

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  resource_type: string;
  format: string;
  width: number;
  height: number;
}

export async function uploadProfilePhoto(
  file: File,
  uploadData: CloudinaryUploadSignature,
): Promise<CloudinaryUploadResult> {
  const formData = new FormData();

  formData.append("file", file);
  formData.append(
    "api_key",
    uploadData.apiKey,
  );
  formData.append(
    "timestamp",
    String(uploadData.timestamp),
  );
  formData.append(
    "signature",
    uploadData.signature,
  );
  formData.append(
    "folder",
    uploadData.folder,
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${uploadData.cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error(
      "Profile photo upload failed",
    );
  }

  return response.json();
}