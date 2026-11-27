import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

interface DeleteStaffModalProps {
  open: boolean;
  staffName: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteStaffModal({
  open,
  staffName,
  isDeleting = false,
  onCancel,
  onConfirm,
}: DeleteStaffModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-staff-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[var(--color-border)] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>

            <div>
              <h2
                id="delete-staff-title"
                className="text-base font-bold text-[var(--color-text)]"
              >
                Delete staff member
              </h2>

              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                This action requires confirmation.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-background)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm leading-6 text-[var(--color-text-muted)]">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[var(--color-text)]">
              {staffName || "this staff member"}
            </span>
            ?
          </p>

          <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
            The staff member will be removed from the staff directory.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] bg-[var(--color-background)] p-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="inline-flex items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Delete staff
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}