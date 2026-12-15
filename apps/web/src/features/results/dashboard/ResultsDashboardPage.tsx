import {
  ArrowRight,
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
import { useAcademicContext } from "../../academic-context/AcademicContextProvider";

type WorkflowCard = {
  number: string;
  title: string;
  description: string;
  action: string;
  icon: React.ElementType;
  to: string;
};

const workflows: WorkflowCard[] = [
  {
    number: "01",
    title: "Grading Configuration",
    description:
      "Set CA and examination components, maximum marks, weights, grade boundaries and the score-entry mode.",
    action: "Manage configurations",
    icon: Settings2,
    to: "/results/grading-configurations",
  },
  {
    number: "02",
    title: "Result Entry",
    description:
      "Enter manual marks, synchronize automatic assessment and examination scores, and review each student's component breakdown.",
    action: "Open result entry",
    icon: ClipboardCheck,
    to: "/results/entry",
  },
  {
    number: "03",
    title: "Calculations & Rankings",
    description:
      "Calculate subject totals, term averages, grades and class or programme-cohort positions after score entry is complete.",
    action: "Calculate results",
    icon: Calculator,
    to: "/results/calculations",
  },
  {
    number: "04",
    title: "Review & Approval",
    description:
      "Track result batches, independently review submissions, approve or reject them, and publish approved batches.",
    action: "Review submissions",
    icon: ShieldCheck,
    to: "/results/publication",
  },
  {
    number: "05",
    title: "Report Cards",
    description:
      "Inspect published student report cards, subject breakdowns, overall grades, positions and attendance summaries.",
    action: "View report cards",
    icon: FileText,
    to: "/results/report-cards",
  },
  {
    number: "06",
    title: "Amendments & History",
    description:
      "Review authorised corrections to published manual component scores and preserve a traceable amendment history.",
    action: "Manage amendments",
    icon: History,
    to: "/results/amendments",
  },
];

function ContextSummary() {
  const { selectedSession, selectedTerm } = useAcademicContext();

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
        <CalendarDays size={14} />
        {selectedSession?.name ?? "No academic session selected"}
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
        <BookOpen size={14} />
        {selectedTerm?.name ?? "No term selected"}
      </span>
    </div>
  );
}

export default function ResultsDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-7 px-3 pb-10 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
            Academic Management <span className="text-[var(--color-text-subtle)]">/</span> Results
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Results Management
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            A single workspace for score entry, calculations, independent review, publication,
            report cards and controlled corrections.
          </p>
        </div>
        <Link
          to="/academics/sessions"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface-muted)]"
        >
          <CalendarDays size={17} /> Academic sessions <ArrowRight size={15} />
        </Link>
      </header>

      <section className="space-y-3" aria-labelledby="academic-context-heading">
        <div>
          <h2 id="academic-context-heading" className="text-sm font-bold text-[var(--color-text)]">
            Academic context
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Select the session and term first. Every results workflow below uses this shared context.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <AcademicContextSelector />
          <div className="mt-3 border-t border-[var(--color-border)] pt-3">
            <ContextSummary />
          </div>
        </div>
      </section>

      <section aria-labelledby="results-workflow-heading">
        <div className="mb-4">
          <h2 id="results-workflow-heading" className="text-base font-bold text-[var(--color-text)]">
            Results workflow
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
            Open a stage to work with the records for the selected academic period.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workflows.map((workflow) => {
            const Icon = workflow.icon;
            return (
              <Link
                key={workflow.number}
                to={workflow.to}
                aria-label={`Open ${workflow.title}`}
                className="group flex min-h-[220px] flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)]/50 hover:shadow-lg hover:shadow-slate-900/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] transition group-hover:scale-[1.03]">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="flex items-center gap-2 text-xs font-bold tracking-widest text-[var(--color-text-subtle)]">
                    {workflow.number}
                    <ArrowRight size={16} className="transition group-hover:translate-x-1 group-hover:text-[var(--color-primary)]" />
                  </span>
                </div>
                <h3 className="mt-5 text-sm font-bold text-[var(--color-text)]">{workflow.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-5 text-[var(--color-text-muted)]">
                  {workflow.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 border-t border-[var(--color-border)] pt-3 text-xs font-semibold text-[var(--color-primary)]">
                  {workflow.action} <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <GraduationCap size={19} />
            </span>
            <h2 className="text-sm font-bold text-[var(--color-text)]">Student score visibility</h2>
          </div>
          <p className="mt-4 text-xs leading-6 text-[var(--color-text-muted)]">
            Scores from online examination attempts enter the result sheet when the linked examination is
            published and closed and a saved result item exists in an accepted finalized attempt state.
            Automatic synchronization imports that recorded result; an in-progress attempt is not a final score.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <CheckCircle2 size={19} />
            </span>
            <h2 className="text-sm font-bold text-[var(--color-text)]">Protection of published results</h2>
          </div>
          <p className="mt-4 text-xs leading-6 text-[var(--color-text-muted)]">
            Calculated and published results are not silently overwritten. Corrections to published
            manual scores use the amendment workflow; automatic scores must be corrected in their
            originating assessment or examination and synchronized again.
          </p>
        </div>
      </section>
    </main>
  );
}
