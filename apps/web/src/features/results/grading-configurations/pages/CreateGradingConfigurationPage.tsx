
import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Info,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";


import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useCreateGradingConfiguration } from "../../hooks/useResults";
import type { CreateGradingConfigurationInput, GradingEntryMode, SubjectRankingScope } from "../types/grading-configurations.types";

type ComponentType = "ASSESSMENT" | "EXAM";
type ConfigurationScope = "SESSION" | "TERM";
type TermRankingScope = "CLASS" | "SECTION";

interface ComponentDraft {
  name: string;
  type: ComponentType;
  maximumMarks: string;
  weight: string;
  sequence: number;
}

interface GradeBandDraft {
  id: string;
  minimumScore: string;
  maximumScore: string;
  grade: string;
  remark: string;
  isPassing: boolean | null;
}

type GradeBandRequest = {
  minimumScore: number;
  maximumScore: number;
  grade: string;
  remark: string;
  isPassing: boolean;
  sequence: number;
};

type CreateGradingConfigurationWithPassFail = Omit<
  CreateGradingConfigurationInput,
  "gradeBands"
> & { gradeBands: GradeBandRequest[] };

const INITIAL_COMPONENTS: ComponentDraft[] = [
  {
    name: "CA 1",
    type: "ASSESSMENT",
    maximumMarks: "10",
    weight: "10",
    sequence: 1,
  },
  {
    name: "CA 2",
    type: "ASSESSMENT",
    maximumMarks: "10",
    weight: "10",
    sequence: 2,
  },
  {
    name: "Examination",
    type: "EXAM",
    maximumMarks: "80",
    weight: "80",
    sequence: 3,
  },
];

const INITIAL_GRADE_BANDS: GradeBandDraft[] = [
  {
    id: "grade-band-1",
    minimumScore: "0.00",
    maximumScore: "39.99",
    grade: "F",
    remark: "Fail",
    isPassing: null,
  },
  {
    id: "grade-band-2",
    minimumScore: "40.00",
    maximumScore: "49.99",
    grade: "E",
    remark: "Pass",
    isPassing: null,
  },
  {
    id: "grade-band-3",
    minimumScore: "50.00",
    maximumScore: "59.99",
    grade: "D",
    remark: "Fair",
    isPassing: null,
  },
  {
    id: "grade-band-4",
    minimumScore: "60.00",
    maximumScore: "69.99",
    grade: "C",
    remark: "Good",
    isPassing: null,
  },
  {
    id: "grade-band-5",
    minimumScore: "70.00",
    maximumScore: "79.99",
    grade: "B",
    remark: "Very Good",
    isPassing: null,
  },
  {
    id: "grade-band-6",
    minimumScore: "80.00",
    maximumScore: "100.00",
    grade: "A",
    remark: "Excellent",
    isPassing: null,
  },
];

const inputClassName =
  "h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10";

const labelClassName =
  "mb-2 block text-xs font-semibold text-[var(--color-text)]";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong while creating the grading configuration.";
}

function toCents(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : Number.NaN;
}

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
        {number}
      </div>

      <div>
        <h2 className="text-base font-bold text-[var(--color-text)]">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

function Notice({
  children,
  type = "info",
}: {
  children: React.ReactNode;
  type?: "info" | "warning" | "error";
}) {
  const styles = {
    info: "border-blue-500/20 bg-blue-500/5 text-blue-700 dark:text-blue-300",
    warning:
      "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300",
    error:
      "border-red-500/20 bg-red-500/5 text-red-700 dark:text-red-300",
  };

  return (
    <div
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs leading-5 ${styles[type]}`}
    >
      {type === "error" ? (
        <AlertCircle size={15} className="mt-0.5 shrink-0" />
      ) : (
        <Info size={15} className="mt-0.5 shrink-0" />
      )}
      <div>{children}</div>
    </div>
  );
}

export default function CreateGradingConfigurationPage() {
  const navigate = useNavigate();

  const {
    academicSessionId,
    selectedSession,
    selectedTerm,
  } = useAcademicContext();

  const createMutation = useCreateGradingConfiguration();

  const [name, setName] = useState("");
  const [entryMode, setEntryMode] =
    useState<GradingEntryMode>("HYBRID");
  const [rankingScope, setRankingScope] =
    useState<TermRankingScope>("CLASS");
  const [subjectRankingScope, setSubjectRankingScope] =
    useState<SubjectRankingScope>("CLASS");

  const [scope, setScope] =
    useState<ConfigurationScope>("SESSION");

  const [components, setComponents] =
    useState<ComponentDraft[]>(INITIAL_COMPONENTS);

  const [gradeBands, setGradeBands] =
    useState<GradeBandDraft[]>(INITIAL_GRADE_BANDS);

  const [submitError, setSubmitError] = useState("");
  const [validationAttempted, setValidationAttempted] =
    useState(false);

  const totalWeightCents = useMemo(() => {
    return components.reduce((total, component) => {
      const weight = toCents(component.weight);
      return total + (Number.isFinite(weight) ? weight : 0);
    }, 0);
  }, [components]);

  const totalWeight = totalWeightCents / 100;

  const orderedGradeBands = useMemo(() => {
    return [...gradeBands].sort(
      (a, b) =>
        Number(a.minimumScore) - Number(b.minimumScore),
    );
  }, [gradeBands]);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];

    if (!name.trim()) {
      errors.push("Enter a name for this grading configuration.");
    } else if (name.trim().length < 2 || name.trim().length > 100) {
      errors.push("The configuration name must be between 2 and 100 characters.");
    }

    if (!academicSessionId || !selectedSession) {
      errors.push("Select an academic session before continuing.");
    } else if (selectedSession.isActive === false) {
      errors.push("The selected academic session is inactive and cannot be used for a new configuration.");
    }

    if (scope === "TERM") {
      if (!selectedTerm) {
        errors.push("Select a term using the Academic Context selector.");
      } else if (
        selectedTerm.academicSessionId !== academicSessionId
      ) {
        errors.push("The selected term does not belong to the selected academic session.");
      } else if (selectedTerm.isActive === false) {
        errors.push("The selected term is inactive and cannot be used for a new configuration.");
      }
    }

    const componentNames = components.map((component) =>
      component.name.trim().toLowerCase(),
    );

    if (componentNames.some((componentName) => !componentName)) {
      errors.push("All three scoring components must have names.");
    }

    if (new Set(componentNames).size !== componentNames.length) {
      errors.push("Scoring component names must be unique.");
    }

    components.forEach((component, index) => {
      const maximumMarks = Number(component.maximumMarks);
      const weight = Number(component.weight);

      if (!Number.isFinite(maximumMarks) || maximumMarks <= 0) {
        errors.push(`${component.name || `Component ${index + 1}`} must have maximum marks greater than zero.`);
      }

      if (!Number.isFinite(weight) || weight <= 0 || weight > 100) {
        errors.push(`${component.name || `Component ${index + 1}`} must have a weight greater than 0 and not more than 100.`);
      }

      if (
        Number.isFinite(weight) &&
        Math.round(weight * 100) !== weight * 100
      ) {
        errors.push("Component weights can have a maximum of two decimal places.");
      }
    });

    if (totalWeightCents !== 10000) {
      errors.push(
        `Component weights must total exactly 100.00%. Current total: ${totalWeight.toFixed(2)}%.`,
      );
    }

    if (gradeBands.length < 2) {
      errors.push("At least two grade bands are required.");
    }

    const grades = orderedGradeBands.map((band) =>
      band.grade.trim().toLowerCase(),
    );

    if (grades.some((grade) => !grade)) {
      errors.push("Every grade band must have a grade label.");
    }

    if (new Set(grades).size !== grades.length) {
      errors.push("Grade labels must be unique.");
    }

    if (
      orderedGradeBands.some(
        (band) => !band.remark.trim(),
      )
    ) {
      errors.push("Every grade band must have a remark.");
    }

    if (orderedGradeBands.some((band) => band.isPassing === null)) {
      errors.push("Choose Passing or Failing for every grade band.");
    }
    if (!orderedGradeBands.some((band) => band.isPassing === true)) {
      errors.push("At least one grade band must be marked as Passing.");
    }
    if (!orderedGradeBands.some((band) => band.isPassing === false)) {
      errors.push("At least one grade band must be marked as Failing.");
    }

    if (orderedGradeBands.length >= 2) {
      const firstMinimum = toCents(
        orderedGradeBands[0].minimumScore,
      );

      const lastMaximum = toCents(
        orderedGradeBands[orderedGradeBands.length - 1].maximumScore,
      );

      if (firstMinimum !== 0) {
        errors.push("The grading scale must start at 0.00%.");
      }

      if (lastMaximum !== 10000) {
        errors.push("The grading scale must end at 100.00%.");
      }

      orderedGradeBands.forEach((band, index) => {
        const minimum = toCents(band.minimumScore);
        const maximum = toCents(band.maximumScore);

        if (
          !Number.isFinite(minimum) ||
          !Number.isFinite(maximum)
        ) {
          errors.push(`Enter valid minimum and maximum scores for grade ${band.grade || index + 1}.`);
          return;
        }

        if (
          minimum < 0 ||
          maximum > 10000 ||
          minimum > maximum
        ) {
          errors.push(`The score range for grade ${band.grade || index + 1} is invalid.`);
        }

        if (index > 0) {
          const previousMaximum = toCents(
            orderedGradeBands[index - 1].maximumScore,
          );

          if (minimum !== previousMaximum + 1) {
            errors.push(
              `Grade bands must be continuous. Check the boundary between ${orderedGradeBands[index - 1].grade || "the previous grade"} and ${band.grade || "this grade"}.`,
            );
          }
        }
      });
    }

    return [...new Set(errors)];
  }, [
    name,
    academicSessionId,
    selectedSession,
    selectedTerm,
    scope,
    components,
    totalWeightCents,
    totalWeight,
    gradeBands.length,
    orderedGradeBands,
  ]);

  const canCreate =
    validationErrors.length === 0 &&
    !createMutation.isPending;

  function updateComponent(
    index: number,
    field: keyof ComponentDraft,
    value: string,
  ) {
    setComponents((current) =>
      current.map((component, componentIndex) =>
        componentIndex === index
          ? { ...component, [field]: value }
          : component,
      ),
    );
  }

  function updateGradeBand<K extends keyof GradeBandDraft>(
    id: string,
    field: K,
    value: GradeBandDraft[K],
  ) {
    setGradeBands((current) =>
      current.map((band) =>
        band.id === id
          ? { ...band, [field]: value }
          : band,
      ),
    );
  }

  function addGradeBand() {
    const sorted = [...orderedGradeBands];

    if (sorted.length === 0) return;

    const last = sorted[sorted.length - 1];
    const lastMinimum = toCents(last.minimumScore);
    const lastMaximum = toCents(last.maximumScore);

    if (
      !Number.isFinite(lastMinimum) ||
      !Number.isFinite(lastMaximum) ||
      lastMaximum - lastMinimum < 2
    ) {
      setSubmitError(
        "There is not enough space in the final score range to add another band. Adjust the range first.",
      );
      return;
    }

    const splitPoint =
      lastMinimum + Math.floor((lastMaximum - lastMinimum) / 2);

    const updatedLast: GradeBandDraft = {
      ...last,
      maximumScore: (splitPoint / 100).toFixed(2),
    };

    const newBand: GradeBandDraft = {
      id: `grade-band-${Date.now()}`,
      minimumScore: ((splitPoint + 1) / 100).toFixed(2),
      maximumScore: (lastMaximum / 100).toFixed(2),
      grade: "",
      remark: "",
      isPassing: null,
    };

    setGradeBands([
      ...sorted.slice(0, -1),
      updatedLast,
      newBand,
    ]);

    setSubmitError("");
  }

  function removeGradeBand(id: string) {
    const sorted = [...orderedGradeBands];
    const index = sorted.findIndex((band) => band.id === id);

    if (index < 0 || sorted.length <= 2) return;

    const removedBand = sorted[index];
    const remaining = sorted.filter((band) => band.id !== id);

    // Preserve a continuous score range after removing a band.
    if (index === 0) {
      remaining[0] = {
        ...remaining[0],
        minimumScore: "0.00",
      };
    } else {
      remaining[index - 1] = {
        ...remaining[index - 1],
        maximumScore: removedBand.maximumScore,
      };
    }

    setGradeBands(remaining);
    setSubmitError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationAttempted(true);
    setSubmitError("");

    if (validationErrors.length > 0) {
      setSubmitError(
        "Please correct the validation issues before saving this configuration.",
      );
      return;
    }

    if (!academicSessionId) {
      setSubmitError("No academic session is selected.");
      return;
    }

  const payload: CreateGradingConfigurationWithPassFail = {
  academicSessionId,

  // Only send termId when creating a term-specific configuration.
  ...(scope === "TERM" && selectedTerm
    ? { termId: selectedTerm.id }
    : {}),

  name: name.trim(),
  entryMode,
  rankingScope,
  subjectRankingScope,

  components: components.map((component) => ({
    name: component.name.trim(),
    type: component.type,
    maximumMarks: Number(component.maximumMarks),
    weight: Number(component.weight),
    sequence: component.sequence,
  })),

  gradeBands: orderedGradeBands.map((band, index) => ({
    minimumScore: Number(band.minimumScore),
    maximumScore: Number(band.maximumScore),
    grade: band.grade.trim(),
    remark: band.remark.trim(),
    isPassing: band.isPassing as boolean,
    sequence: index + 1,
  })),
};

    // TEMPORARY DIAGNOSTICS: confirms this updated create page is executing
    // and shows the exact grade-band data before the mutation/API helper.
    console.info(
      "[GRADING_CONFIG][CREATE][PAGE_BUILD]",
      "pass-fail-debug-2026-12-16",
    );
    console.info(
      "[GRADING_CONFIG][CREATE][FINAL_PAYLOAD]",
      JSON.parse(JSON.stringify(payload)),
    );
    console.table(
      payload.gradeBands.map((band, index) => ({
        index,
        grade: band.grade,
        hasIsPassing: Object.prototype.hasOwnProperty.call(band, "isPassing"),
        isPassing: band.isPassing,
        isPassingType: typeof band.isPassing,
      })),
    );

    try {
      const created = await createMutation.mutateAsync(payload as unknown as CreateGradingConfigurationInput);

      navigate(
        `/results/grading-configurations/${created.id}`,
        {
          replace: true,
          state: {
            message: "Grading configuration created successfully.",
          },
        },
      );
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  }

  const showValidationErrors =
    validationAttempted && validationErrors.length > 0;

  return (
    <div className="mx-auto w-full max-w-[1250px] space-y-7 pb-10">
      {/* PAGE HEADER */}
      <section>
        <Link
          to="/results/grading-configurations"
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={15} />
          Back to Grading Configurations
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              <ClipboardList size={14} />
              Results Management
              <span className="text-[var(--color-text-subtle)]">/</span>
              Grading Configuration
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              Create Grading Configuration
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Define how assessment marks, examination marks and final grades
              will be structured for an academic period.
            </p>
          </div>

          <div className="flex h-9 w-fit items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/5 px-3 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            New configuration · Draft
          </div>
        </div>
      </section>

      {/* SHARED ACADEMIC CONTEXT */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-bold text-[var(--color-text)]">
            Academic Context
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Choose the academic session and, when required, the term this
            configuration will apply to.
          </p>
        </div>

        <AcademicContextSelector />
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* BASIC CONFIGURATION */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            number="01"
            title="Configuration Details"
            description="Give the configuration a name and decide where it should apply."
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="configuration-name" className={labelClassName}>
                Configuration name <span className="text-red-500">*</span>
              </label>

              <input
                id="configuration-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. 2026/2027 Standard Grading"
                maxLength={100}
                className={inputClassName}
              />

              <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                Use a name that makes this grading policy easy to identify.
              </p>
            </div>

            <div>
              <label htmlFor="entry-mode" className={labelClassName}>
                Result entry mode <span className="text-red-500">*</span>
              </label>

              <select
                id="entry-mode"
                value={entryMode}
                onChange={(event) =>
                  setEntryMode(event.target.value as GradingEntryMode)
                }
                className={inputClassName}
              >
                <option value="MANUAL">Manual</option>
                <option value="AUTOMATIC">Automatic</option>
                <option value="HYBRID">Hybrid</option>
              </select>

              <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                This stores the score-entry policy for the configuration.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClassName}>
              Configuration scope <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  scope === "SESSION"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
                }`}
              >
                <input
                  type="radio"
                  name="configuration-scope"
                  value="SESSION"
                  checked={scope === "SESSION"}
                  onChange={() => setScope("SESSION")}
                  className="mt-1 accent-[var(--color-primary)]"
                />

                <span>
                  <span className="block text-sm font-semibold text-[var(--color-text)]">
                    Entire academic session
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                    Applies across the session. A term-specific active
                    configuration can override it for that term.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  scope === "TERM"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
                }`}
              >
                <input
                  type="radio"
                  name="configuration-scope"
                  value="TERM"
                  checked={scope === "TERM"}
                  onChange={() => setScope("TERM")}
                  className="mt-1 accent-[var(--color-primary)]"
                />

                <span>
                  <span className="block text-sm font-semibold text-[var(--color-text)]">
                    Specific term
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                    Applies only to the term currently selected in Academic
                    Context.
                  </span>
                </span>
              </label>
            </div>

            {scope === "TERM" && (
              <div className="mt-4">
                {selectedTerm ? (
                  <Notice type="info">
                    This configuration will apply to{" "}
                    <strong>{selectedTerm.name}</strong> in{" "}
                    <strong>{selectedSession?.name}</strong>.
                  </Notice>
                ) : (
                  <Notice type="warning">
                    Select a term in the Academic Context section above before
                    creating a term-specific configuration.
                  </Notice>
                )}
              </div>
            )}
          </div>

          <div className="mt-5">
            {selectedSession && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                <span>Selected session:</span>
                <strong className="text-[var(--color-text)]">
                  {selectedSession.name}
                </strong>

                {selectedSession.isActive === false && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Inactive
                  </span>
                )}
              </div>
            )}
          </div>
        </section>

        {/* SCORING COMPONENTS */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            number="02"
            title="Scoring Components"
            description="Configure the two assessment components and the examination component. Their weights must total exactly 100%."
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {components.map((component, index) => (
              <div
                key={component.sequence}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 p-4"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                      Component {component.sequence}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[var(--color-text)]">
                      {component.type === "EXAM"
                        ? "Examination"
                        : "Assessment"}
                    </h3>
                  </div>

                  <span className="rounded-lg bg-[var(--color-primary)]/10 px-2 py-1 text-[10px] font-bold text-[var(--color-primary)]">
                    {component.type}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor={`component-name-${index}`}
                      className={labelClassName}
                    >
                      Component name
                    </label>

                    <input
                      id={`component-name-${index}`}
                      value={component.name}
                      onChange={(event) =>
                        updateComponent(index, "name", event.target.value)
                      }
                      maxLength={50}
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`component-marks-${index}`}
                      className={labelClassName}
                    >
                      Maximum marks
                    </label>

                    <input
                      id={`component-marks-${index}`}
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={component.maximumMarks}
                      onChange={(event) =>
                        updateComponent(
                          index,
                          "maximumMarks",
                          event.target.value,
                        )
                      }
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`component-weight-${index}`}
                      className={labelClassName}
                    >
                      Contribution weight (%)
                    </label>

                    <input
                      id={`component-weight-${index}`}
                      type="number"
                      min="0.01"
                      max="100"
                      step="0.01"
                      value={component.weight}
                      onChange={(event) =>
                        updateComponent(
                          index,
                          "weight",
                          event.target.value,
                        )
                      }
                      className={inputClassName}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[var(--color-text)]">
                Total component weight
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                The combined weight of CA 1, CA 2 and Examination must equal
                100.00%.
              </p>
            </div>

            <div
              className={`flex items-center gap-2 text-lg font-bold tabular-nums ${
                totalWeightCents === 10000
                  ? "text-emerald-600"
                  : "text-amber-600"
              }`}
            >
              {totalWeight.toFixed(2)}%
              {totalWeightCents === 10000 && (
                <CheckCircle2 size={18} />
              )}
            </div>
          </div>
        </section>

        {/* GRADE BANDS */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <SectionHeading
              number="03"
              title="Grading Scale"
              description="Define each score range and explicitly classify it as Passing or Failing. This drives the passed/failed subject totals on term reports."
            />

            <button
              type="button"
              onClick={addGradeBand}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <Plus size={15} />
              Add grade band
            </button>
          </div>

          <Notice>
            The grading bands must cover the full range from 0.00% to 100.00%
            without gaps or overlapping ranges. The example below can be
            changed to match your school's grading policy.
          </Notice>

          <div className="mt-5 space-y-3">
            {orderedGradeBands.map((band, index) => (
              <div
                key={band.id}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-border)] p-3 sm:grid-cols-2 lg:grid-cols-[0.65fr_0.9fr_0.9fr_1.2fr_0.9fr_auto] lg:items-end"
              >
                <div className="flex items-center gap-2 lg:pb-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--color-surface-muted)] text-xs font-bold text-[var(--color-text-muted)]">
                    {index + 1}
                  </span>
                  <span className="text-xs font-semibold text-[var(--color-text)]">
                    Grade band {index + 1}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor={`grade-minimum-${band.id}`}
                    className={labelClassName}
                  >
                    Minimum score (%)
                  </label>

                  <input
                    id={`grade-minimum-${band.id}`}
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={band.minimumScore}
                    onChange={(event) =>
                      updateGradeBand(
                        band.id,
                        "minimumScore",
                        event.target.value,
                      )
                    }
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`grade-maximum-${band.id}`}
                    className={labelClassName}
                  >
                    Maximum score (%)
                  </label>

                  <input
                    id={`grade-maximum-${band.id}`}
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={band.maximumScore}
                    onChange={(event) =>
                      updateGradeBand(
                        band.id,
                        "maximumScore",
                        event.target.value,
                      )
                    }
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`grade-label-${band.id}`}
                    className={labelClassName}
                  >
                    Grade and remark
                  </label>

                  <div className="grid grid-cols-[75px_1fr] gap-2">
                    <input
                      id={`grade-label-${band.id}`}
                      value={band.grade}
                      onChange={(event) =>
                        updateGradeBand(
                          band.id,
                          "grade",
                          event.target.value,
                        )
                      }
                      placeholder="A"
                      maxLength={10}
                      className={inputClassName}
                    />

                    <input
                      aria-label={`Remark for grade band ${index + 1}`}
                      value={band.remark}
                      onChange={(event) =>
                        updateGradeBand(
                          band.id,
                          "remark",
                          event.target.value,
                        )
                      }
                      placeholder="Excellent"
                      maxLength={100}
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`grade-pass-status-${band.id}`}
                    className={labelClassName}
                  >
                    Pass/fail status
                  </label>
                  <select
                    id={`grade-pass-status-${band.id}`}
                    value={band.isPassing === null ? "" : band.isPassing ? "PASS" : "FAIL"}
                    onChange={(event) =>
                      updateGradeBand(
                        band.id,
                        "isPassing",
                        event.target.value === "" ? null : event.target.value === "PASS",
                      )
                    }
                    className={inputClassName}
                  >
                    <option value="">Choose status</option>
                    <option value="PASS">Passing</option>
                    <option value="FAIL">Failing</option>
                  </select>
                </div>

                <div className="flex justify-end lg:pb-1">
                  <button
                    type="button"
                    onClick={() => removeGradeBand(band.id)}
                    disabled={orderedGradeBands.length <= 2}
                    title={
                      orderedGradeBands.length <= 2
                        ? "At least two grade bands are required"
                        : "Remove grade band"
                    }
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 p-4">
            <h3 className="text-xs font-bold text-[var(--color-text)]">
              Grading scale preview
            </h3>

            <div className="mt-3 flex flex-wrap gap-2">
              {orderedGradeBands.map((band) => (
                <div
                  key={`preview-${band.id}`}
                  className="min-w-[90px] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2"
                >
                  <p className="text-sm font-bold text-[var(--color-text)]">
                    {band.grade || "—"}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
                    {band.minimumScore || "—"} – {band.maximumScore || "—"}%
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
                    {band.remark || "No remark"}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-[var(--color-text-muted)]">
                    {band.isPassing === null ? "Pass/fail not defined" : band.isPassing ? "Passing" : "Failing"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>


        {/* TERM RANKING POLICY */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            number="04"
            title="Term Ranking Policy"
            description="Choose how overall term positions are calculated for students in this class."
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                rankingScope === "CLASS"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                  : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
              }`}
            >
              <input
                type="radio"
                name="term-ranking-scope"
                value="CLASS"
                checked={rankingScope === "CLASS"}
                onChange={() => setRankingScope("CLASS")}
                className="mt-1 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  Across the entire class
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Combine all sections, such as JS1A, JS1B and JS1C, when
                  calculating positions. Students following different programme
                  subject combinations remain in their respective programme
                  cohorts.
                </span>
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                rankingScope === "SECTION"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                  : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
              }`}
            >
              <input
                type="radio"
                name="term-ranking-scope"
                value="SECTION"
                checked={rankingScope === "SECTION"}
                onChange={() => setRankingScope("SECTION")}
                className="mt-1 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  Within each section
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Calculate positions separately within each section. JS1A
                  students compete with JS1A students, JS1B with JS1B, and so
                  on. Programme cohorts remain separate where applicable.
                </span>
              </span>
            </label>
          </div>

          <p className="mt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">
            This policy affects overall term positions only. Individual subject
            positions are controlled independently in the Subject Ranking Policy below.
          </p>
        </section>

        {/* SUBJECT RANKING POLICY */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            number="05"
            title="Subject Ranking Policy"
            description="Choose how students compete for positions in each individual subject. This setting is independent of overall term ranking."
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                subjectRankingScope === "CLASS"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                  : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
              }`}
            >
              <input
                type="radio"
                name="subject-ranking-scope"
                value="CLASS"
                checked={subjectRankingScope === "CLASS"}
                onChange={() => setSubjectRankingScope("CLASS")}
                className="mt-1 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  Across the entire class
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Compare students in all sections taking this subject, while keeping different programme cohorts separate.
                </span>
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                subjectRankingScope === "SECTION"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                  : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
              }`}
            >
              <input
                type="radio"
                name="subject-ranking-scope"
                value="SECTION"
                checked={subjectRankingScope === "SECTION"}
                onChange={() => setSubjectRankingScope("SECTION")}
                className="mt-1 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  Within each section
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Calculate a separate subject position for each section, such as Year 1 A, Year 1 B and Year 1 C.
                </span>
              </span>
            </label>
          </div>

          <p className="mt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">
            This policy affects subject positions only. Overall term positions continue to follow the Term Ranking Policy above.
          </p>
        </section>

        {/* VALIDATION AND SUBMISSION */}
        <section className="space-y-4">
          {showValidationErrors && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-red-600">
                <AlertCircle size={17} />
                Please review these items
              </div>

              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-5 text-red-600">
                {validationErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {submitError && (
            <Notice type="error">{submitError}</Notice>
          )}

          <div className="flex flex-col-reverse justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="max-w-xl">
              <p className="text-xs font-bold text-[var(--color-text)]">
                Save as draft
              </p>
              <p className="mt-1 text-[11px] leading-5 text-[var(--color-text-muted)]">
                Saving creates a draft configuration. It will not affect
                student results until it is reviewed and activated.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Link
                to="/results/grading-configurations"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={createMutation.isPending}
                title={
                  canCreate
                    ? "Save this grading configuration as a draft."
                    : createMutation.isPending
                      ? "Saving your grading configuration."
                      : "Complete the required fields and validation checks before saving."
                }
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-xs font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {createMutation.isPending ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Saving configuration...
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    Save as Draft
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
