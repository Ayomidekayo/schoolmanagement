import {
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle2,
  UserPlus,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import StaffForm from "../components/StaffForm";
import { useCreateStaff } from "../hooks/staff.hooks";
import type { CreateStaffInput } from "../types/staff.types";

export default function CreateStaffPage() {
  const navigate = useNavigate();

  const createMutation = useCreateStaff();

  async function handleSubmit(data: CreateStaffInput) {
    const response = await createMutation.mutateAsync(data);

    navigate(`/staff/${response.data.id}`);
  }

  return (
    <div className="min-h-full w-full">
      <div className="mx-auto w-full max-w-[1200px] space-y-6 pb-10">
        {/* -------------------------------------------------------------- */}
        {/* TOP NAVIGATION */}
        {/* -------------------------------------------------------------- */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate("/staff")}
            className="group inline-flex items-center gap-2 rounded-lg py-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            Back to staff
          </button>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* PAGE HEADER */}
        {/* -------------------------------------------------------------- */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          {/* Decorative background */}
          <div className="absolute inset-y-0 right-0 w-1/3 bg-[var(--color-primary-soft)] opacity-60" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-sm">
                  <UserPlus className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                      Staff Management
                    </span>

                    <span className="text-xs text-[var(--color-text-muted)]">
                      / New Staff
                    </span>
                  </div>

                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                    Add Staff Member
                  </h1>

                  <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
                    Create a staff profile and add their employment,
                    contact, and personal information to your school.
                  </p>
                </div>
              </div>

              <div className="hidden shrink-0 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 sm:flex">
                <Users className="h-4 w-4 text-[var(--color-primary)]" />

                <div>
                  <p className="text-xs font-semibold text-[var(--color-text)]">
                    Staff Directory
                  </p>

                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    New record
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* PROGRESS / INFORMATION */}
        {/* -------------------------------------------------------------- */}
        <section className="grid gap-3 sm:grid-cols-3">
          <FormStep
            number="01"
            icon={<Users className="h-4 w-4" />}
            title="Personal"
            description="Identity details"
            active
          />

          <FormStep
            number="02"
            icon={<BriefcaseBusiness className="h-4 w-4" />}
            title="Employment"
            description="Role and status"
            active
          />

          <FormStep
            number="03"
            icon={<CheckCircle2 className="h-4 w-4" />}
            title="Review"
            description="Save staff record"
          />
        </section>

        {/* -------------------------------------------------------------- */}
        {/* FORM */}
        {/* -------------------------------------------------------------- */}
        <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
            <h2 className="text-sm font-bold text-[var(--color-text)]">
              Staff Information
            </h2>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Complete the information below. Fields marked with{" "}
              <span className="font-semibold text-red-500">*</span>{" "}
              are required.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            <StaffForm
              isSubmitting={createMutation.isPending}
              onSubmit={handleSubmit}
              onCancel={() => navigate("/staff")}
            />
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* FOOTNOTE */}
        {/* -------------------------------------------------------------- */}
        <p className="text-center text-xs text-[var(--color-text-muted)]">
          Staff records are securely scoped to your school.
        </p>
      </div>
    </div>
  );
}

function FormStep({
  number,
  icon,
  title,
  description,
  active = false,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-3 transition ${
        active
          ? "border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)]"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          active
            ? "bg-[var(--color-primary)] text-white"
            : "bg-[var(--color-background)] text-[var(--color-text-muted)]"
        }`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[var(--color-text-muted)]">
            {number}
          </span>

          <p className="text-xs font-bold text-[var(--color-text)]">
            {title}
          </p>
        </div>

        <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}