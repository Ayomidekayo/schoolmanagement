import {
  Camera,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef } from "react";

import Avatar from "../../../components/ui/Avatar";
import {
  useRemoveStudentProfilePhoto,
  useUpdateStudentProfilePhoto,
} from "../hooks/student.hooks";

interface Props {
  studentId: string;
  name: string;
  photoUrl?: string | null;
}

export default function StudentPhotoCard({
  studentId,
  name,
  photoUrl,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadMutation =
    useUpdateStudentProfilePhoto(studentId);

  const removeMutation =
    useRemoveStudentProfilePhoto(studentId);

  const isLoading =
    uploadMutation.isPending ||
    removeMutation.isPending;

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    uploadMutation.mutate(file);

    event.target.value = "";
  }

  function handleRemove() {
    removeMutation.mutate();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <Avatar
            name={name}
            src={photoUrl}
            size="xl"
            className="ring-4 ring-slate-100 dark:ring-slate-800"
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isLoading}
            className="absolute bottom-0 right-0 grid h-9 w-9 place-items-center rounded-full border-4 border-white bg-[var(--color-primary)] text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-950"
            aria-label="Change student photo"
          >
            {isLoading ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Camera size={16} />
            )}
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-950 dark:text-white">
          {name}
        </h3>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Student profile photo
        </p>

        <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isLoading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Upload size={16} />
            )}

            {photoUrl ? "Change photo" : "Upload photo"}
          </button>

          {photoUrl && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={isLoading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <Trash2 size={16} />
              Remove
            </button>
          )}
        </div>

        <p className="mt-4 text-[11px] leading-5 text-slate-400">
          JPG, PNG or WebP. Maximum size 5MB.
        </p>
      </div>
    </div>
  );
}