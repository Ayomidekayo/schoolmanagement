export interface CloudinaryUploadSignature {
  timestamp: number;
  signature: string;
  folder: string;
  cloudName: string;
  apiKey: string;
}

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  resource_type: string;
  width?: number;
  height?: number;
}

export async function uploadImageToCloudinary(
  file: File,
  uploadData: CloudinaryUploadSignature,
): Promise<CloudinaryUploadResponse> {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("api_key", uploadData.apiKey);
  formData.append(
    "timestamp",
    String(uploadData.timestamp),
  );
  formData.append(
    "signature",
    uploadData.signature,
  );
  formData.append("folder", uploadData.folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${uploadData.cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error("Unable to upload image");
  }

  return response.json();
}