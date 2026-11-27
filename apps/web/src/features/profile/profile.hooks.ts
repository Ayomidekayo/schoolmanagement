import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getProfilePhotoUploadSignature,
  saveProfilePhoto,
  removeProfilePhoto,
} from "./profile.api";

import {
  uploadProfilePhoto,
} from "./cloudinary.api";

export function useUploadProfilePhoto() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: async (
      file: File,
    ) => {
      /*
       * 1. Get signed upload credentials.
       */
      const uploadData =
        await getProfilePhotoUploadSignature();

      /*
       * 2. Upload directly to Cloudinary.
       */
      const uploaded =
        await uploadProfilePhoto(
          file,
          uploadData,
        );

      /*
       * 3. Tell SchoolOS which Cloudinary
       * asset belongs to this user.
       */
      return saveProfilePhoto({
        profilePhotoUrl:
          uploaded.secure_url,

        profilePhotoKey:
          uploaded.public_id,
      });
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
    },
  });
}

export function useRemoveProfilePhoto() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn:
      removeProfilePhoto,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
    },
  });
}