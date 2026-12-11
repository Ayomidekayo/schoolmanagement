
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  History,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import AcademicContextSelector from "../../academic-context/components/AcademicContextSelector";



const overviewMetrics = [
  {
    label: "Students with results",
    description: "Students with recorded results",
    icon: GraduationCap,
  },
  {
    label: "Results entered",
    description: "Subject results recorded",
    icon: ClipboardCheck,
  },
  {
    label: "Awaiting approval",
    description: "Results pending review",
    icon: ShieldCheck,
  },
  {
    label: "Published results",
    description: "Results available to students",
    icon: CheckCircle2,
  },
];

const workflows = [
  {
    number: "01",
    title: "Grading Configuration",
    description:
      "Define assessment weights, examination contributions, grade boundaries and pass requirements.",
    icon: Settings2,
  },
  {
    number: "02",
    title: "Result Entry",
    description:
      "Record, review and manage students' assessment and examination scores.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "Calculations & Rankings",
    description:
      "Calculate final scores, averages, subject grades and overall class positions.",
    icon: Calculator,
  },
  {
    number: "04",
    title: "Review & Approval",
    description:
      "Review submitted results, resolve issues and approve results for publication.",
    icon: ShieldCheck,
  },
  {
    number: "05",
    title: "Publication & Report Cards",
    description:
      "Publish approved results and generate student report cards and exports.",
    icon: FileText,
  },
  {
    number: "06",
    title: "Amendments & History",
    description:
      "Process authorised corrections and maintain a traceable result amendment history.",
    icon: History,
  },
];

function MetricCard({
  label,
  description,
  icon: Icon,
}: {
  label: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon size={20} strokeWidth={1.9} />
        </div>

        <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-[10px] font-semibold text-[var(--color-text-subtle)]">
          Live data
        </span>
      </div>

      <p className="mt-5 text-3xl font-bold tracking-tight text-[var(--color-text)]">
        —
      </p>

      <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
        {label}
      </p>

      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  );
}

export default function ResultsDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-8">

      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
            Academic Management
            <span className="text-[var(--color-text-subtle)]">/</span>
            Results
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Results Management
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            Manage grading, student scores, result calculations,
            approvals, publication and academic report cards
            from one workspace.
          </p>
        </div>

        <Link
          to="/academics/sessions"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface-muted)]"
        >
          <CalendarDays size={17} />
          Academic sessions
          <ArrowRight size={15} />
        </Link>
      </section>

      {/* SHARED ACADEMIC CONTEXT SELECTOR */}
      <AcademicContextSelector />

      {/* OVERVIEW METRICS */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text)]">
              Results overview
            </h2>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Key indicators for the selected academic period.
            </p>
          </div>

          <span className="text-[10px] font-medium text-[var(--color-text-subtle)]">
            Data connection pending
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {overviewMetrics.map((metric) => (
            <MetricCard
              key={metric.label}
              {...metric}
            />
          ))}
        </div>
      </section>

      {/* RESULTS WORKFLOW */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            Results workflow
          </h2>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            The six core stages of the school's result management process.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workflows.map((workflow) => {
            const Icon = workflow.icon;

            return (
              <article
                key={workflow.number}
                className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40 hover:shadow-lg hover:shadow-slate-900/[0.03]"
              >
                <div className="flex items-start justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] transition group-hover:bg-[var(--color-primary-soft)] group-hover:text-[var(--color-primary)]">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>

                  <span className="text-xs font-bold tracking-widest text-[var(--color-text-subtle)]">
                    {workflow.number}
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-bold text-[var(--color-text)]">
                  {workflow.title}
                </h3>

                <p className="mt-2 min-h-[60px] text-xs leading-5 text-[var(--color-text-muted)]">
                  {workflow.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* RESULT GOVERNANCE */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <BookOpen size={19} />
            </div>

            <h2 className="text-sm font-bold text-[var(--color-text)]">
              Historical academic records
            </h2>
          </div>

          <p className="mt-4 text-xs leading-6 text-[var(--color-text-muted)]">
            Previous sessions and terms must remain accessible
            without confusing historical student placements with
            current class assignments. Every result belongs to
            the academic period in which it was recorded.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <ShieldCheck size={19} />
            </div>

            <h2 className="text-sm font-bold text-[var(--color-text)]">
              Result integrity and accountability
            </h2>
          </div>

          <p className="mt-4 text-xs leading-6 text-[var(--color-text-muted)]">
            Published results should not be silently overwritten.
            Corrections must pass through an authorised amendment
            process with approval records and a history of changes.
          </p>
        </div>
      </section>

      {/* EMPTY ACTIVITY STATE */}
      <section className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-10 text-center sm:py-12">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
          <BarChart3 size={22} />
        </div>

        <h2 className="mt-4 text-sm font-bold text-[var(--color-text)]">
          Result activity will appear here
        </h2>

        <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[var(--color-text-muted)]">
          Recent result submissions, approvals, publications
          and amendments will be displayed here once the
          dashboard is connected to the results services.
        </p>
      </section>

    </div>
  );
}
