
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Info,
  LoaderCircle,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Undo2,
} from "lucide-react";


import {
  activateGradingConfiguration,
  archiveGradingConfiguration,
  revertActiveGradingConfigurationToDraft,
  updateGradingConfiguration,
} from "../api/grading-configuration.api";
import type { GradingConfigurationStatus, GradingEntryMode, SubjectRankingScope, TermRankingScope, UpdateGradingConfigurationInput } from "../types/grading-configurations.types";
import { useGradingConfiguration } from "../../hooks/useResults";

type ComponentType = "ASSESSMENT" | "EXAM";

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

type UpdateGradingConfigurationWithPassFail = Omit<
  UpdateGradingConfigurationInput,
  "gradeBands"
> & { gradeBands: GradeBandRequest[] };

const inputClassName =
  "h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClassName =
  "mb-2 block text-xs font-semibold text-[var(--color-text)]";

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function toCents(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed)
    ? Math.round(parsed * 100)
    : Number.NaN;
}

function formatDate(value?: string | null): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatEntryMode(mode: GradingEntryMode): string {
  switch (mode) {
    case "MANUAL":
      return "Manual";
    case "AUTOMATIC":
      return "Automatic";
    case "HYBRID":
      return "Hybrid";
    default:
      return mode;
  }
}

function statusStyles(status: GradingConfigurationStatus): string {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "DRAFT":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "ARCHIVED":
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400";
    default:
      return "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]";
  }
}

function StatusBadge({
  status,
}: {
  status: GradingConfigurationStatus;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${statusStyles(status)}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function Notice({
  children,
  variant = "info",
}: {
  children: React.ReactNode;
  variant?: "info" | "warning" | "error" | "success";
}) {
  const styles = {
    info: "border-blue-500/20 bg-blue-500/5 text-blue-700 dark:text-blue-300",
    warning:
      "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300",
    error:
      "border-red-500/20 bg-red-500/5 text-red-700 dark:text-red-300",
    success:
      "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  };

  return (
    <div
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs leading-5 ${styles[variant]}`}
    >
      {variant === "error" ? (
        <AlertCircle size={15} className="mt-0.5 shrink-0" />
      ) : variant === "success" ? (
        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
      ) : (
        <Info size={15} className="mt-0.5 shrink-0" />
      )}

      <div>{children}</div>
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-bold text-[var(--color-text)]">
        {title}
      </h2>
      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-16 text-center">
      <LoaderCircle
        size={28}
        className="mx-auto animate-spin text-[var(--color-primary)]"
      />
      <p className="mt-4 text-sm font-semibold text-[var(--color-text)]">
        Loading grading configuration
      </p>
      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
        Retrieving the saved grading rules.
      </p>
    </div>
  );
}

export default function GradingConfigurationDetailsPage() {
  const { configurationId = "" } = useParams();
  const queryClient = useQueryClient();

  const configurationQuery = useGradingConfiguration(configurationId);
  const configuration = configurationQuery.data;

  const [name, setName] = useState("");
  const [entryMode, setEntryMode] =
    useState<GradingEntryMode>("HYBRID");
  const [rankingScope, setRankingScope] =
    useState<TermRankingScope>("CLASS");
  const [subjectRankingScope, setSubjectRankingScope] =
    useState<SubjectRankingScope>("CLASS");

  const [components, setComponents] =
    useState<ComponentDraft[]>([]);

  const [gradeBands, setGradeBands] =
    useState<GradeBandDraft[]>([]);

  const [isDirty, setIsDirty] = useState(false);
  const [showActivationConfirm, setShowActivationConfirm] =
    useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] =
    useState(false);
  const [showRevertToDraftConfirm, setShowRevertToDraftConfirm] =
    useState(false);

  const [saveError, setSaveError] = useState("");
  const [activationError, setActivationError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [validationAttempted, setValidationAttempted] =
    useState(false);

  /*
   * Keep the editor synchronized with the API response.
   * The saved configuration is the source of truth for
   * its academic session and term.
   */
  useEffect(() => {
    if (!configuration) return;

    setName(configuration.name);
    setEntryMode(configuration.entryMode);
    setRankingScope(configuration.rankingScope ?? "CLASS");
    setSubjectRankingScope(configuration.subjectRankingScope ?? "CLASS");

    setComponents(
      [...configuration.components]
        .sort((a, b) => a.sequence - b.sequence)
        .map((component) => ({
          name: component.name,
          type: component.type,
          maximumMarks: String(component.maximumMarks),
          weight: String(component.weight),
          sequence: component.sequence,
        })),
    );

 const apiGradeBands = Array.isArray(configuration.gradeBands)
  ? configuration.gradeBands
  : [];

console.info(
  "[GRADING_CONFIG][FORM][LOADED_FROM_API]",
  apiGradeBands.map((band, index) => ({
    index,
    id: band.id,
    grade: band.grade,
    hasIsPassing: Object.prototype.hasOwnProperty.call(band, "isPassing"),
    isPassing: (band as typeof band & { isPassing?: boolean | null }).isPassing,
    isPassingType: typeof (band as typeof band & { isPassing?: boolean | null }).isPassing,
  })),
);

setGradeBands(
  [...apiGradeBands]
    .sort((a, b) => a.minimumScore - b.minimumScore)
    .map((band) => ({
      id: band.id,
      minimumScore: Number(band.minimumScore).toFixed(2),
      maximumScore: Number(band.maximumScore).toFixed(2),
      grade: band.grade,
      remark: band.remark,
      isPassing: (band as typeof band & { isPassing?: boolean | null }).isPassing ?? null,
    })),
);

    setIsDirty(false);
    setValidationAttempted(false);
    setSaveError("");
    setActivationError("");
  }, [configuration]);

  const isDraft = configuration?.status === "DRAFT";

  const sessionIsActive =
    configuration?.academicSession?.isActive !== false;

  const termIsActive =
    configuration?.term?.isActive !== false;

  const academicPeriodIsWritable =
    sessionIsActive && termIsActive;

  const canEdit =
    Boolean(isDraft && academicPeriodIsWritable);

  const totalWeightCents = useMemo(() => {
    return components.reduce((total, component) => {
      const value = toCents(component.weight);

      return total + (Number.isFinite(value) ? value : 0);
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
      errors.push("Configuration name is required.");
    } else if (name.trim().length < 2 || name.trim().length > 100) {
      errors.push("Configuration name must be between 2 and 100 characters.");
    }

    if (components.length !== 3) {
      errors.push("Exactly three scoring components are required.");
    }

    const componentNames = components.map((component) =>
      component.name.trim().toLowerCase(),
    );

    if (componentNames.some((componentName) => !componentName)) {
      errors.push("Every scoring component must have a name.");
    }

    if (new Set(componentNames).size !== componentNames.length) {
      errors.push("Scoring component names must be unique.");
    }

    const orderedComponents = [...components].sort(
      (a, b) => a.sequence - b.sequence,
    );

    if (
      orderedComponents[0]?.type !== "ASSESSMENT" ||
      orderedComponents[1]?.type !== "ASSESSMENT" ||
      orderedComponents[2]?.type !== "EXAM"
    ) {
      errors.push(
        "Components 1 and 2 must be assessments, and component 3 must be the examination.",
      );
    }

    components.forEach((component) => {
      const maximumMarks = Number(component.maximumMarks);
      const weight = Number(component.weight);

      if (!Number.isFinite(maximumMarks) || maximumMarks <= 0) {
        errors.push(`${component.name || "A component"} must have maximum marks greater than zero.`);
      }

      if (!Number.isFinite(weight) || weight <= 0 || weight > 100) {
        errors.push(`${component.name || "A component"} must have a weight above 0 and not more than 100.`);
      }

      if (
        Number.isFinite(maximumMarks) &&
        Math.round(maximumMarks * 100) !== maximumMarks * 100
      ) {
        errors.push(`${component.name} maximum marks can have at most two decimal places.`);
      }

      if (
        Number.isFinite(weight) &&
        Math.round(weight * 100) !== weight * 100
      ) {
        errors.push(`${component.name} weight can have at most two decimal places.`);
      }
    });

    if (totalWeightCents !== 10000) {
      errors.push(
        `Component weights must total 100.00%. Current total: ${totalWeight.toFixed(2)}%.`,
      );
    }

    if (gradeBands.length < 2 || gradeBands.length > 30) {
      errors.push("The grading scale must contain between 2 and 30 grade bands.");
    }

    const gradeLabels = orderedGradeBands.map((band) =>
      band.grade.trim().toLowerCase(),
    );

    if (gradeLabels.some((grade) => !grade)) {
      errors.push("Every grade band must have a grade label.");
    }

    if (new Set(gradeLabels).size !== gradeLabels.length) {
      errors.push("Grade labels must be unique.");
    }

    if (orderedGradeBands.some((band) => !band.remark.trim())) {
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

    if (orderedGradeBands.length > 0) {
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

        if (!Number.isFinite(minimum) || !Number.isFinite(maximum)) {
          errors.push(`Enter valid score boundaries for grade ${band.grade || index + 1}.`);
          return;
        }

        if (minimum < 0 || maximum > 10000 || minimum > maximum) {
          errors.push(`The score range for grade ${band.grade || index + 1} is invalid.`);
        }

        if (index > 0) {
          const previousMaximum = toCents(
            orderedGradeBands[index - 1].maximumScore,
          );

          if (minimum !== previousMaximum + 1) {
            errors.push(
              `There is a gap or overlap between grade ${orderedGradeBands[index - 1].grade} and grade ${band.grade}.`,
            );
          }
        }
      });
    }

    return [...new Set(errors)];
  }, [
    name,
    components,
    gradeBands,
    orderedGradeBands,
    totalWeightCents,
    totalWeight,
  ]);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateGradingConfigurationInput) => {
      const diagnosticPayload = payload as UpdateGradingConfigurationWithPassFail;
      console.info(
        "[GRADING_CONFIG][MUTATION][PAYLOAD_TO_API_HELPER]",
        JSON.parse(JSON.stringify(diagnosticPayload)),
      );
      console.table(
        diagnosticPayload.gradeBands.map((band, index) => ({
          index,
          grade: band.grade,
          hasIsPassing: Object.prototype.hasOwnProperty.call(band, "isPassing"),
          isPassing: band.isPassing,
          isPassingType: typeof band.isPassing,
        })),
      );
      return updateGradingConfiguration(configurationId, payload);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["grading-configurations"],
      });

      await configurationQuery.refetch();
    },
  });

  const activateMutation = useMutation({
    mutationFn: () =>
      activateGradingConfiguration(configurationId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["grading-configurations"],
      });

      await configurationQuery.refetch();
      setShowActivationConfirm(false);
      setStatusError("");
    },
  });

  const archiveMutation = useMutation({
    mutationFn: () =>
      archiveGradingConfiguration(configurationId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["grading-configurations"],
      });

      await configurationQuery.refetch();
      setShowArchiveConfirm(false);
      setStatusError("");
    },
  });

  const revertToDraftMutation = useMutation({
    mutationFn: () =>
      revertActiveGradingConfigurationToDraft(configurationId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["grading-configurations"],
      });

      await configurationQuery.refetch();
      setShowRevertToDraftConfirm(false);
      setStatusError("");
      setIsDirty(false);
    },
  });

  function markDirty() {
    setIsDirty(true);
    setSaveError("");
    setActivationError("");
  }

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

    markDirty();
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

    markDirty();
  }

  function addGradeBand() {
    const sorted = [...orderedGradeBands];

    if (sorted.length >= 30 || sorted.length === 0) {
      return;
    }

    const last = sorted[sorted.length - 1];
    const lastMinimum = toCents(last.minimumScore);
    const lastMaximum = toCents(last.maximumScore);

    if (
      !Number.isFinite(lastMinimum) ||
      !Number.isFinite(lastMaximum) ||
      lastMaximum - lastMinimum < 2
    ) {
      setSaveError(
        "There is not enough space in the final grade range to add another band. Adjust the range first.",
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
      id: `new-grade-band-${Date.now()}`,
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

    markDirty();
  }

  function removeGradeBand(id: string) {
    const sorted = [...orderedGradeBands];
    const index = sorted.findIndex((band) => band.id === id);

    if (index < 0 || sorted.length <= 2) return;

    const removedBand = sorted[index];
    const remaining = sorted.filter((band) => band.id !== id);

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
    markDirty();
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationAttempted(true);
    setSaveError("");

    if (!canEdit) {
      setSaveError(
        "This configuration cannot be edited in its current status or academic period.",
      );
      return;
    }

    if (validationErrors.length > 0) {
      setSaveError(
        "Please correct the validation issues before saving.",
      );
      return;
    }

    const payload: UpdateGradingConfigurationWithPassFail = {
      name: name.trim(),
      entryMode,
      rankingScope,
      subjectRankingScope,

      components: [...components]
        .sort((a, b) => a.sequence - b.sequence)
        .map((component) => ({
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

    // TEMPORARY DIAGNOSTICS: this must show an explicit true/false for every band.
    console.info(
      "[GRADING_CONFIG][FORM][FINAL_REQUEST_PAYLOAD]",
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
      await updateMutation.mutateAsync(payload as unknown as UpdateGradingConfigurationInput);
      setIsDirty(false);
      setValidationAttempted(false);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    }
  }

  async function handleActivate() {
    setActivationError("");

    if (!configuration || configuration.status !== "DRAFT") {
      setActivationError("Only a draft configuration can be activated.");
      return;
    }

    if (!academicPeriodIsWritable) {
      setActivationError(
        "The academic session or term is inactive. This configuration cannot be activated.",
      );
      return;
    }

    if (isDirty) {
      setActivationError(
        "Save your changes before activating this configuration.",
      );
      setShowActivationConfirm(false);
      return;
    }

    if (validationErrors.length > 0) {
      setValidationAttempted(true);
      setActivationError(
        "This configuration has validation issues. Correct them before activation.",
      );
      setShowActivationConfirm(false);
      return;
    }

    try {
      await activateMutation.mutateAsync();
    } catch (error) {
      setActivationError(getErrorMessage(error));
    }
  }

  function handleStatusChange(nextStatus: GradingConfigurationStatus) {
    if (!configuration || nextStatus === configuration.status) return;

    setStatusError("");
    setActivationError("");

    if (isDirty) {
      setStatusError(
        "Save or discard your unsaved changes before changing the configuration status.",
      );
      return;
    }

    if (nextStatus === "DRAFT") {
      if (configuration.status !== "ACTIVE") {
        setStatusError("Only an active configuration can be returned to Draft. Archived configurations cannot be reactivated.");
        return;
      }

      if (!academicPeriodIsWritable) {
        setStatusError("The academic session or term is inactive. This configuration is read-only.");
        return;
      }

      setShowRevertToDraftConfirm(true);
      return;
    }

    if (nextStatus === "ACTIVE") {
      if (configuration.status !== "DRAFT") {
        setStatusError(
          "Only a draft configuration can be activated. Use the Draft option to request a guarded rollback of an active configuration.",
        );
        return;
      }

      if (!academicPeriodIsWritable) {
        setStatusError(
          "The academic session or term is inactive. This configuration cannot be activated.",
        );
        return;
      }

      if (validationErrors.length > 0) {
        setValidationAttempted(true);
        setStatusError(
          "Resolve all grading validation issues before activating this configuration.",
        );
        return;
      }

      setShowActivationConfirm(true);
      return;
    }

    if (nextStatus === "ARCHIVED") {
      if (!academicPeriodIsWritable) {
        setStatusError(
          "This academic session or term is inactive. The configuration status cannot be changed for a read-only academic period.",
        );
        return;
      }

      setShowArchiveConfirm(true);
      return;
    }

    setStatusError(
      "Archived configurations are terminal. Create a new draft configuration instead.",
    );
  }

  async function handleArchive() {
    if (!configuration || configuration.status === "ARCHIVED") return;

    if (isDirty) {
      setStatusError(
        "Save or discard your unsaved changes before archiving this configuration.",
      );
      setShowArchiveConfirm(false);
      return;
    }

    setStatusError("");
    try {
      await archiveMutation.mutateAsync();
    } catch (error) {
      setStatusError(getErrorMessage(error));
    }
  }

  async function handleRevertToDraft() {
    if (!configuration || configuration.status !== "ACTIVE") return;

    if (isDirty) {
      setStatusError("Save or discard your unsaved changes before returning this configuration to Draft.");
      setShowRevertToDraftConfirm(false);
      return;
    }

    if (!academicPeriodIsWritable) {
      setStatusError("The academic session or term is inactive. This configuration is read-only.");
      setShowRevertToDraftConfirm(false);
      return;
    }

    setStatusError("");
    try {
      await revertToDraftMutation.mutateAsync();
    } catch (error) {
      setStatusError(getErrorMessage(error));
    }
  }

  if (configurationQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1250px] pb-10">
        <LoadingState />
      </div>
    );
  }

  if (configurationQuery.isError || !configuration) {
    return (
      <div className="mx-auto w-full max-w-[1250px] space-y-5 pb-10">
        <Link
          to="/results/grading-configurations"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={15} />
          Back to Grading Configurations
        </Link>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-16 text-center">
          <AlertCircle
            size={28}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-base font-bold text-[var(--color-text)]">
            Unable to load grading configuration
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-[var(--color-text-muted)]">
            {getErrorMessage(configurationQuery.error)}
          </p>

          <button
            type="button"
            onClick={() => void configurationQuery.refetch()}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-xs font-semibold text-white hover:opacity-90"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1250px] space-y-7 pb-10">
      {/* HEADER */}
      <section>
        <Link
          to="/results/grading-configurations"
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={15} />
          Back to Grading Configurations
        </Link>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              <ClipboardList size={14} />
              Results Management
              <span className="text-[var(--color-text-subtle)]">/</span>
              Grading Configuration
            </div>

            <h1 className="break-words text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {configuration.name}
            </h1>

            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              Review the grading rules and manage their lifecycle.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={configuration.status} />
              <label htmlFor="grading-configuration-status" className="sr-only">
                Change grading configuration status
              </label>
              <select
                id="grading-configuration-status"
                value={configuration.status}
                onChange={(event) =>
                  handleStatusChange(event.target.value as GradingConfigurationStatus)
                }
                disabled={
                  activateMutation.isPending ||
                  archiveMutation.isPending ||
                  revertToDraftMutation.isPending ||
                  configuration.status === "ARCHIVED" ||
                  !academicPeriodIsWritable
                }
                className={`${inputClassName} h-10 min-w-[150px] cursor-pointer text-xs font-semibold`}
                aria-label="Change grading configuration status"
              >
                {(configuration.status === "DRAFT" || configuration.status === "ACTIVE") && (
                  <option value="DRAFT">Draft</option>
                )}
                {(configuration.status === "DRAFT" || configuration.status === "ACTIVE") && (
                  <option value="ACTIVE">Active</option>
                )}
                {configuration.status !== "ARCHIVED" && (
                  <option value="ARCHIVED" disabled={!academicPeriodIsWritable}>
                    Archived
                  </option>
                )}
                {configuration.status === "ARCHIVED" && (
                  <option value="ARCHIVED">Archived</option>
                )}
              </select>
            </div>
            <p className="max-w-xs text-right text-[10px] leading-4 text-[var(--color-text-muted)]">
              {configuration.status === "ARCHIVED"
                ? "Archived configurations are retained as read-only history."
                : !academicPeriodIsWritable
                  ? "This academic period is inactive, so its configuration status is read-only."
                  : configuration.status === "DRAFT"
                    ? "Move this draft to Active or Archive it."
                    : "An active policy can return to Draft only when no assessments, exams, scores or results have used it."}
            </p>
          </div>
        </div>
      </section>

      {/* CONFIGURATION SUMMARY */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <CalendarDays size={16} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Academic session
            </span>
          </div>

          <p className="mt-3 text-sm font-bold text-[var(--color-text)]">
            {configuration.academicSession?.name ?? "—"}
          </p>

          <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
            {configuration.academicSession?.isActive === false
              ? "Inactive session"
              : "Academic period"}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <ClipboardList size={16} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Configuration scope
            </span>
          </div>

          <p className="mt-3 text-sm font-bold text-[var(--color-text)]">
            {configuration.term?.name ?? "Entire session"}
          </p>

          <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
            {configuration.term
              ? configuration.term.isActive === false
                ? "Inactive term"
                : "Term-specific"
              : "Session-wide"}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Entry mode
            </span>
          </div>

          <p className="mt-3 text-sm font-bold text-[var(--color-text)]">
            {formatEntryMode(configuration.entryMode)}
          </p>

          <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
            Score-entry policy
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <CalendarDays size={16} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Last updated
            </span>
          </div>

          <p className="mt-3 text-sm font-bold text-[var(--color-text)]">
            {formatDate(configuration.updatedAt)}
          </p>

          <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
            Created {formatDate(configuration.createdAt)}
          </p>
        </div>
      </section>

      {statusError && (
        <Notice variant="error">{statusError}</Notice>
      )}

      {/* LIFECYCLE NOTICES */}
      {configuration.status === "ACTIVE" && (
        <Notice variant="success">
          This grading configuration is active. Its scoring rules are
          immutable. To change the grading policy, archive this configuration
          and create a new draft.
        </Notice>
      )}

      {configuration.status === "ARCHIVED" && (
        <Notice variant="warning">
          This configuration has been archived and is now read-only. Its
          historical details remain available for existing academic records.
        </Notice>
      )}

      {isDraft && !academicPeriodIsWritable && (
        <Notice variant="warning">
          This configuration belongs to an inactive academic session or term.
          It can still be viewed, but editing and activation are disabled.
        </Notice>
      )}

      {isDraft && academicPeriodIsWritable && (
        <Notice>
          This configuration is a draft. You can edit its rules and activate
          it when the validation checks pass.
        </Notice>
      )}

      {/* EDIT FORM */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* GENERAL DETAILS */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            title="Configuration Details"
            description="Update the name and result-entry policy for this grading configuration."
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="configuration-name" className={labelClassName}>
                Configuration name
              </label>

              <input
                id="configuration-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  markDirty();
                }}
                disabled={!canEdit}
                maxLength={100}
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="entry-mode" className={labelClassName}>
                Result entry mode
              </label>

              <select
                id="entry-mode"
                value={entryMode}
                onChange={(event) => {
                  setEntryMode(event.target.value as GradingEntryMode);
                  markDirty();
                }}
                disabled={!canEdit}
                className={inputClassName}
              >
                <option value="MANUAL">Manual</option>
                <option value="AUTOMATIC">Automatic</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClassName}>
              Overall term ranking policy
            </label>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  rankingScope === "CLASS"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
                } ${!canEdit ? "cursor-not-allowed opacity-70" : ""}`}
              >
                <input
                  type="radio"
                  name="term-ranking-scope"
                  value="CLASS"
                  checked={rankingScope === "CLASS"}
                  onChange={() => {
                    setRankingScope("CLASS");
                    markDirty();
                  }}
                  disabled={!canEdit}
                  className="mt-1 accent-[var(--color-primary)]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[var(--color-text)]">
                    Across the entire class
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                    Rank across all sections in the class, retaining programme
                    cohorts where students follow different subject combinations.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  rankingScope === "SECTION"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
                } ${!canEdit ? "cursor-not-allowed opacity-70" : ""}`}
              >
                <input
                  type="radio"
                  name="term-ranking-scope"
                  value="SECTION"
                  checked={rankingScope === "SECTION"}
                  onChange={() => {
                    setRankingScope("SECTION");
                    markDirty();
                  }}
                  disabled={!canEdit}
                  className="mt-1 accent-[var(--color-primary)]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[var(--color-text)]">
                    Within each section
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                    Rank JS1A only against JS1A, JS1B against JS1B, and so on.
                    Programme cohorts remain separate where applicable.
                  </span>
                </span>
              </label>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">
              This setting controls overall term positions only. Subject positions
              are controlled independently in the Subject Ranking Policy below.
            </p>
          </div>
        </section>

        {/* SUBJECT RANKING POLICY */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            title="Subject Ranking Policy"
            description="Choose how students compete for positions in each individual subject. This is independent of overall term ranking."
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                subjectRankingScope === "CLASS"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                  : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
              } ${!canEdit ? "cursor-not-allowed opacity-70" : ""}`}
            >
              <input
                type="radio"
                name="subject-ranking-scope"
                value="CLASS"
                checked={subjectRankingScope === "CLASS"}
                onChange={() => {
                  setSubjectRankingScope("CLASS");
                  markDirty();
                }}
                disabled={!canEdit}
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
              } ${!canEdit ? "cursor-not-allowed opacity-70" : ""}`}
            >
              <input
                type="radio"
                name="subject-ranking-scope"
                value="SECTION"
                checked={subjectRankingScope === "SECTION"}
                onChange={() => {
                  setSubjectRankingScope("SECTION");
                  markDirty();
                }}
                disabled={!canEdit}
                className="mt-1 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  Within each section
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Calculate a separate position for each section, such as Year 1 A, Year 1 B and Year 1 C.
                </span>
              </span>
            </label>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">
            This setting controls individual subject positions only. Overall term positions continue to follow the Term Ranking Policy above.
          </p>
        </section>

        {/* COMPONENTS */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <SectionHeading
            title="Scoring Components"
            description="Review the three scoring components and their contribution to the final result."
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-3 py-3 font-semibold">Component</th>
                  <th className="px-3 py-3 font-semibold">Type</th>
                  <th className="px-3 py-3 font-semibold">Maximum marks</th>
                  <th className="px-3 py-3 font-semibold">Weight (%)</th>
                </tr>
              </thead>

              <tbody>
                {components.map((component, index) => (
                  <tr
                    key={component.sequence}
                    className="border-b border-[var(--color-border)] last:border-0"
                  >
                    <td className="px-3 py-3">
                      <input
                        aria-label={`Component ${index + 1} name`}
                        value={component.name}
                        onChange={(event) =>
                          updateComponent(index, "name", event.target.value)
                        }
                        disabled={!canEdit}
                        maxLength={60}
                        className={`${inputClassName} min-w-[150px]`}
                      />
                    </td>

                    <td className="px-3 py-3">
                      <span className="inline-flex rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-2 text-[10px] font-bold text-[var(--color-text-muted)]">
                        {component.type}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <input
                        aria-label={`${component.name} maximum marks`}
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
                        disabled={!canEdit}
                        className={`${inputClassName} min-w-[130px]`}
                      />
                    </td>

                    <td className="px-3 py-3">
                      <input
                        aria-label={`${component.name} weight`}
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
                        disabled={!canEdit}
                        className={`${inputClassName} min-w-[130px]`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-col gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[var(--color-text)]">
                Total contribution
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                All component weights must add up to 100.00%.
              </p>
            </div>

            <div
              className={`text-lg font-bold tabular-nums ${
                totalWeightCents === 10000
                  ? "text-emerald-600"
                  : "text-amber-600"
              }`}
            >
              {totalWeight.toFixed(2)}%
            </div>
          </div>
        </section>

        {/* GRADE BANDS */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <SectionHeading
              title="Grading Scale"
              description="Edit each score range and explicitly classify it as Passing or Failing. This determines passed and failed subject totals."
            />

            {canEdit && (
              <button
                type="button"
                onClick={addGradeBand}
                disabled={gradeBands.length >= 30}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"
              >
                <Plus size={15} />
                Add grade band
              </button>
            )}
          </div>

          <Notice>
            The grading scale must cover 0.00%–100.00% continuously. The
            minimum and maximum score boundaries are checked before saving and
            activation.
          </Notice>

          {!canEdit && orderedGradeBands.some((band) => band.isPassing === null) && (
            <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-700 dark:text-amber-300">
              This active configuration contains grade bands without a pass/fail definition. It is read-only in the normal editor. Use the restricted pass/fail metadata repair endpoint for this exact term after the school approves the classifications. The repair only fills NULL values, keeps existing classifications and grade boundaries unchanged, and is blocked after subject or term results are published. Do not infer pass/fail from grade labels.
            </div>
          )}

          <div className="mt-5 space-y-3">
            {orderedGradeBands.map((band, index) => (
              <div
                key={band.id}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-border)] p-3 sm:grid-cols-2 lg:grid-cols-[0.55fr_0.85fr_0.85fr_1.15fr_0.9fr_auto] lg:items-end"
              >
                <div className="flex items-center gap-2 lg:pb-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--color-surface-muted)] text-xs font-bold text-[var(--color-text-muted)]">
                    {index + 1}
                  </span>

                  <span className="text-xs font-semibold text-[var(--color-text)]">
                    Grade {index + 1}
                  </span>
                </div>

                <div>
                  <label className={labelClassName}>
                    Minimum (%)
                  </label>

                  <input
                    aria-label={`Grade ${index + 1} minimum score`}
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
                    disabled={!canEdit}
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className={labelClassName}>
                    Maximum (%)
                  </label>

                  <input
                    aria-label={`Grade ${index + 1} maximum score`}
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
                    disabled={!canEdit}
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className={labelClassName}>
                    Grade and remark
                  </label>

                  <div className="grid grid-cols-[70px_1fr] gap-2">
                    <input
                      aria-label={`Grade ${index + 1} label`}
                      value={band.grade}
                      onChange={(event) =>
                        updateGradeBand(
                          band.id,
                          "grade",
                          event.target.value,
                        )
                      }
                      disabled={!canEdit}
                      maxLength={10}
                      placeholder="A"
                      className={inputClassName}
                    />

                    <input
                      aria-label={`Grade ${index + 1} remark`}
                      value={band.remark}
                      onChange={(event) =>
                        updateGradeBand(
                          band.id,
                          "remark",
                          event.target.value,
                        )
                      }
                      disabled={!canEdit}
                      maxLength={100}
                      placeholder="Excellent"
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
                    disabled={!canEdit}
                    className={inputClassName}
                  >
                    <option value="">Choose status</option>
                    <option value="PASS">Passing</option>
                    <option value="FAIL">Failing</option>
                  </select>
                </div>

                <div className="flex justify-end lg:pb-1">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeGradeBand(band.id)}
                      disabled={orderedGradeBands.length <= 2}
                      title="Remove grade band"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* VALIDATION */}
        {validationAttempted && validationErrors.length > 0 && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-red-600">
              <AlertCircle size={17} />
              Configuration validation
            </div>

            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-5 text-red-600">
              {validationErrors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {saveError && (
          <Notice variant="error">{saveError}</Notice>
        )}

        {activationError && (
          <Notice variant="error">{activationError}</Notice>
        )}

        {/* ACTIONS */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold text-[var(--color-text)]">
                Configuration management
              </p>

              <p className="mt-1 max-w-xl text-[11px] leading-5 text-[var(--color-text-muted)]">
                {canEdit
                  ? "Save your changes here, then use the status selector above to activate or archive this configuration."
                  : "This configuration is read-only. Use the status selector to archive it, or request a return to Draft if it has not been used by assessments or results."}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Link
                to="/results/grading-configurations"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
              >
                Back to list
              </Link>

              {canEdit && (
                <>
                  <button
                    type="submit"
                    disabled={
                      !isDirty ||
                      updateMutation.isPending ||
                      validationErrors.length > 0
                    }
                    onClick={() => setValidationAttempted(true)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updateMutation.isPending ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save changes
                  </button>

                </>
              )}
            </div>
          </div>

          {isDraft && isDirty && (
            <p className="mt-3 text-[11px] font-medium text-amber-600">
              You have unsaved changes. Save or discard them before changing the status.
            </p>
          )}
        </section>
      </form>

      {/* ACTIVATION CONFIRMATION */}
      {showActivationConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activate-configuration-title"
            className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:p-6"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600">
              <ShieldCheck size={23} />
            </div>

            <h2
              id="activate-configuration-title"
              className="mt-4 text-lg font-bold text-[var(--color-text)]"
            >
              Activate this configuration?
            </h2>

            <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">
              You are about to activate{" "}
              <strong className="text-[var(--color-text)]">
                {configuration.name}
              </strong>
              . It will become the active grading policy for{" "}
              <strong className="text-[var(--color-text)]">
                {configuration.term?.name ?? configuration.academicSession?.name}
              </strong>
              .
            </p>

            <Notice variant="warning">
              Active configurations are immutable. Another active
              configuration for the same academic scope must be archived
              before this one can be activated.
            </Notice>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowActivationConfirm(false)}
                disabled={activateMutation.isPending}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleActivate()}
                disabled={activateMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                {activateMutation.isPending ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Activating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} />
                    Confirm activation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RETURN TO DRAFT CONFIRMATION */}
      {showRevertToDraftConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="revert-to-draft-title"
            className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:p-6"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-400">
              <Undo2 size={23} />
            </div>

            <h2
              id="revert-to-draft-title"
              className="mt-4 text-lg font-bold text-[var(--color-text)]"
            >
              Return this configuration to Draft?
            </h2>

            <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">
              You are requesting to return <strong className="text-[var(--color-text)]">{configuration.name}</strong> to Draft. If approved, its grading rules will become editable again.
            </p>

            <Notice variant="warning">
              This is permitted only when no assessments, exam papers, saved component scores, subject results, term results or publication batches are linked to this configuration. The server checks these records before changing the status. No result data is deleted.
            </Notice>

            {statusError && (
              <div className="mt-4">
                <Notice variant="error">{statusError}</Notice>
              </div>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowRevertToDraftConfirm(false)}
                disabled={revertToDraftMutation.isPending}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleRevertToDraft()}
                disabled={revertToDraftMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                {revertToDraftMutation.isPending ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Checking and reverting...
                  </>
                ) : (
                  <>
                    <Undo2 size={15} />
                    Confirm return to Draft
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ARCHIVE CONFIRMATION */}
      {showArchiveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-configuration-title"
            className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:p-6"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-500/10 text-slate-600 dark:text-slate-300">
              <Archive size={23} />
            </div>

            <h2
              id="archive-configuration-title"
              className="mt-4 text-lg font-bold text-[var(--color-text)]"
            >
              Archive this configuration?
            </h2>

            <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">
              You are about to archive{" "}
              <strong className="text-[var(--color-text)]">
                {configuration.name}
              </strong>
              . It will no longer be available as the active grading policy.
            </p>

            <Notice variant="warning">
              Archiving is a one-way lifecycle action. The configuration and its
              historical links remain available for reference, but it cannot be
              reactivated. Create a new draft if you need a revised policy.
            </Notice>

            {statusError && (
              <div className="mt-4">
                <Notice variant="error">{statusError}</Notice>
              </div>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowArchiveConfirm(false)}
                disabled={archiveMutation.isPending}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleArchive()}
                disabled={archiveMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-700 px-4 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                {archiveMutation.isPending ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Archiving...
                  </>
                ) : (
                  <>
                    <Archive size={15} />
                    Confirm archive
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
