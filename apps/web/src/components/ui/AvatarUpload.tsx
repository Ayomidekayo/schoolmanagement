import {
  Camera,
  Trash2,
} from "lucide-react";

import {
  useRef,
  type ChangeEvent,
} from "react";
import Avatar from "./Avatar";



interface AvatarUploadProps {
  name: string;
  src?: string | null;

  onFileSelected: (
    file: File,
  ) => void;

  onRemove?: () => void;

  disabled?: boolean;
}

const MAX_FILE_SIZE =
  5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function AvatarUpload({
  name,
  src,
  onFileSelected,
  onRemove,
  disabled = false,
}: AvatarUploadProps) {
  const inputRef =
    useRef<HTMLInputElement | null>(null);

  function handleChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    // Allow the same file to be selected again
    event.target.value = "";

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert(
        "Please select a JPG, PNG, or WebP image.",
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert(
        "Profile photo must not exceed 5MB.",
      );

      return;
    }

    onFileSelected(file);
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar
          name={name}
          src={src}
          size="xl"
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            inputRef.current?.click()
          }
          className="
            absolute bottom-0 right-0
            flex h-9 w-9 items-center
            justify-center rounded-full
            border-2 border-white
            bg-[var(--color-primary)]
            text-white shadow-md
            transition hover:scale-105
            disabled:cursor-not-allowed
            disabled:opacity-50
            dark:border-slate-950
          "
          aria-label="Change profile photo"
        >
          <Camera className="h-4 w-4" />
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleChange}
        />
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Profile photo
        </p>

        <p className="mt-1 text-xs text-slate-500">
          JPG, PNG or WebP · Maximum 5MB
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Use a clear passport-style photo.
        </p>

        {src && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="
              mt-2 inline-flex items-center
              gap-1.5 text-xs font-medium
              text-red-600 hover:text-red-700
              disabled:opacity-50
            "
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove photo
          </button>
        )}
      </div>
    </div>
  );
}