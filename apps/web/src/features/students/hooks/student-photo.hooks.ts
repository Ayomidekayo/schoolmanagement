import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getStudentProfilePhotoSignature,
  removeStudentProfilePhoto,
  updateStudentProfilePhoto,
} from "../api/students.api";

import { uploadImageToCloudinary } from "../../media/api/cloudinary.api";

export function useUpdateStudentProfilePhoto(
  studentId: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const signature =
        await getStudentProfilePhotoSignature(studentId);

      const upload =
        await uploadImageToCloudinary(file, signature);

      return updateStudentProfilePhoto(studentId, {
        profilePhotoUrl: upload.secure_url,
        profilePhotoKey: upload.public_id,
      });
    },

    onSuccess: (updatedStudent) => {
      queryClient.setQueryData(
        ["student", studentId],
        updatedStudent,
      );

      queryClient.invalidateQueries({
        queryKey: ["students"],
      });
    },
  });
}

export function useRemoveStudentProfilePhoto(
  studentId: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      removeStudentProfilePhoto(studentId),

    onSuccess: (updatedStudent) => {
      queryClient.setQueryData(
        ["student", studentId],
        updatedStudent,
      );

      queryClient.invalidateQueries({
        queryKey: ["students"],
      });
    },
  });
}