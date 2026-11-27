import { api } from "./api";


interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface CloudinaryUploadSignature {
  timestamp: number;
  signature: string;
  folder: string;
  cloudName: string;
  apiKey: string;
}

export async function getProfilePhotoUploadSignature() {
  const response = await api<
    ApiResponse<CloudinaryUploadSignature>
  >("/users/me/profile-photo/signature", {
    method: "POST",
  });

  return response.data;
}