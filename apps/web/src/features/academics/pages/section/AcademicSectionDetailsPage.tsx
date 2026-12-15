import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Edit3,
  GraduationCap,
  Layers3,
  MailPlus,
  Users,
  UserRound,
} from "lucide-react";

import { motion } from "framer-motion";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useAcademicSectionById,
} from "../../hooks/academic-section.hooks";
import { useStudents } from "../../../students/hooks/student.hooks";


export function AcademicSectionDetailsPage() {
  const navigate = useNavigate();

  const { id } = useParams<{
    id: string;
  }>();

  const sectionId = id ?? "";
  const {
    data: section,
    isLoading,
    isError,
    refetch,
  } = useAcademicSectionById(sectionId);
  // A section roster must always be scoped by both its parent class and
  // its own section ID. Wait until the section record has loaded so we never
  // send sectionId without the required classId.
  const sectionClassId = section?.class?.id;
  const sectionStudentsQuery = useStudents(
    {
      classId: sectionClassId,
      sectionId: section?.id ?? sectionId,
      page: 1,
      limit: 10,
    },
    {
      enabled: Boolean(sectionId && sectionClassId && section?.id === sectionId),
    },
  );


  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return (
      <SectionDetailsLoadingState />
    );
  }


  // ============================================================
  // ERROR
  // ============================================================

  if (isError || !section) {
    return (
      <div className="flex min-h-[420px] items-center justify-center px-4">
        <div className="max-w-md text-center">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Layers3 className="h-6 w-6" />
          </div>

          <h2 className="mt-4 text-lg font-semibold">
            Unable to load section
          </h2>

          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            This section could not be found or
            there was a problem loading it.
          </p>

          <div className="mt-5 flex justify-center gap-2">

            <button
              type="button"
              onClick={() =>
                refetch()
              }
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Try again
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/classes/sections")
              }
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)]"
            >
              Back to sections
            </button>

          </div>
        </div>
      </div>
    );
  }


  const students =
    sectionStudentsQuery.data?.pagination.total ??
    section._count?.enrollments ?? 0;
  const sectionStudents = sectionStudentsQuery.data?.items ?? [];

  const attendanceSessions =
    section._count?.attendanceSessions ?? 0;

  const termResults =
    section._count?.termResults ?? 0;


  return (
    <div className="space-y-6 pb-10">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <motion.div
        initial={{
          opacity: 0,
          y: 8,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.25,
        }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >

        <div className="flex items-start gap-3">

          <button
            type="button"
            onClick={() =>
              navigate(`/classes/sections?levelId=${encodeURIComponent(section.class.level.id)}&classId=${encodeURIComponent(section.class.id)}`)
            }
            className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm transition-all hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/20"
            aria-label="Back to sections"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0">

            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-[var(--color-text-muted)]">
                Academics / Classes / Sections
              </p>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-3">

              <h1 className="text-2xl font-semibold tracking-tight">
                {section.name}
              </h1>

              <StatusBadge
                isActive={section.isActive}
              />

            </div>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {section.class.level.name}
              {" → "}
              {section.class.name}
              {" · "}
              {section.code}
            </p>

          </div>

        </div>


        <button
          type="button"
          onClick={() =>
            navigate(
              `/classes/sections/${section.id}/edit`,
            )
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 active:scale-[0.98]"
        >
          <Edit3 className="h-4 w-4" />
          Edit Section
        </button>

      </motion.div>


      {/* ======================================================
          OVERVIEW
      ====================================================== */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <StatCard
          label="Students"
          value={students}
          icon={Users}
        />

        <StatCard
          label="Capacity"
          value={
            section.capacity ?? "—"
          }
          icon={GraduationCap}
        />

        <StatCard
          label="Attendance Sessions"
          value={attendanceSessions}
          icon={CalendarCheck}
        />

        <StatCard
          label="Term Results"
          value={termResults}
          icon={BookOpen}
        />

      </div>


      {/* ======================================================
          SECTION INFORMATION
      ====================================================== */}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.08 }}
        className="grid gap-6 lg:grid-cols-3"
      >

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm lg:col-span-2">

          <div className="border-b border-[var(--color-border)] p-5">

            <h2 className="font-semibold text-[var(--color-text)]">
              Section Information
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Core information about this academic
              section.
            </p>

          </div>


          <div className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2">

            <InfoItem
              label="Section Name"
              value={section.name}
            />

            <InfoItem
              label="Section Code"
              value={section.code}
              mono
            />

            <InfoItem
              label="Display Sequence"
              value={
                section.sequence?.toString() ??
                "Not specified"
              }
            />

            <InfoItem
              label="Capacity"
              value={
                section.capacity?.toString() ??
                "No capacity set"
              }
            />

            <InfoItem
              label="Status"
              value={
                section.isActive
                  ? "Active"
                  : "Inactive"
              }
            />

            <InfoItem
              label="Students"
              value={students.toLocaleString()}
            />

          </div>

        </section>


        {/* ====================================================
            ACADEMIC LOCATION
        ==================================================== */}

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

          <div className="border-b border-[var(--color-border)] p-5">

            <div className="flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Layers3 className="h-4 w-4" />
              </div>

              <div>
                <h2 className="font-semibold text-[var(--color-text)]">
                  Academic Structure
                </h2>

                <p className="text-xs text-[var(--color-text-muted)]">
                  Section hierarchy
                </p>
              </div>

            </div>

          </div>


          <div className="space-y-3 p-5">

            <StructureItem
              label="Level"
              value={
                section.class.level.name
              }
              code={
                section.class.level.code
              }
            />

            <ArrowRight className="mx-auto h-4 w-4 rotate-90 text-[var(--color-text-muted)]" />

            <StructureItem
              label="Class"
              value={
                section.class.name
              }
              code={
                section.class.code
              }
            />

            <ArrowRight className="mx-auto h-4 w-4 rotate-90 text-[var(--color-text-muted)]" />

            <StructureItem
              label="Section"
              value={section.name}
              code={section.code}
              active
            />

          </div>

        </section>

      </motion.div>


      {/* ======================================================
          ENROLLED STUDENTS
      ====================================================== */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-semibold text-[var(--color-text)]">Students in {section.name}</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Students enrolled in {section.class.name} · {section.name}.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
              {sectionStudentsQuery.data?.pagination.total ?? students} students
            </span>
            <button type="button" onClick={() => navigate(`/classes/sections/${section.id}/students?classId=${encodeURIComponent(section.class.id)}`)} className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--color-border)] px-3.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)]">
              View all
            </button>
          </div>
        </div>
        {sectionStudentsQuery.isLoading ? (
          <div className="space-y-3 p-4" aria-label="Loading section students">
            {[0, 1, 2].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-[var(--color-primary-soft)]/70" />)}
          </div>
        ) : sectionStudentsQuery.isError ? (
          <div className="p-5 text-sm text-rose-600">Unable to load students for this section. Use the student directory or refresh to try again.</div>
        ) : sectionStudents.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" />
            <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">No students enrolled yet</h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Students will appear here when an active enrolment is assigned to this section.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {sectionStudents.map((student) => {
              const name = [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" ");
              return (
                <button key={student.id} type="button" onClick={() => navigate(`/students/${student.id}`)} className="flex w-full min-w-0 items-center gap-3 px-4 py-3.5 text-left transition hover:bg-[var(--color-primary-soft)]/30 sm:px-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                    {`${student.firstName?.[0] ?? ""}${student.lastName?.[0] ?? ""}`.toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[var(--color-text)]">{name}</span>
                    <span className="mt-0.5 block truncate text-xs text-[var(--color-text-muted)]">{student.admissionNumber}</span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-[var(--color-primary)]">View student</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ======================================================
          FUTURE WORKSPACES
      ====================================================== */}

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

        <div className="border-b border-[var(--color-border)] p-5">

          <h2 className="font-semibold text-[var(--color-text)]">
            Section Operations
          </h2>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Operational areas connected to this section.
          </p>

        </div>


        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-5 xl:grid-cols-3">

          <OperationCard
            icon={MailPlus}
            title="Student Invitations"
            description={`Review, prepare and print account invitations for students in ${section.class.name} · ${section.name}. You can also create new invitations from that workspace.`}
            onClick={() =>
              navigate(
                `/invitations?type=STUDENT&classId=${encodeURIComponent(section.class.id)}&sectionId=${encodeURIComponent(section.id)}&sectionLabel=${encodeURIComponent(`${section.class.name} · ${section.name}`)}`,
                { state: { returnTo: `/classes/sections/${section.id}` } },
              )
            }
          />

          <OperationCard
            icon={Users}
            title="Students"
            description="View and manage students currently enrolled in this section."
            onClick={() =>
              navigate(`/classes/sections/${section.id}/students?classId=${encodeURIComponent(section.class.id)}`)
            }
          />

          <OperationCard
            icon={ClipboardCheck}
            title="Attendance"
            description="Open attendance for this section and review its attendance history."
            onClick={() =>
              navigate(
                `/classes/${section.class.id}/attendance?sectionId=${encodeURIComponent(section.id)}`,
                { state: { returnTo: `/classes/sections/${section.id}` } },
              )
            }
          />

          <OperationCard
            icon={CalendarDays}
            title="Timetable"
            description="Open the timetable builder with this class and section preselected."
            onClick={() =>
              navigate(
                `/academic/timetable/builder?scope=SECTION&classId=${encodeURIComponent(section.class.id)}&sectionId=${encodeURIComponent(section.id)}`,
                { state: { returnTo: `/classes/sections/${section.id}` } },
              )
            }
          />

          <OperationCard
            icon={UserRound}
            title="Class & Subject Teachers"
            description="View the class teacher and subject teachers assigned to this class."
            onClick={() =>
              navigate(`/classes/${section.class.id}/teachers`, {
                state: { returnTo: `/classes/sections/${section.id}` },
              })
            }
          />

          <OperationCard
            icon={ClipboardList}
            title="Examinations"
            description={`View all examinations for ${section.class.name}, including class-wide and section-specific examinations.`}
            onClick={() =>
              navigate(
                `/academic/examinations?classId=${encodeURIComponent(section.class.id)}`,
                { state: { returnTo: `/classes/sections/${section.id}` } },
              )
            }
          />

          <OperationCard
            icon={BookOpen}
            title="Results"
            description="Section results workspace is not connected yet. The current Results route is still a placeholder."
            disabled
            status="Coming soon"
          />

        </div>

      </section>

    </div>
  );
}


// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  icon: typeof Users;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
          {label}
        </p>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)]">
        {typeof value === "number"
          ? value.toLocaleString()
          : value}
      </p>
    </motion.div>
  );
}


// ============================================================
// INFO ITEM
// ============================================================

function InfoItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
        {label}
      </p>

      <p
        className={`mt-1.5 text-sm font-medium ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}


// ============================================================
// STRUCTURE ITEM
// ============================================================

function StructureItem({
  label,
  value,
  code,
  active = false,
}: {
  label: string;
  value: string;
  code: string;
  active?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        active
          ? "border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)]/50"
          : "border-[var(--color-border)] bg-[var(--color-primary-soft)]/20"
      }`}
    >
      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
        {label}
      </p>

      <div className="mt-1 flex items-center justify-between gap-2">

        <p className="text-sm font-semibold">
          {value}
        </p>

        <span className="rounded-md bg-[var(--color-primary-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-primary)]">
          {code}
        </span>

      </div>
    </div>
  );
}


// ============================================================
// OPERATION CARD
// ============================================================

function OperationCard({
  icon: Icon,
  title,
  description,
  onClick,
  disabled = false,
  status,
}: {
  icon: typeof Users;
  title: string;
  description: string;
  onClick?: () => void;
  disabled?: boolean;
  status?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.15 }}
      className="group min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left shadow-sm transition-all hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)]/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:border-[var(--color-border)] disabled:hover:bg-[var(--color-surface)] disabled:hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] transition">
          <Icon className="h-4 w-4" />
        </div>

        {status ? (
          <span className="shrink-0 rounded-full bg-[var(--color-primary-soft)] px-2 py-1 text-[10px] font-semibold text-[var(--color-text-muted)]">
            {status}
          </span>
        ) : (
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]" />
        )}

      </div>

      <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </motion.button>
  );
}


// ============================================================
// STATUS
// ============================================================

function StatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={
        isActive
          ? "inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          : "inline-flex rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-muted)]"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}


// ============================================================
// LOADING
// ============================================================

function SectionDetailsLoadingState() {
  return (
    <div className="space-y-6 pb-10">

      <div className="flex items-start gap-3">
        <div className="h-9 w-9 animate-pulse rounded-xl bg-[var(--color-primary-soft)]" />

        <div className="space-y-2">
          <div className="h-4 w-48 animate-pulse rounded bg-[var(--color-primary-soft)]" />
          <div className="h-8 w-64 animate-pulse rounded bg-[var(--color-primary-soft)]" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-[var(--color-primary-soft)]" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl bg-[var(--color-primary-soft)]"
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl bg-[var(--color-primary-soft)] lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl bg-[var(--color-primary-soft)]" />
      </div>

    </div>
  );
}