import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  activateStudent,
  createStudent,
  deactivateStudent,
  getStudent,
  getStudentProfilePhotoSignature,
  getStudents,
  removeStudentProfilePhoto,
  updateStudent,
  updateStudentProfilePhoto,
  type CreateStudentInput,
  type StudentListQuery,
} from "../api/students.api";

import { uploadImageToCloudinary } from "../../media/api/cloudinary.api";

export const studentKeys = {
  all: ["students"] as const,

  lists: () => [...studentKeys.all, "list"] as const,

  list: (query: StudentListQuery) =>
    [...studentKeys.lists(), query] as const,

  details: () => [...studentKeys.all, "detail"] as const,

  detail: (studentId: string) =>
    [...studentKeys.details(), studentId] as const,
};

export function useStudents(query: StudentListQuery = {}) {
  return useQuery({
    queryKey: studentKeys.list(query),
    queryFn: () => getStudents(query),
  });
}

export function useStudent(studentId?: string) {
  return useQuery({
    queryKey: studentKeys.detail(studentId ?? ""),
    queryFn: async () => {
      if (!studentId) {
        throw new Error("Student ID is required");
      }

      return getStudent(studentId);
    },
    enabled: Boolean(studentId),
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateStudentInput) =>
      createStudent(input),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studentKeys.lists(),
      });

      toast.success("Student created successfully.");
    },

    onError: (error) => {
      console.error("Create student error:", error);

      toast.error("Failed to create student.", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      studentId,
      input,
    }: {
      studentId: string;
      input: Partial<CreateStudentInput>;
    }) => updateStudent(studentId, input),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: studentKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: studentKeys.detail(
          variables.studentId,
        ),
      });

      toast.success("Student updated successfully.");
    },

    onError: (error) => {
      console.error("Update student error:", error);

      toast.error("Failed to update student.", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    },
  });
}

export function useDeactivateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studentId: string) =>
      deactivateStudent(studentId),

    onSuccess: (_, studentId) => {
      queryClient.invalidateQueries({
        queryKey: studentKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: studentKeys.detail(studentId),
      });

      toast.success("Student deactivated successfully.");
    },

    onError: (error) => {
      console.error("Deactivate student error:", error);

      toast.error("Failed to deactivate student.", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    },
  });
}

export function useActivateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studentId: string) =>
      activateStudent(studentId),

    onSuccess: (_, studentId) => {
      queryClient.invalidateQueries({
        queryKey: studentKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: studentKeys.detail(studentId),
      });

      toast.success("Student activated successfully.");
    },

    onError: (error) => {
      console.error("Activate student error:", error);

      toast.error("Failed to activate student.", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    },
  });
}



export function useUpdateStudentProfilePhoto(
  studentId: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const signature =
        await getStudentProfilePhotoSignature(studentId);

      const uploaded = await uploadImageToCloudinary(
        file,
        signature,
      );

      return updateStudentProfilePhoto(studentId, {
        profilePhotoUrl: uploaded.secure_url,
        profilePhotoKey: uploaded.public_id,
      });
    },

    onSuccess: (student) => {
      queryClient.setQueryData(
        studentKeys.detail(studentId),
        student,
      );

      queryClient.invalidateQueries({
        queryKey: studentKeys.all,
      });

      toast.success("Profile photo updated successfully.");
    },

    onError: (error) => {
      console.error(
        "Update student profile photo error:",
        error,
      );

      toast.error("Failed to update profile photo.", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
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

    onSuccess: (student) => {
      queryClient.setQueryData(
        studentKeys.detail(studentId),
        student,
      );

      queryClient.invalidateQueries({
        queryKey: studentKeys.all,
      });

      toast.success("Profile photo removed successfully.");
    },

    onError: (error) => {
      console.error(
        "Remove student profile photo error:",
        error,
      );

      toast.error("Failed to remove profile photo.", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    },
  });
}