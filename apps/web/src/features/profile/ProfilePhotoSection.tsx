import { useAuth } from "../auth/AuthContext";
import AvatarUpload from "../../components/ui/AvatarUpload";

import {
  useRemoveProfilePhoto,
  useUploadProfilePhoto,
} from "./profile.hooks";

export default function ProfilePhotoSection() {
  const { user, updateUser } = useAuth();

  const uploadProfilePhoto = useUploadProfilePhoto();
  const removeProfilePhoto = useRemoveProfilePhoto();

  if (!user) {
    return null;
  }

  // Capture the narrowed user value so TypeScript
  // keeps it as AuthUser inside the callback functions.
  const currentUser = user;

  const fullName =
    `${currentUser.firstName} ${currentUser.lastName}`.trim();

  const isProcessing =
    uploadProfilePhoto.isPending ||
    removeProfilePhoto.isPending;

  async function handleFileSelected(file: File) {
    try {
      const updatedUser =
        await uploadProfilePhoto.mutateAsync(file);

      updateUser({
        ...currentUser,
        profilePhotoUrl:
          updatedUser.profilePhotoUrl ?? null,
        profilePhotoKey:
          updatedUser.profilePhotoKey ?? null,
      });
    } catch (error) {
      console.error(
        "Profile photo upload failed:",
        error,
      );

      alert(
        error instanceof Error
          ? error.message
          : "Unable to update profile photo.",
      );
    }
  }

  async function handleRemove() {
    try {
      await removeProfilePhoto.mutateAsync();

      updateUser({
        ...currentUser,
        profilePhotoUrl: null,
        profilePhotoKey: null,
      });
    } catch (error) {
      console.error(
        "Profile photo removal failed:",
        error,
      );

      alert(
        error instanceof Error
          ? error.message
          : "Unable to remove profile photo.",
      );
    }
  }

  return (
    <AvatarUpload
      name={fullName}
      src={currentUser.profilePhotoUrl}
      onFileSelected={handleFileSelected}
      onRemove={
        currentUser.profilePhotoUrl
          ? handleRemove
          : undefined
      }
      disabled={isProcessing}
    />
  );
}