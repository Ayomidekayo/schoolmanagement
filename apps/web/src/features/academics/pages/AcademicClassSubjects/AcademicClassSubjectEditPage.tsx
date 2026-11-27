
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useAcademicClassSubject,
  useUpdateAcademicClassSubject,
} from "../../hooks/academic-class-subject.hooks";
import type {
  UpdateAcademicClassSubjectInput,
} from "../../types/academic-class-subject.types";

export default function AcademicClassSubjectEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const assignmentQuery = useAcademicClassSubject(id ?? "");
  const updateMutation = useUpdateAcademicClassSubject();

  const assignment = assignmentQuery.data?.data;

  const [teacherId, setTeacherId] = useState("");
  const [isCompulsory, setIsCompulsory] = useState(true);

  useEffect(() => {
    if (!assignment) return;

    setTeacherId(assignment.teacherId ?? "");
    setIsCompulsory(assignment.isCompulsory);
  }, [assignment]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!id) return;

    const payload: UpdateAcademicClassSubjectInput = {
      teacherId: teacherId || null,
      isCompulsory,
    };

    try {
      await updateMutation.mutateAsync({
        id,
        data: payload,
      });

      navigate(`/academic/class-subjects/${id}`);
    } catch {
      // The existing mutation hook displays the error toast.
    }
  }

  if (!id) {
    return <p>Invalid subject assignment ID.</p>;
  }

  if (assignmentQuery.isLoading) {
    return <p>Loading assignment details...</p>;
  }

  if (assignmentQuery.isError || !assignment) {
    return (
      <div className="space-y-3">
        <p>Unable to load this subject assignment.</p>
        <button
          type="button"
          onClick={() => assignmentQuery.refetch()}
          className="rounded-xl border px-4 py-2"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">
          Edit subject assignment
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Update the teacher or compulsory status for this assignment.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Academic class
          </label>
          <input
            value={`${assignment.class.level.name} — ${assignment.class.name}`}
            readOnly
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Subject
          </label>
          <input
            value={`${assignment.subject.name} (${assignment.subject.code})`}
            readOnly
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-3 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="teacherId"
            className="mb-1 block text-sm font-medium"
          >
            Teacher ID
          </label>
          <input
            id="teacherId"
            value={teacherId}
            onChange={(event) => setTeacherId(event.target.value)}
            placeholder="Enter teacher ID, or leave blank"
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm"
          />
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            We will replace this with the existing teacher selector
            when connecting the staff query.
          </p>
        </div>

        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={isCompulsory}
            onChange={(event) =>
              setIsCompulsory(event.target.checked)
            }
          />
          This is a compulsory subject
        </label>
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => navigate(`/academic/class-subjects/${id}`)}
          className="h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="h-10 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateMutation.isPending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
