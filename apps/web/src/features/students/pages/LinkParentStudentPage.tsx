import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useStudent } from "../../students/hooks/student.hooks";
import {
  useCreateAndLinkParentToStudent,
  useLinkExistingParentToStudent,
  useSearchParentsForStudent,
  useStudentParents,
} from "../hooks/useStudentParents";
import type {
  ParentRelationship,
  ParentRelationshipSettings,
  ParentSearchResult,
} from "../api/studentParents.api";

type LinkMode = "existing" | "new";

const relationshipOptions: Array<{
  value: ParentRelationship;
  label: string;
}> = [
  { value: "FATHER", label: "Father" },
  { value: "MOTHER", label: "Mother" },
  { value: "GUARDIAN", label: "Guardian" },
  { value: "GRANDFATHER", label: "Grandfather" },
  { value: "GRANDMOTHER", label: "Grandmother" },
  { value: "UNCLE", label: "Uncle" },
  { value: "AUNT", label: "Aunt" },
  { value: "SIBLING", label: "Sibling" },
  { value: "OTHER", label: "Other" },
];

type RelationshipFormState = Omit<ParentRelationshipSettings, "relationship"> & {
  relationship: ParentRelationship | "";
};

const defaultRelationship: RelationshipFormState = {
  relationship: "",
  isPrimary: false,
  isEmergency: false,
  canPickup: true,
  receivesAlerts: true,
};

const emptyParent = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  address: "",
  occupation: "",
};

export default function LinkParentStudentPage() {
  const { id: studentId = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: student,
    isLoading: studentLoading,
    isError: studentError,
  } = useStudent(studentId);

  const {
    data: linkedParents = [],
    isLoading: linksLoading,
    isError: linksError,
    refetch: refetchLinks,
  } = useStudentParents(studentId);

  const [mode, setMode] = useState<LinkMode>("existing");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedParent, setSelectedParent] =
    useState<ParentSearchResult | null>(null);
  // The empty string is a form-only "not selected" state. The API type
  // remains strict and only accepts a real ParentRelationship value.
  const [relationship, setRelationship] =
    useState<RelationshipFormState>(defaultRelationship);
  const [parentForm, setParentForm] = useState(emptyParent);
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [search]);

  const {
    data: searchResults = [],
    isLoading: searchLoading,
    isFetching: searchFetching,
    isError: searchError,
  } = useSearchParentsForStudent(studentId, debouncedSearch);

  const linkMutation = useLinkExistingParentToStudent();
  const createMutation = useCreateAndLinkParentToStudent();

  const busy = linkMutation.isPending || createMutation.isPending;
  const existingParentIds = useMemo(
    () => new Set(linkedParents.map((item) => item.parentId)),
    [linkedParents],
  );

  const filteredResults = searchResults.filter(
    (parent) => !existingParentIds.has(parent.id),
  );

  const studentName = student
    ? [student.firstName, student.middleName, student.lastName]
        .filter(Boolean)
        .join(" ")
    : "Student";

  function updateRelationship<K extends keyof RelationshipFormState>(
    key: K,
    value: RelationshipFormState[K],
  ) {
    setRelationship((current) => ({ ...current, [key]: value }));
    setFieldError("");
  }

  function updateParentField(
    key: keyof typeof emptyParent,
    value: string,
  ) {
    setParentForm((current) => ({ ...current, [key]: value }));
    setFieldError("");
  }

  function handleModeChange(nextMode: LinkMode) {
    setMode(nextMode);
    setSelectedParent(null);
    setFieldError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError("");

    if (!studentId) return;

    const selectedRelationship = relationship.relationship;
    if (!selectedRelationship) {
      setFieldError("Choose how this parent or guardian is related to the student.");
      return;
    }

    // Convert the form state (which permits an empty selection) into the
    // strict payload expected by the API after validation has succeeded.
    const relationshipSettings: ParentRelationshipSettings = {
      relationship: selectedRelationship,
      isPrimary: relationship.isPrimary,
      isEmergency: relationship.isEmergency,
      canPickup: relationship.canPickup,
      receivesAlerts: relationship.receivesAlerts,
    };

    try {
    if (mode === "existing") {
      if (!selectedParent) {
        setFieldError("Select a parent or guardian before continuing.");
        return;
      }

      await linkMutation.mutateAsync({
        studentId,
        input: {
          parentId: selectedParent.id,
          ...relationshipSettings,
        },
      });

      setSelectedParent(null);
      setSearch("");
      setDebouncedSearch("");
      setRelationship(defaultRelationship);
      return;
    }

    const firstName = parentForm.firstName.trim();
    const lastName = parentForm.lastName.trim();
    const phone = parentForm.phone.trim();

    if (!firstName || !lastName || !phone) {
      setFieldError("First name, last name and phone number are required.");
      return;
    }

    await createMutation.mutateAsync({
      studentId,
      input: {
        parent: {
          firstName,
          lastName,
          phone,
          ...(parentForm.email.trim()
            ? { email: parentForm.email.trim() }
            : {}),
          ...(parentForm.address.trim()
            ? { address: parentForm.address.trim() }
            : {}),
          ...(parentForm.occupation.trim()
            ? { occupation: parentForm.occupation.trim() }
            : {}),
        },
        relationship: relationshipSettings,
      },
    });

    setParentForm(emptyParent);
    setRelationship(defaultRelationship);
    setMode("existing");
    } catch {
      // Mutation hooks display the actionable error toast.
    }
  }

  if (studentLoading || linksLoading) {
    return <PageSkeleton />;
  }

  if (studentError || !student) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-xl items-center justify-center px-4">
        <div className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center shadow-[var(--shadow-card)]">
          <UsersRound className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" />
          <h1 className="mt-3 text-lg font-semibold text-[var(--color-text)]">
            Student record unavailable
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            We could not load this student's profile.
          </p>
          <Link
            to="/students"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary-foreground)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to students
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--color-background)] pb-[calc(6.25rem+env(safe-area-inset-bottom))] sm:pb-10">
      <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-6 sm:py-7 lg:px-8">
        <header className="mb-5 flex items-start gap-3 sm:mb-7">
          <button
            type="button"
            onClick={() => navigate(`/students/${studentId}`)}
            aria-label="Back to student profile"
            className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-[var(--shadow-card)] transition hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/15"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                Student setup · Family
              </span>
              <span className="rounded-full bg-[var(--color-success-soft)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-success)]">
                Optional step
              </span>
            </div>
            <h1 className="break-words text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">
              Parents & guardians
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-[var(--color-text-muted)]">
              Connect the people responsible for {student.firstName}. You can
              skip this step and complete it later from the student's profile.
            </p>
          </div>
        </header>

        <section className="mb-5 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-3 p-4 sm:p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
              {getInitials(studentName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-[var(--color-text)]">
                {studentName}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Admission No.{" "}
                <span className="font-semibold text-[var(--color-text)]">
                  {student.admissionNumber}
                </span>
              </p>
            </div>
            <div className="hidden shrink-0 rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)] sm:block">
              {linkedParents.length} linked
            </div>
          </div>
        </section>

        {linksError && (
          <div
            role="alert"
            className="mb-5 flex flex-col gap-3 rounded-xl border border-[var(--color-danger)]/25 bg-[var(--color-danger-soft)] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-[var(--color-danger)]">
              We could not load the student's existing parent links.
            </p>
            <button
              type="button"
              onClick={() => void refetchLinks()}
              className="min-h-10 rounded-lg border border-[var(--color-danger)]/30 px-3 text-sm font-semibold text-[var(--color-danger)]"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-6">
          <main className="min-w-0 space-y-5">
            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
              <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <UsersRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-[var(--color-text)]">
                      Add a parent or guardian
                    </h2>
                    <p className="mt-1 text-sm leading-5 text-[var(--color-text-muted)]">
                      Find an existing family record or create a new one.
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[var(--color-surface-muted)] p-1">
                  <ModeButton
                    active={mode === "existing"}
                    onClick={() => handleModeChange("existing")}
                    icon={<Search className="h-4 w-4" />}
                    label="Find existing"
                  />
                  <ModeButton
                    active={mode === "new"}
                    onClick={() => handleModeChange("new")}
                    icon={<UserPlus className="h-4 w-4" />}
                    label="Create new"
                  />
                </div>
              </div>

              <form id="student-parent-link-form" onSubmit={handleSubmit}>
                <div className="space-y-5 p-4 sm:p-5">
                  {mode === "existing" ? (
                    <div className="space-y-3">
                      <label
                        htmlFor="parent-search"
                        className="block text-sm font-semibold text-[var(--color-text)]"
                      >
                        Search parents and guardians
                      </label>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                        <input
                          id="parent-search"
                          type="search"
                          autoComplete="off"
                          value={search}
                          onChange={(event) => {
                            setSearch(event.target.value);
                            setSelectedParent(null);
                          }}
                          placeholder="Name, phone number or email"
                          className="h-12 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-10 text-base text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10"
                        />
                        {search && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setDebouncedSearch("");
                              setSelectedParent(null);
                            }}
                            aria-label="Clear search"
                            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs leading-5 text-[var(--color-text-muted)]">
                        Enter at least 2 characters. Results are searched
                        securely within this school.
                      </p>

                      {selectedParent && (
                        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] p-3">
                          <ParentAvatar parent={selectedParent} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                              {selectedParent.firstName} {selectedParent.lastName}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                              {selectedParent.phone}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedParent(null)}
                            aria-label="Remove selected parent"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface)]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}

                      {debouncedSearch.length >= 2 && !selectedParent && (
                        <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                          {searchLoading || searchFetching ? (
                            <div className="flex items-center gap-2 p-4 text-sm text-[var(--color-text-muted)]">
                              <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
                              Searching parent records…
                            </div>
                          ) : searchError ? (
                            <div className="p-4 text-sm text-[var(--color-danger)]">
                              We could not search parent records. Please try again.
                            </div>
                          ) : filteredResults.length === 0 ? (
                            <div className="p-4">
                              <p className="text-sm font-medium text-[var(--color-text)]">
                                No matching parent found
                              </p>
                              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                                Check the details or create a new parent record.
                              </p>
                              <button
                                type="button"
                                onClick={() => handleModeChange("new")}
                                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
                              >
                                <Plus className="h-4 w-4" />
                                Create parent
                              </button>
                            </div>
                          ) : (
                            <div className="divide-y divide-[var(--color-border)]">
                              {filteredResults.map((parent) => (
                                <button
                                  type="button"
                                  key={parent.id}
                                  onClick={() => setSelectedParent(parent)}
                                  className="flex min-h-16 w-full items-center gap-3 p-3 text-left transition hover:bg-[var(--color-surface-muted)] focus:bg-[var(--color-surface-muted)] focus:outline-none"
                                >
                                  <ParentAvatar parent={parent} />
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-[var(--color-text)]">
                                      {parent.firstName} {parent.lastName}
                                    </span>
                                    <span className="mt-1 block truncate text-xs text-[var(--color-text-muted)]">
                                      {parent.phone}
                                      {parent.email ? ` · ${parent.email}` : ""}
                                    </span>
                                  </span>
                                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-text-subtle)]" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <TextField
                        label="First name"
                        value={parentForm.firstName}
                        onChange={(value) => updateParentField("firstName", value)}
                        required
                        autoComplete="given-name"
                      />
                      <TextField
                        label="Last name"
                        value={parentForm.lastName}
                        onChange={(value) => updateParentField("lastName", value)}
                        required
                        autoComplete="family-name"
                      />
                      <TextField
                        label="Phone number"
                        value={parentForm.phone}
                        onChange={(value) => updateParentField("phone", value)}
                        required
                        type="tel"
                        autoComplete="tel"
                      />
                      <TextField
                        label="Email address"
                        value={parentForm.email}
                        onChange={(value) => updateParentField("email", value)}
                        type="email"
                        autoComplete="email"
                      />
                      <TextField
                        label="Occupation"
                        value={parentForm.occupation}
                        onChange={(value) => updateParentField("occupation", value)}
                      />
                      <TextField
                        label="Address"
                        value={parentForm.address}
                        onChange={(value) => updateParentField("address", value)}
                        autoComplete="street-address"
                      />
                    </div>
                  )}

                  <div className="border-t border-[var(--color-border)] pt-5">
                    <h3 className="text-sm font-semibold text-[var(--color-text)]">
                      Relationship to student
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label
                          htmlFor="parent-relationship"
                          className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                        >
                          Relationship <span className="text-[var(--color-danger)]">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id="parent-relationship"
                            value={relationship.relationship}
                            required
                            aria-invalid={Boolean(fieldError && !relationship.relationship)}
                            onChange={(event) =>
                              updateRelationship(
                                "relationship",
                                event.target.value as ParentRelationship | "",
                              )
                            }
                            className="h-12 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 pr-10 text-base text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10"
                          >
                            <option value="">Choose relationship</option>
                            {relationshipOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <ChevronRight className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-[var(--color-text-subtle)]" />
                        </div>
                      </div>
                      <div className="rounded-xl bg-[var(--color-surface-muted)] p-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text)]">
                          <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
                          Relationship permissions
                        </div>
                        <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                          These choices apply to this student-parent relationship,
                          not the parent's general profile.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <PermissionToggle
                        title="Primary parent"
                        description="Main contact for this student."
                        checked={relationship.isPrimary}
                        onChange={(checked) => updateRelationship("isPrimary", checked)}
                      />
                      <PermissionToggle
                        title="Emergency contact"
                        description="May be contacted in an emergency."
                        checked={relationship.isEmergency}
                        onChange={(checked) => updateRelationship("isEmergency", checked)}
                      />
                      <PermissionToggle
                        title="Can pick up student"
                        description="Approved to collect the student."
                        checked={relationship.canPickup}
                        onChange={(checked) => updateRelationship("canPickup", checked)}
                      />
                      <PermissionToggle
                        title="Receives school alerts"
                        description="Receives relevant school notifications."
                        checked={relationship.receivesAlerts}
                        onChange={(checked) =>
                          updateRelationship("receivesAlerts", checked)
                        }
                      />
                    </div>
                  </div>

                  {fieldError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[var(--color-danger)]/25 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]"
                    >
                      {fieldError}
                    </div>
                  )}
                </div>

                <div className="hidden items-center justify-end gap-3 border-t border-[var(--color-border)] p-4 sm:flex sm:p-5">
                  <button
                    type="button"
                    onClick={() => navigate(`/students/${studentId}`)}
                    className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
                  >
                    Skip for now
                  </button>
                  <button
                    type="submit"
                    disabled={busy || (mode === "existing" && !selectedParent)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    {busy
                      ? "Saving…"
                      : mode === "existing"
                        ? "Link parent"
                        : "Create & link parent"}
                  </button>
                </div>
              </form>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
                <div className="min-w-0">
                  <h2 className="font-semibold text-[var(--color-text)]">
                    Linked parents & guardians
                  </h2>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Contacts currently connected to this student.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  {linkedParents.length}
                </span>
              </div>

              {linkedParents.length === 0 ? (
                <div className="p-6 text-center sm:p-8">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
                    <UsersRound className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                    No parent linked yet
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[var(--color-text-muted)]">
                    You can add a parent now or return to this section later.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]">
                  {linkedParents.map((item) => (
                    <div
                      key={item.id}
                      className="flex min-w-0 items-start gap-3 p-4 sm:p-5"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
                        {getInitials(`${item.parent.firstName} ${item.parent.lastName}`)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-[var(--color-text)]">
                          {item.parent.firstName} {item.parent.lastName}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                          {relationshipLabel(item.relationship)}
                          {item.isPrimary ? " · Primary" : ""}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" />
                            {item.parent.phone}
                          </span>
                          {item.parent.email && (
                            <span className="inline-flex min-w-0 items-center gap-1">
                              <Mail className="h-3.5 w-3.5 shrink-0" />
                              <span className="break-all">{item.parent.email}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate(`/students/${studentId}`)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
              >
                Finish and view student
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </main>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-[var(--color-text)]">
                Family records
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
                A parent can be connected to more than one child. Each child
                has their own relationship settings and permissions.
              </p>
            </section>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                <Bell className="h-4 w-4 text-[var(--color-primary)]" />
                You can finish later
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
                Parent linking is optional. Use Skip for now to complete student
                setup and add family contacts from the student profile whenever
                the information becomes available.
              </p>
            </section>
          </aside>
        </div>
      </div>

      {/* Mobile action tray with safe-area spacing and full-width touch targets. */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 pt-3 shadow-[0_-8px_24px_rgb(15_23_42/0.08)] backdrop-blur-xl sm:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex w-full max-w-5xl gap-2">
          <button
            type="button"
            onClick={() => navigate(`/students/${studentId}`)}
            className="min-h-12 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-semibold text-[var(--color-text)]"
          >
            Skip
          </button>
          <button
            type="submit"
            form="student-parent-link-form"
            disabled={busy || (mode === "existing" && !selectedParent)}
            className="inline-flex min-h-12 flex-[1.5] items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-3 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {busy ? "Saving…" : mode === "existing" ? "Link parent" : "Create & link"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition",
        active
          ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-sm"
          : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
      ].join(" ")}
    >
      {icon}
      {label}
    </button>
  );
}

function TextField({
  label,
  value,
  onChange,
  required = false,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  autoComplete?: string;
}) {
  const id = `parent-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text)]">
        {label}
        {required && <span className="ml-1 text-[var(--color-danger)]">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        autoComplete={autoComplete}
        className="h-12 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10"
      />
    </div>
  );
}

function PermissionToggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-w-0 cursor-pointer items-start justify-between gap-3 rounded-xl border border-[var(--color-border)] p-3 transition hover:border-[var(--color-primary)]/40">
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[var(--color-text)]">
          {title}
        </span>
        <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
          {description}
        </span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
      />
    </label>
  );
}

function ParentAvatar({ parent }: { parent: ParentSearchResult }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
      {getInitials(`${parent.firstName} ${parent.lastName}`)}
    </span>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-5 px-3 py-6 sm:px-6">
      <div className="h-8 w-56 rounded-lg bg-[var(--color-surface-muted)]" />
      <div className="h-20 rounded-2xl bg-[var(--color-surface-muted)]" />
      <div className="h-80 rounded-2xl bg-[var(--color-surface-muted)]" />
      <div className="h-40 rounded-2xl bg-[var(--color-surface-muted)]" />
    </div>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function relationshipLabel(value: ParentRelationship) {
  return relationshipOptions.find((item) => item.value === value)?.label ?? value;
}
