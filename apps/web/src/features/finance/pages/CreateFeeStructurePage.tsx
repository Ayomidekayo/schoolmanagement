import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  GraduationCap,
  Loader2,
  Plus,
  ReceiptText,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";

import {
  createFeeCategory,
  createFeeItem,
  createFeeStructure,
  getFeeCategories,
  getFeeItems,
  previewFeeStructure,
  publishFeeStructure,
  updateFeeCategory,
  updateFeeItem,
} from "../api/finance.api";
import { getAcademicClassesForFinance } from "../api/academic-targets.api";
import type {
  CreateFeeStructureInput,
  FeeCategory,
  FeeItem,
  FeeStructurePreview,
} from "../types/finance.types";
import type { AcademicClassOption } from "../api/academic-targets.api";
import { formatMoney, getErrorMessage } from "../utils/finance.utils";
import { useAcademicContext } from "../../academic-context/AcademicContextProvider";

interface StarterFeeDefinition {
  code: string;
  name: string;
  categoryCode: string;
  categoryName: string;
  categoryDescription: string;
  billingFrequency: "PER_TERM" | "ONE_TIME";
  isMandatory: boolean;
  initiallyIncluded: boolean;
  description: string;
}

interface FeeLineDraft extends StarterFeeDefinition {
  feeItemId: string | null;
  amount: string;
  selected: boolean;
  source: "starter" | "catalogue";
}

interface ContextSessionLike {
  campusId?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

const STARTER_FEES: StarterFeeDefinition[] = [
  {
    code: "SCHOOL_FEES",
    name: "School Fees",
    categoryCode: "TUITION",
    categoryName: "Tuition & School Fees",
    categoryDescription: "Core tuition and school attendance charges.",
    billingFrequency: "PER_TERM",
    isMandatory: true,
    initiallyIncluded: true,
    description: "School tuition for the selected academic period.",
  },
  {
    code: "EXAMINATION_FEE",
    name: "Examination Fee",
    categoryCode: "ASSESSMENT",
    categoryName: "Academic & Assessment",
    categoryDescription: "Examination, assessment and academic reporting charges.",
    billingFrequency: "PER_TERM",
    isMandatory: true,
    initiallyIncluded: true,
    description: "Examination and assessment charge for the selected period.",
  },
  {
    code: "REPORT_CARD_FEE",
    name: "Report Card Fee",
    categoryCode: "ASSESSMENT",
    categoryName: "Academic & Assessment",
    categoryDescription: "Examination, assessment and academic reporting charges.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: true,
    description: "Report card preparation and processing.",
  },
  {
    code: "PTA_LEVY",
    name: "PTA Levy",
    categoryCode: "ADMINISTRATION",
    categoryName: "Administration & Levies",
    categoryDescription: "School administration, development and association levies.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: true,
    description: "Parent-teacher association levy.",
  },
  {
    code: "DEVELOPMENT_LEVY",
    name: "Development Levy",
    categoryCode: "ADMINISTRATION",
    categoryName: "Administration & Levies",
    categoryDescription: "School administration, development and association levies.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: true,
    description: "School development and improvement levy.",
  },
  {
    code: "WEDNESDAY_ACTIVITIES",
    name: "Wednesday Activities Fee",
    categoryCode: "ACTIVITIES",
    categoryName: "Activities & Student Services",
    categoryDescription: "Co-curricular activities, clubs and student services.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: true,
    description: "Wednesday activities and co-curricular programme.",
  },
  {
    code: "ADMISSION_FEE",
    name: "Admission / Entrance Fee",
    categoryCode: "ADMISSIONS",
    categoryName: "Admissions",
    categoryDescription: "Application, entrance and admission charges.",
    billingFrequency: "ONE_TIME",
    isMandatory: false,
    initiallyIncluded: false,
    description: "One-time admission or entrance charge.",
  },
  {
    code: "LEARNING_MATERIALS",
    name: "Books & Learning Materials",
    categoryCode: "STUDENT_SERVICES",
    categoryName: "Student Services",
    categoryDescription: "Learning materials, uniforms and other student services.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: false,
    description: "Books, workbooks and learning materials.",
  },
  {
    code: "ICT_FEE",
    name: "ICT / Computer Fee",
    categoryCode: "STUDENT_SERVICES",
    categoryName: "Student Services",
    categoryDescription: "Learning materials, uniforms and other student services.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: false,
    description: "ICT, computer laboratory and digital learning access.",
  },
  {
    code: "TRANSPORT_FEE",
    name: "Transport Fee",
    categoryCode: "TRANSPORT",
    categoryName: "Transport",
    categoryDescription: "School transportation services.",
    billingFrequency: "PER_TERM",
    isMandatory: false,
    initiallyIncluded: false,
    description: "School transport for the selected academic period.",
  },
  {
    code: "UNIFORM_FEE",
    name: "Uniform Fee",
    categoryCode: "STUDENT_SERVICES",
    categoryName: "Student Services",
    categoryDescription: "Learning materials, uniforms and other student services.",
    billingFrequency: "ONE_TIME",
    isMandatory: false,
    initiallyIncluded: false,
    description: "School uniform and related clothing items.",
  },
];

function normaliseCode(value: string) {
  return value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
}

function toIsoDate(value?: string | Date | null, endOfDay = false): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (endOfDay) date.setHours(23, 59, 59, 999);
  else date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

function makeLine(definition: StarterFeeDefinition, existing?: FeeItem): FeeLineDraft {
  const defaultAmount = existing?.defaultAmount && Number(existing.defaultAmount) > 0
    ? existing.defaultAmount
    : "";

  return {
    ...definition,
    feeItemId: existing?.id ?? null,
    amount: defaultAmount,
    selected: definition.initiallyIncluded,
    source: "starter",
  };
}

function getGeneratedStructureCode(sessionName: string, termName: string) {
  const base = `FEES_${normaliseCode(sessionName)}_${normaliseCode(termName)}`.slice(0, 30);
  const suffix = Date.now().toString(36).toUpperCase();
  return `${base}_${suffix}`.slice(0, 40);
}

export default function CreateFeeStructurePage() {
  const navigate = useNavigate();
  const {
    academicSessionId,
    termId,
    selectedSession,
    selectedTerm,
    hasCompleteContext,
    isLoadingSessions,
    isLoadingTerms,
    isHistorical,
  } = useAcademicContext();

  const [feeCategories, setFeeCategories] = useState<FeeCategory[]>([]);
  const [feeItems, setFeeItems] = useState<FeeItem[]>([]);
  const [classes, setClasses] = useState<AcademicClassOption[]>([]);
  const [lines, setLines] = useState<FeeLineDraft[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [scope, setScope] = useState<"SCHOOL" | "CLASSES">("SCHOOL");
  const [name, setName] = useState("");
  const [catalogueItemToAdd, setCatalogueItemToAdd] = useState("");
  const [loading, setLoading] = useState(true);
  const [classesLoading, setClassesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [draftId, setDraftId] = useState<string | null>(null);
  const [preview, setPreview] = useState<FeeStructurePreview | null>(null);

  const sessionName = selectedSession?.name ?? "";
  const termName = selectedTerm?.name ?? "";
  const selectedSessionMeta = selectedSession as unknown as ContextSessionLike | null;
  const selectedTermMeta = selectedTerm as unknown as { startDate?: string | Date | null; endDate?: string | Date | null } | null;
  const contextCampusId = selectedSessionMeta?.campusId ?? null;

  const generatedName = useMemo(() => {
    if (!sessionName || !termName) return "School Fees";
    return `${sessionName} — ${termName} Fees`;
  }, [sessionName, termName]);

  useEffect(() => {
    if (!name.trim() || name === "School Fees") setName(generatedName);
  }, [generatedName, name]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      getFeeCategories({ page: 1, pageSize: 100 }),
      getFeeItems({ page: 1, pageSize: 100 }),
    ])
      .then(([categoryResult, itemResult]) => {
        if (!active) return;
        setFeeCategories(categoryResult.items);
        setFeeItems(itemResult.items);
        const itemsByCode = new Map(
          itemResult.items
            .filter((item) => item.isActive)
            .map((item) => [normaliseCode(item.code), item]),
        );
        setLines(
          STARTER_FEES
            .filter((item) => item.initiallyIncluded)
            .map((item) => makeLine(item, itemsByCode.get(item.code))),
        );
      })
      .catch((loadError) => {
        if (active) setError(getErrorMessage(loadError, "Unable to load the fee catalogue."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hasCompleteContext || !academicSessionId || !termId) {
      setClasses([]);
      setSelectedClassIds([]);
      return;
    }

    let active = true;
    setClassesLoading(true);
    getAcademicClassesForFinance({
      academicSessionId,
      termId,
      campusId: contextCampusId,
    })
      .then((result) => {
        if (active) setClasses(result);
      })
      .catch((loadError) => {
        if (active) {
          setClasses([]);
          setError(getErrorMessage(loadError, "Unable to load the classes for this academic period."));
        }
      })
      .finally(() => {
        if (active) setClassesLoading(false);
      });

    return () => { active = false; };
  }, [academicSessionId, termId, contextCampusId, hasCompleteContext]);

  const selectedLines = useMemo(() => lines.filter((line) => line.selected), [lines]);
  const availableCatalogueItems = useMemo(
    () => feeItems.filter((item) => item.isActive && !lines.some((line) => line.feeItemId === item.id)),
    [feeItems, lines],
  );
  const missingPrices = selectedLines.filter((line) => !line.amount.trim() || !Number.isFinite(Number(line.amount)) || Number(line.amount) < 0);
  const contextReady = hasCompleteContext && Boolean(academicSessionId) && Boolean(termId);
  const canCreate = contextReady && !isHistorical && selectedLines.length > 0 && missingPrices.length === 0 &&
    (scope === "SCHOOL" || selectedClassIds.length > 0) && !loading && !saving;

  function updateLine(code: string, patch: Partial<FeeLineDraft>) {
    setLines((current) => current.map((line) => line.code === code ? { ...line, ...patch } : line));
  }

  function removeLine(code: string) {
    setLines((current) => current.filter((line) => line.code !== code));
  }

  function addSuggestedFee(code: string) {
    const definition = STARTER_FEES.find((item) => item.code === code);
    if (!definition || lines.some((line) => line.code === definition.code)) return;
    const existing = feeItems.find((item) => normaliseCode(item.code) === definition.code);
    setLines((current) => [...current, { ...makeLine(definition, existing), selected: true }]);
  }

  function addCatalogueItem(itemId: string) {
    const item = feeItems.find((candidate) => candidate.id === itemId);
    if (!item || lines.some((line) => line.feeItemId === item.id)) return;
    const definition: StarterFeeDefinition = {
      code: normaliseCode(item.code),
      name: item.name,
      categoryCode: normaliseCode(item.category?.code ?? "OTHER"),
      categoryName: item.category?.name ?? "Other fees",
      categoryDescription: item.category?.name ?? "Other fee items.",
      billingFrequency: item.billingFrequency === "ONE_TIME" ? "ONE_TIME" : "PER_TERM",
      isMandatory: item.isMandatory,
      initiallyIncluded: true,
      description: item.description ?? item.name,
    };
    setLines((current) => [...current, { ...makeLine(definition, item), selected: true, source: "catalogue" }]);
    setCatalogueItemToAdd("");
  }

  function toggleClass(classId: string) {
    setSelectedClassIds((current) => current.includes(classId)
      ? current.filter((id) => id !== classId)
      : [...current, classId]);
  }

  async function ensureCategory(
    definition: FeeLineDraft,
    categoryCache: Map<string, FeeCategory>,
  ): Promise<FeeCategory> {
    let category = categoryCache.get(definition.categoryCode) ??
      feeCategories.find((item) => normaliseCode(item.code) === definition.categoryCode);
    if (category) {
      if (!category.isActive) {
        const reactivated = await updateFeeCategory(category.id, { isActive: true });
        category = reactivated ?? { ...category, isActive: true };
      }
      categoryCache.set(definition.categoryCode, category);
      return category;
    }

    const created = await createFeeCategory({
      name: definition.categoryName,
      code: definition.categoryCode,
      description: definition.categoryDescription,
      sortOrder: feeCategories.length + categoryCache.size + 1,
    });
    categoryCache.set(definition.categoryCode, created);
    setFeeCategories((current) => current.some((item) => item.id === created.id) ? current : [...current, created]);
    return created;
  }

  async function ensureFeeItem(
    line: FeeLineDraft,
    categoryCache: Map<string, FeeCategory>,
  ): Promise<string> {
    if (line.feeItemId) return line.feeItemId;

    const existing = feeItems.find((item) => normaliseCode(item.code) === line.code);
    if (existing) {
      if (!existing.isActive) await updateFeeItem(existing.id, { isActive: true });
      return existing.id;
    }

    const category = await ensureCategory(line, categoryCache);
    const created = await createFeeItem({
      categoryId: category.id,
      name: line.name,
      code: line.code,
      description: line.description,
      defaultAmount: line.amount.trim(),
      billingFrequency: line.billingFrequency,
      billingParty: "STUDENT",
      isMandatory: line.isMandatory,
      isRefundable: false,
      allowDiscount: true,
    });
    setFeeItems((current) => [...current, created]);
    return created.id;
  }

  function dateFromContext(value?: string | Date | null, endOfDay = false) {
    return toIsoDate(value, endOfDay);
  }

  async function handleCreateDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!contextReady) {
      setError("The current academic session and period are not fully selected. Please use the Academic Context selector in your workspace header.");
      return;
    }
    if (isHistorical) {
      setError("Historical academic periods are read-only. Switch to an active academic period to create a new fee structure.");
      return;
    }
    if (selectedLines.length === 0) {
      setError("Keep at least one fee in this structure.");
      return;
    }
    if (missingPrices.length > 0) {
      setError(`Enter an amount for: ${missingPrices.map((line) => line.name).join(", ")}.`);
      return;
    }
    if (scope === "CLASSES" && selectedClassIds.length === 0) {
      setError("Select at least one class, or choose the whole school.");
      return;
    }

    setSaving(true);
    let structureWasCreated = false;
    try {
      const resolvedLineIds: string[] = [];
      const categoryCache = new Map(
        feeCategories.map((category) => [normaliseCode(category.code), category]),
      );
      for (const line of selectedLines) {
        resolvedLineIds.push(await ensureFeeItem(line, categoryCache));
      }

      const contextCampus = contextCampusId || null;
      const payload: CreateFeeStructureInput = {
        name: name.trim() || generatedName,
        code: getGeneratedStructureCode(sessionName, termName),
        description: "Created using the school's guided fee setup.",
        academicSessionId,
        termId,
        campusId: contextCampus,
        effectiveFrom: dateFromContext(selectedTermMeta?.startDate),
        effectiveUntil: dateFromContext(selectedTermMeta?.endDate, true),
        targets: scope === "SCHOOL"
          ? []
          : selectedClassIds.map((classId) => ({ targetType: "CLASS" as const, classId })),
        lines: selectedLines.map((line, index) => ({
          feeItemId: resolvedLineIds[index],
          amount: line.amount.trim(),
          quantity: "1.000",
          isMandatory: line.isMandatory,
          description: line.description,
        })),
      };

      const created = await createFeeStructure(payload);
      structureWasCreated = true;
      setDraftId(created.id);
      const result = await previewFeeStructure(created.id);
      setPreview(result);
    } catch (saveError) {
      if (structureWasCreated) {
        setNotice("Your fee structure was saved as a draft, but its preview could not be loaded. You can open it from Fee Structures and review it there.");
      }
      setError(getErrorMessage(saveError, "Unable to create the fee structure."));
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    if (!draftId) return;
    setPublishing(true);
    setError("");
    try {
      await publishFeeStructure(draftId);
      navigate("/finance/fee-structures", {
        replace: true,
        state: { notice: "Fee structure published successfully." },
      });
    } catch (publishError) {
      setError(getErrorMessage(publishError, "Unable to publish this fee structure."));
    } finally {
      setPublishing(false);
    }
  }

  function keepAsDraft() {
    navigate("/finance/fee-structures", {
      replace: true,
      state: { notice: "Fee structure saved as a draft. You can review and publish it later." },
    });
  }

  const extraSuggestions = STARTER_FEES.filter(
    (item) => !item.initiallyIncluded && !lines.some((line) => line.code === item.code),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-24 sm:space-y-6">
      <div>
        <Link to="/finance/fee-structures" className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
          <ArrowLeft size={15} /> Fee structures
        </Link>
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <ReceiptText size={20} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">Set up school fees</h1>
            <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">Start with the common fees. Keep what applies, remove what does not, and enter your prices.</p>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <CircleHelp size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          {notice} <Link to="/finance/fee-structures" className="font-semibold underline">Open fee structures</Link>
        </div>
      )}

      {!contextReady ? (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7">
          <div className="mx-auto max-w-lg text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              {isLoadingSessions || isLoadingTerms ? <Loader2 className="animate-spin" /> : <GraduationCap size={22} />}
            </div>
            <h2 className="mt-4 text-lg font-bold text-[var(--color-text)]">
              {isLoadingSessions || isLoadingTerms ? "Loading your academic period" : "Academic period not selected"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
              {isLoadingSessions || isLoadingTerms
                ? "We are loading the session and period already configured for your school."
                : "Choose the active academic session and period from the Academic Context selector in your workspace header. We will use it automatically here."}
            </p>
            {!isLoadingSessions && !isLoadingTerms && (
              <Link to="/academics/sessions" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary-foreground)]">
                View academic sessions
              </Link>
            )}
          </div>
        </section>
      ) : (
        <>
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-subtle)]">Automatically selected academic period</p>
                <h2 className="mt-1 text-base font-bold text-[var(--color-text)] sm:text-lg">{sessionName} <span className="text-[var(--color-text-muted)]">·</span> {termName}</h2>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">Fees will be configured for this period. No academic IDs are required.</p>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 size={14} /> Current context
              </span>
            </div>
            {isHistorical && (
              <div className="mt-4 rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                This is a historical period. You can review its records, but new fee structures cannot be created for it.
              </div>
            )}
          </section>

          <form onSubmit={handleCreateDraft} className="space-y-5">
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-[var(--color-text)]">Who should these fees apply to?</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Choose the whole school or select the classes that share these prices.</p>
                </div>
                <Users size={19} className="shrink-0 text-[var(--color-text-muted)]" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => { setScope("SCHOOL"); setSelectedClassIds([]); }}
                  className={`rounded-xl border p-4 text-left transition ${scope === "SCHOOL" ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]"}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--color-text)]">Entire school</span>
                    {scope === "SCHOOL" && <CheckCircle2 size={17} className="text-[var(--color-primary)]" />}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">Use the same fee prices for all eligible students.</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScope("CLASSES")}
                  className={`rounded-xl border p-4 text-left transition ${scope === "CLASSES" ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]"}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--color-text)]">Specific classes</span>
                    {scope === "CLASSES" && <CheckCircle2 size={17} className="text-[var(--color-primary)]" />}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">Choose one or more classes with the same fee prices.</span>
                </button>
              </div>

              {scope === "CLASSES" && (
                <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[var(--color-text)]">Select classes</p>
                    <span className="text-xs text-[var(--color-text-muted)]">{selectedClassIds.length} selected</span>
                  </div>
                  {classesLoading ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><Loader2 size={17} className="animate-spin" /> Loading classes…</div>
                  ) : classes.length === 0 ? (
                    <div className="py-6 text-center">
                      <p className="text-sm font-medium text-[var(--color-text)]">No active classes found</p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">Create or activate classes in Academic Management first.</p>
                      <Link to="/classes" className="mt-3 inline-flex text-sm font-semibold text-[var(--color-primary)] hover:underline">Manage classes</Link>
                    </div>
                  ) : (
                    <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
                      {classes.map((academicClass) => {
                        const checked = selectedClassIds.includes(academicClass.id);
                        return (
                          <button
                            key={academicClass.id}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => toggleClass(academicClass.id)}
                            className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${checked ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50"}`}
                          >
                            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${checked ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white" : "border-[var(--color-border)] text-transparent"}`}>
                              {checked && <Check size={13} />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-[var(--color-text)]">{academicClass.name}</span>
                              {academicClass.level?.name && <span className="block truncate text-[11px] text-[var(--color-text-muted)]">{academicClass.level.name}</span>}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <p className="mt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">Class names come directly from your school's academic setup. Nigerian, British, American and custom templates are displayed using their own names.</p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-semibold text-[var(--color-text)]">Fee items</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">We have added common school charges to get you started. Enter prices and remove anything you do not use.</p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-primary)]"><Sparkles size={13} /> Starter suggestions</span>
              </div>

              {loading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--color-text-muted)]"><Loader2 size={17} className="animate-spin" /> Loading your fee items…</div>
              ) : (
                <div className="space-y-3">
                  {lines.map((line) => (
                    <div key={line.code} className={`rounded-xl border p-3 transition sm:p-4 ${line.selected ? "border-[var(--color-border)] bg-[var(--color-surface)]" : "border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 opacity-60"}`}>
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          aria-label={`${line.selected ? "Remove" : "Include"} ${line.name}`}
                          aria-pressed={line.selected}
                          onClick={() => line.selected ? removeLine(line.code) : updateLine(line.code, { selected: true })}
                          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border transition ${line.selected ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white" : "border-[var(--color-border)] bg-[var(--color-surface)] text-transparent"}`}
                        >
                          {line.selected ? <Check size={14} /> : <Plus size={14} />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[var(--color-text)]">{line.name}</p>
                            {line.isMandatory && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">Usually mandatory</span>}
                          </div>
                          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{line.categoryName}</p>
                        </div>
                        {line.selected && (
                          <button type="button" onClick={() => removeLine(line.code)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30" aria-label={`Remove ${line.name}`}>
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                      {line.selected && (
                        <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-end sm:pl-9">
                          <label className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                            <input type="checkbox" checked={line.isMandatory} onChange={(event) => updateLine(line.code, { isMandatory: event.target.checked })} className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)]" />
                            Required fee for applicable students
                          </label>
                          <label className="block">
                            <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text)]">Amount <span className="font-normal text-[var(--color-text-muted)]">(school currency)</span></span>
                            <input
                              type="number"
                              inputMode="decimal"
                              min="0"
                              step="0.01"
                              required
                              value={line.amount}
                              onChange={(event) => updateLine(line.code, { amount: event.target.value })}
                              placeholder="Enter price"
                              className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-right text-sm font-semibold text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {extraSuggestions.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-[var(--color-text-muted)]">Other common fees you can add</p>
                  <div className="flex flex-wrap gap-2">
                    {extraSuggestions.map((suggestion) => (
                      <button key={suggestion.code} type="button" onClick={() => addSuggestedFee(suggestion.code)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">
                        <Plus size={13} /> {suggestion.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {availableCatalogueItems.length > 0 && (
                <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                  <label className="mb-2 block text-xs font-semibold text-[var(--color-text)]">Add another fee from your catalogue</label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative min-w-0 flex-1">
                      <select value={catalogueItemToAdd} onChange={(event) => setCatalogueItemToAdd(event.target.value)} className="min-h-11 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 pr-9 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]">
                        <option value="">Choose an existing fee item</option>
                        {availableCatalogueItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                      <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    </div>
                    <button type="button" disabled={!catalogueItemToAdd} onClick={() => addCatalogueItem(catalogueItemToAdd)} className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:opacity-50">Add fee</button>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2 rounded-xl bg-[var(--color-surface-muted)] p-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">{selectedLines.length} fee items included</span>
                <Link to="/finance/fee-items" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">Manage fee catalogue</Link>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
              <label className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Fee structure name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} placeholder={generatedName} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
              <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">We've named this from your selected academic period. You can change the display name if needed.</p>
            </section>

            <div className="sticky bottom-3 z-20 flex flex-col-reverse gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-4">
              <Link to="/finance/fee-structures" className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]">Cancel</Link>
              <button type="submit" disabled={!canCreate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? <><Loader2 size={16} className="animate-spin" /> Preparing fee structure…</> : <>Review fees <ArrowLeft size={15} className="rotate-180" /></>}
              </button>
            </div>
          </form>
        </>
      )}

      {preview && draftId && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) keepAsDraft(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="fee-review-title" className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 size={12} /> Draft ready for review</span>
                <h2 id="fee-review-title" className="mt-3 text-lg font-bold text-[var(--color-text)]">Review fee structure</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">Check the estimated charges before making them active.</p>
              </div>
              <button type="button" onClick={keepAsDraft} aria-label="Close review" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-[var(--color-surface-muted)]"><X size={18} /></button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[var(--color-surface-muted)] p-3"><p className="text-[11px] text-[var(--color-text-muted)]">Eligible students</p><p className="mt-1 text-xl font-bold text-[var(--color-text)]">{preview.studentCount.toLocaleString()}</p></div>
              <div className="rounded-xl bg-[var(--color-surface-muted)] p-3"><p className="text-[11px] text-[var(--color-text-muted)]">Per student</p><p className="mt-1 text-base font-bold text-[var(--color-text)]">{formatMoney(preview.perStudentTotal, preview.currencyCode)}</p></div>
              <div className="col-span-2 rounded-xl bg-[var(--color-primary-soft)] p-3 sm:col-span-1"><p className="text-[11px] text-[var(--color-primary)]">Estimated total</p><p className="mt-1 text-base font-bold text-[var(--color-primary)]">{formatMoney(preview.estimatedTotal, preview.currencyCode)}</p></div>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-[var(--color-border)]">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 bg-[var(--color-surface-muted)] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]"><span>Fee item</span><span>Amount</span></div>
              <div className="divide-y divide-[var(--color-border)]">
                {preview.lines.map((line) => (
                  <div key={line.feeItemId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-3 py-3 text-sm">
                    <span className="min-w-0"><span className="block font-medium text-[var(--color-text)]">{line.name}</span><span className="text-[11px] text-[var(--color-text-muted)]">{line.mandatory ? "Required" : "Optional"}</span></span>
                    <span className="font-semibold tabular-nums text-[var(--color-text)]">{formatMoney(line.lineTotal, preview.currencyCode)}</span>
                  </div>
                ))}
              </div>
            </div>

            {preview.targets.length > 0 && (
              <div className="mt-4"><p className="mb-2 text-xs font-semibold text-[var(--color-text-muted)]">Applies to</p><div className="flex flex-wrap gap-2">{preview.targets.map((target, index) => <span key={`${target.targetType}-${target.targetName}-${index}`} className="rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs text-[var(--color-text)]">{target.targetName}</span>)}</div></div>
            )}
            <p className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs leading-5 text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">{preview.note}</p>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={keepAsDraft} className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)]">Keep as draft</button>
              <button type="button" onClick={() => void handlePublish()} disabled={publishing} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:opacity-60">
                {publishing ? <><Loader2 size={15} className="animate-spin" /> Publishing…</> : <><CheckCircle2 size={16} /> Publish fee structure</>}
              </button>
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
          </section>
        </div>
      )}
    </div>
  );
}
