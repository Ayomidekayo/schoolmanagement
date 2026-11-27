import { api } from "../../lib/api";
import type { AuthUser } from "../auth/auth.types";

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
  const response =
    await api<ApiResponse<CloudinaryUploadSignature>>(
      "/users/me/profile-photo/signature",
      {
        method: "POST",
      },
    );

  return response.data;
}

export async function saveProfilePhoto(input: {
  profilePhotoUrl: string;
  profilePhotoKey: string;
}) {
  const response =
    await api<ApiResponse<AuthUser>>(
      "/users/me/profile-photo",
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );

  return response.data;
}

export async function removeProfilePhoto() {
  const response =
    await api<ApiResponse<null>>(
      "/users/me/profile-photo",
      {
        method: "DELETE",
      },
    );

  return response.data;
}