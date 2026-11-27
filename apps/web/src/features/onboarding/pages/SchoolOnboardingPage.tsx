



import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Layers3,
  Loader2,
  Plus,
  School,
  Sparkles,
  Globe2,
  Trash2,
  Users,
} from "lucide-react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";



import type {
  AcademicTemplate,
  CompleteSchoolOnboardingInput,
  SchoolType,
  EducationSystem,
  OnboardingProgramInput,
} from "../types/onboarding.types";
import { useAcademicTemplates, useCompleteSchoolOnboarding } from "../hook/useOnboarding";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

const steps = [
  {
    number: 1,
    title: "School profile",
    description: "Tell us what type of school you operate",
  },
  {
    number: 2,
    title: "Academic structure",
    description: "Choose a compatible template",
  },
  {
    number: 3,
    title: "Review structure",
    description: "Review your academic setup",
  },
  {
    number: 4,
    title: "Departments",
    description: "Configure academic pathways",
  },
  {
    number: 5,
    title: "Academic session",
    description: "Configure your current session",
  },
  {
    number: 6,
    title: "Confirm setup",
    description: "Review and finish",
  },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);

  const [schoolType, setSchoolType] =
    useState<SchoolType | "">("");

  const [educationSystem, setEducationSystem] =
    useState<EducationSystem | "">("");

  const [selectedTemplateCode, setSelectedTemplateCode] =
    useState<string>("");

  const [sessionName, setSessionName] =
    useState("");

  const [sessionStartDate, setSessionStartDate] =
    useState("");

  const [sessionEndDate, setSessionEndDate] =
    useState("");

  const [currentTermCode, setCurrentTermCode] =
    useState("");

  const [programEnabled, setProgramEnabled] =
    useState(false);

  const [programLabel, setProgramLabel] =
    useState("Department");

  const [programs, setPrograms] =
    useState<OnboardingProgramInput[]>([]);

  const {
    data: templates = [],
    isLoading: templatesLoading,
    isError: templatesError,
    refetch: refetchTemplates,
  } = useAcademicTemplates({
    schoolType: schoolType || undefined,
    educationSystem: educationSystem || undefined,
  });

  const onboardingMutation =
    useCompleteSchoolOnboarding();

  const selectedTemplate = useMemo(
    () =>
      templates.find(
        (template) =>
          template.code ===
          selectedTemplateCode,
      ),
    [
      templates,
      selectedTemplateCode,
    ],
  );

  const levelCount =
    selectedTemplate?.levels.length ?? 0;

  const classCount =
    selectedTemplate?.levels.reduce(
      (total, level) =>
        total + level.classes.length,
      0,
    ) ?? 0;

  const sectionCount =
    selectedTemplate?.levels.reduce(
      (total, level) =>
        total +
        level.classes.reduce(
          (classTotal, academicClass) =>
            classTotal +
            academicClass.sections.length,
          0,
        ),
      0,
    ) ?? 0;

  const termCount =
    selectedTemplate?.terms.length ?? 0;

  function handleSchoolTypeChange(value: SchoolType) {
    setSchoolType(value);
    setSelectedTemplateCode("");
    setPrograms([]);
    setCurrentTermCode("");
  }

  function handleEducationSystemChange(value: EducationSystem) {
    setEducationSystem(value);
    setSelectedTemplateCode("");
    setPrograms([]);
    setCurrentTermCode("");
  }

  function handleSelectTemplate(
    template: AcademicTemplate,
  ) {
    const templateChanged =
      selectedTemplateCode !== template.code;

    setSelectedTemplateCode(template.code);

    if (templateChanged) {
      const suggestions = (template.programs ?? []).map(
        (program) => ({
          name: program.name,
          code: program.code,
          classCodes: [...(program.classCodes ?? [])],
        }),
      );

      // Start with the template suggestions. Schools can edit these
      // without changing the global academic template.
      setPrograms(suggestions);
      setProgramEnabled(suggestions.length > 0);
      setProgramLabel("Department");

      setCurrentTermCode((currentCode) =>
        template.terms.some((term) => term.code === currentCode)
          ? currentCode
          : template.terms[0]?.code ?? "",
      );
    } else if (!currentTermCode && template.terms[0]) {
      setCurrentTermCode(template.terms[0].code);
    }
  }

  function getDepartmentConfigurationError(): string | null {
    if (!programEnabled) {
      return null;
    }

    if (programLabel.trim().length < 2 || programLabel.trim().length > 40) {
      return "Enter a terminology label between 2 and 40 characters.";
    }

    if (programs.length === 0) {
      return `Add at least one ${programLabel.toLowerCase()} or turn off ${programLabel.toLowerCase()}s.`;
    }

    const names = new Set<string>();
    const codes = new Set<string>();

    for (const [index, program] of programs.entries()) {
      const name = program.name.trim();
      const code = program.code.trim();

      if (name.length < 2 || name.length > 80) {
        return `Enter a valid name for ${programLabel.toLowerCase()} ${index + 1} (2–80 characters).`;
      }

      if (!/^[A-Za-z0-9_-]{2,30}$/.test(code)) {
        return `Enter a valid code for ${name}. Use 2–30 letters, numbers, hyphens or underscores.`;
      }

      if (program.classCodes.length === 0) {
        return `Select at least one class for ${name}.`;
      }

      const normalizedName = name.toLowerCase();
      const normalizedCode = code.toLowerCase();

      if (names.has(normalizedName)) {
        return `The ${programLabel.toLowerCase()} name "${name}" is duplicated.`;
      }

      if (codes.has(normalizedCode)) {
        return `The ${programLabel.toLowerCase()} code "${code}" is duplicated.`;
      }

      names.add(normalizedName);
      codes.add(normalizedCode);
    }

    return null;
  }

  function goNext() {
    if (step === 1) {
      if (!schoolType || !educationSystem) {
        return;
      }

      setStep(2);
      return;
    }

    if (step === 2) {
      if (!selectedTemplate) {
        return;
      }

      setStep(3);
      return;
    }

    if (step === 3) {
      setStep(4);
      return;
    }

    if (step === 4) {
      const departmentError = getDepartmentConfigurationError();

      if (departmentError) {
        toast.error("Check your department setup", {
          description: departmentError,
        });
        return;
      }

      setStep(5);
      return;
    }

    if (step === 5) {
      if (!sessionName.trim() || !currentTermCode) {
        return;
      }

      if (
        sessionStartDate &&
        sessionEndDate &&
        new Date(sessionEndDate) <= new Date(sessionStartDate)
      ) {
        toast.error("Invalid session dates", {
          description: "The session end date must be after the start date.",
        });
        return;
      }

      setStep(6);
    }
  }

  function goBack() {
    if (step === 1) {
      return;
    }

    setStep((current) =>
      (current - 1) as Step,
    );
  }

  async function handleComplete() {
    if (
      !selectedTemplate ||
      !schoolType ||
      !educationSystem ||
      onboardingMutation.isPending
    ) {
      return;
    }

    const departmentError = getDepartmentConfigurationError();

    if (departmentError) {
      toast.error("Check your department setup", {
        description: departmentError,
      });
      setStep(4);
      return;
    }

    const payload: CompleteSchoolOnboardingInput = {
      schoolType,
      educationSystem,
      templateCode: selectedTemplate.code,
      sessionName: sessionName.trim(),
      sessionStartDate: sessionStartDate || undefined,
      sessionEndDate: sessionEndDate || undefined,
      currentTermCode,
      programEnabled,
      programLabel: programLabel.trim() || "Department",
      programs: programEnabled
        ? programs.map((program) => ({
            name: program.name.trim(),
            code: program.code.trim().toUpperCase(),
            ...(program.description?.trim()
              ? { description: program.description.trim() }
              : {}),
            classCodes: program.classCodes.map((code) => code.trim().toUpperCase()),
          }))
        : [],
    };

    try {
      await onboardingMutation.mutateAsync(payload);

      toast.success("School setup completed", {
        description:
          "Your academic structure is ready. Welcome to SchoolOS!",
        duration: 4500,
      });

     navigate("/complete-school-profile", {
        replace: true,
      });
    } catch (error) {
      toast.error("Unable to complete setup", {
        description:
          error instanceof Error
            ? error.message
            : "We couldn't complete your school setup. Please try again.",
        duration: 5000,
      });
    }
  }

  if (step >= 2 && templatesLoading) {
    return (
      <OnboardingLoading />
    );
  }

  if (step >= 2 && templatesError) {
    return (
      <OnboardingError
        onRetry={() =>
          refetchTemplates()
        }
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[var(--color-primary)]/5 blur-3xl" />

        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[var(--color-primary)]/5 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/20">
              <School className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[var(--color-primary)]">
                SchoolOS
              </p>

              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                School setup
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" />
            Setup takes just a few minutes
          </div>
        </header>

        {/* Main */}
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Setup progress
              </p>

              <div className="space-y-1">
                {steps.map(
                  (item, index) => {
                    const completed =
                      step > item.number;

                    const active =
                      step ===
                      item.number;

                    return (
                      <div
                        key={
                          item.number
                        }
                        className="relative"
                      >
                        {index <
                          steps.length -
                            1 && (
                          <div
                            className={`absolute left-[18px] top-10 h-10 w-px ${
                              completed
                                ? "bg-[var(--color-primary)]"
                                : "bg-slate-200 dark:bg-slate-700"
                            }`}
                          />
                        )}

                        <div className="flex gap-3 py-3">
                          <div
                            className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                              completed
                                ? "bg-[var(--color-primary)] text-white"
                                : active
                                  ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary)]/20"
                                  : "border border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900"
                            }`}
                          >
                            {completed ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              item.number
                            )}
                          </div>

                          <div className="min-w-0 pt-0.5">
                            <p
                              className={`text-sm font-semibold ${
                                active ||
                                completed
                                  ? "text-slate-900 dark:text-white"
                                  : "text-slate-400"
                              }`}
                            >
                              {
                                item.title
                              }
                            </p>

                            <p className="mt-0.5 text-xs leading-5 text-slate-400">
                              {
                                item.description
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <div className="flex gap-3">
                  <div className="mt-0.5 text-[var(--color-primary)]">
                    <Sparkles className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      You're in control
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      Templates provide a
                      starting point. You can
                      customize your academic
                      structure later.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Content */}
          <main className="min-w-0">
            {/* Mobile stepper */}
            <div className="mb-5 lg:hidden">
              <div className="flex items-center justify-between">
                {steps.map(
                  (item, index) => {
                    const completed =
                      step > item.number;

                    const active =
                      step ===
                      item.number;

                    return (
                      <div
                        key={
                          item.number
                        }
                        className="flex flex-1 items-center last:flex-none"
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            completed ||
                            active
                              ? "bg-[var(--color-primary)] text-white"
                              : "border border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900"
                          }`}
                        >
                          {completed ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            item.number
                          )}
                        </div>

                        {index <
                          steps.length -
                            1 && (
                          <div
                            className={`mx-2 h-px flex-1 ${
                              completed
                                ? "bg-[var(--color-primary)]"
                                : "bg-slate-200 dark:bg-slate-700"
                            }`}
                          />
                        )}
                      </div>
                    );
                  },
                )}
              </div>

              <div className="mt-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {
                    steps[
                      step - 1
                    ].title
                  }
                </p>

                <p className="text-xs text-slate-500">
                  {
                    steps[
                      step - 1
                    ].description
                  }
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {/* Step 1: School profile */}
              {step === 1 && (
                <SchoolProfileStep
                  schoolType={schoolType}
                  educationSystem={educationSystem}
                  onSchoolTypeChange={handleSchoolTypeChange}
                  onEducationSystemChange={handleEducationSystemChange}
                />
              )}

              {/* Step 2: Matching academic templates */}
              {step === 2 && (
                <TemplateStep
                  templates={templates}
                  selectedTemplateCode={selectedTemplateCode}
                  onSelect={handleSelectTemplate}
                  schoolType={schoolType}
                  educationSystem={educationSystem}
                  loading={templatesLoading}
                />
              )}

              {/* Step 3: Review structure */}
              {step === 3 && selectedTemplate && (
                <ReviewStep
                  template={selectedTemplate}
                  levelCount={levelCount}
                  classCount={classCount}
                  sectionCount={sectionCount}
                  termCount={termCount}
                />
              )}

              {/* Step 4: Departments / programmes */}
              {step === 4 && selectedTemplate && (
                <DepartmentSetupStep
                  template={selectedTemplate}
                  enabled={programEnabled}
                  label={programLabel}
                  programs={programs}
                  onEnabledChange={setProgramEnabled}
                  onLabelChange={setProgramLabel}
                  onProgramsChange={setPrograms}
                />
              )}

              {/* Step 5: Academic session */}
              {step === 5 && selectedTemplate && (
                <SessionStep
                  template={selectedTemplate}
                  sessionName={sessionName}
                  sessionStartDate={sessionStartDate}
                  sessionEndDate={sessionEndDate}
                  currentTermCode={currentTermCode}
                  onSessionNameChange={setSessionName}
                  onStartDateChange={setSessionStartDate}
                  onEndDateChange={setSessionEndDate}
                  onTermChange={setCurrentTermCode}
                />
              )}

              {/* Step 6: Confirmation */}
              {step === 6 && selectedTemplate && schoolType && educationSystem && (
                <ConfirmStep
                  template={selectedTemplate}
                  schoolType={schoolType}
                  educationSystem={educationSystem}
                  sessionName={sessionName}
                  sessionStartDate={sessionStartDate}
                  sessionEndDate={sessionEndDate}
                  currentTermCode={currentTermCode}
                  levelCount={levelCount}
                  classCount={classCount}
                  sectionCount={sectionCount}
                  termCount={termCount}
                  programEnabled={programEnabled}
                  programLabel={programLabel}
                  programs={programs}
                />
              )}

              {/* Footer */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-slate-800">
                <button
                  type="button"
                  onClick={
                    goBack
                  }
                  disabled={
                    step === 1 ||
                    onboardingMutation.isPending
                  }
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={
                      (step === 1 && (!schoolType || !educationSystem)) ||
                      (step === 2 && !selectedTemplate) ||
                      (step === 4 && programEnabled && programs.length === 0) ||
                      (step === 5 &&
                        (!sessionName.trim() ||
                          !currentTermCode ||
                          Boolean(
                            sessionStartDate &&
                            sessionEndDate &&
                            new Date(sessionEndDate) <= new Date(sessionStartDate),
                          )))
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-lg shadow-[var(--color-primary)]/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={
                      handleComplete
                    }
                    disabled={
                      onboardingMutation.isPending
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-lg shadow-[var(--color-primary)]/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {onboardingMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Setting up school...
                      </>
                    ) : (
                      <>
                        Complete setup
                        <CheckCircle2 className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   SCHOOL PROFILE STEP
====================================================== */

const schoolTypeOptions: Array<{ value: SchoolType; label: string; description: string }> = [
  { value: "EARLY_YEARS", label: "Early Years only", description: "Nursery, preschool or early childhood education." },
  { value: "PRIMARY", label: "Primary only", description: "A school that provides primary education only." },
  { value: "SECONDARY", label: "Secondary only", description: "A school that provides junior and/or senior secondary education." },
  { value: "NURSERY_PRIMARY", label: "Nursery and Primary", description: "Early years and primary education." },
  { value: "PRIMARY_SECONDARY", label: "Primary and Secondary", description: "Primary through secondary education." },
  { value: "NURSERY_PRIMARY_SECONDARY", label: "Nursery, Primary and Secondary", description: "A school covering all three major stages." },
  { value: "OTHER", label: "Other / Specialised", description: "A different school structure or specialist institution." },
];

const educationSystemOptions: Array<{ value: EducationSystem; label: string; description: string }> = [
  { value: "NIGERIAN", label: "Nigerian", description: "Nigerian education system." },
  { value: "BRITISH", label: "British", description: "British / UK education system." },
  { value: "AMERICAN", label: "American", description: "US education system." },
  { value: "OTHER", label: "Other", description: "Another education system." },
];

function schoolTypeLabel(value: SchoolType): string {
  return schoolTypeOptions.find((option) => option.value === value)?.label ?? value;
}

function educationSystemLabel(value: EducationSystem): string {
  return educationSystemOptions.find((option) => option.value === value)?.label ?? value;
}

interface SchoolProfileStepProps {
  schoolType: SchoolType | "";
  educationSystem: EducationSystem | "";
  onSchoolTypeChange: (value: SchoolType) => void;
  onEducationSystemChange: (value: EducationSystem) => void;
}

function SchoolProfileStep({
  schoolType,
  educationSystem,
  onSchoolTypeChange,
  onEducationSystemChange,
}: SchoolProfileStepProps) {
  return (
    <section className="p-5 sm:p-8 lg:p-10">
      <StepHeader
        eyebrow="Step 1"
        icon={<School className="h-5 w-5" />}
        title="Tell us about your school"
        description="We will use this information to find academic structures that fit the stages your school offers and the education system it follows."
      />

      <div className="mt-8">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Which levels does your school offer?</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Choose the combination that best describes your school.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {schoolTypeOptions.map((option) => {
            const selected = schoolType === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onSchoolTypeChange(option.value)}
                className={`rounded-2xl border p-4 text-left transition ${selected
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/[0.05] ring-1 ring-[var(--color-primary)]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{option.label}</span>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />}
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{option.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Which education system do you follow?</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">This helps us return compatible academic templates.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {educationSystemOptions.map((option) => {
            const selected = educationSystem === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onEducationSystemChange(option.value)}
                className={`rounded-2xl border p-4 text-left transition ${selected
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)]/[0.05] ring-1 ring-[var(--color-primary)]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{option.label}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />}
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{option.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-950/20">
        <div className="flex gap-3">
          <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <p className="text-xs leading-5 text-blue-800 dark:text-blue-300">
            You can configure curriculum details and school-specific terminology later. At this stage, SchoolOS uses the school type and education system to find compatible templates.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ======================================================
   TEMPLATE STEP
====================================================== */

interface TemplateStepProps {
  templates: AcademicTemplate[];
  selectedTemplateCode: string;
  onSelect: (template: AcademicTemplate) => void;
  schoolType: SchoolType | "";
  educationSystem: EducationSystem | "";
  loading: boolean;
}

function TemplateStep({
  templates,
  selectedTemplateCode,
  onSelect,
  schoolType,
  educationSystem,
  loading,
}: TemplateStepProps) {
  if (loading) {
    return (
      <section className="p-5 sm:p-8 lg:p-10">
        <div className="flex min-h-64 flex-col items-center justify-center text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--color-primary)]" />
          <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">Finding matching academic structures</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Checking templates for your school profile.</p>
        </div>
      </section>
    );
  }

  if (templates.length === 0) {
    return (
      <section className="p-5 sm:p-8 lg:p-10">
        <StepHeader
          eyebrow="Step 2"
          icon={<GraduationCap className="h-5 w-5" />}
          title="No matching academic template yet"
          description="There is no active template matching the school type and education system you selected. Review your school profile or ask a platform administrator to publish a compatible template."
        />
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-300">
          Selected: {schoolType ? schoolTypeLabel(schoolType) : "School type not selected"} · {educationSystem ? educationSystemLabel(educationSystem) : "Education system not selected"}
        </div>
      </section>
    );
  }

  return (
    <section className="p-5 sm:p-8 lg:p-10">
      <StepHeader
        eyebrow="Step 2"
        icon={<GraduationCap className="h-5 w-5" />}
        title="Choose your academic structure"
        description={`Showing structures compatible with ${schoolType ? schoolTypeLabel(schoolType) : "your school"} and the ${educationSystem ? educationSystemLabel(educationSystem) : "selected"} education system.`}
      />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {templates.map(
          (template) => {
            const selected =
              selectedTemplateCode ===
              template.code;

            const classCount =
              template.levels.reduce(
                (total, level) =>
                  total +
                  level.classes
                    .length,
                0,
              );

            return (
              <button
                type="button"
                key={template.id}
                onClick={() =>
                  onSelect(
                    template,
                  )
                }
                className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition duration-200 ${
                  selected
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/[0.04] shadow-lg shadow-[var(--color-primary)]/10"
                    : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
                }`}
              >
                {selected && (
                  <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                )}

                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
                    selected
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  <School className="h-5 w-5" />
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {template.name}
                </h3>

                <p className="mt-2 min-h-[60px] text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {template.description ||
                    "A ready-to-use academic structure for your school."}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <MiniStat
                    icon={
                      <Layers3 className="h-3.5 w-3.5" />
                    }
                    value={
                      template
                        .levels
                        .length
                    }
                    label="levels"
                  />

                  <MiniStat
                    icon={
                      <BookOpen className="h-3.5 w-3.5" />
                    }
                    value={
                      classCount
                    }
                    label="classes"
                  />

                  <MiniStat
                    icon={
                      <CalendarDays className="h-3.5 w-3.5" />
                    }
                    value={
                      template
                        .terms
                        .length
                    }
                    label="terms"
                  />

                  <MiniStat
                    icon={<Users className="h-3.5 w-3.5" />}
                    value={template.programs?.length ?? 0}
                    label="department suggestions"
                  />
                </div>

                <div
                  className={`mt-5 flex items-center gap-1 text-xs font-semibold ${
                    selected
                      ? "text-[var(--color-primary)]"
                      : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200"
                  }`}
                >
                  {selected
                    ? "Selected"
                    : "Select this system"}

                  {!selected && (
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  )}
                </div>
              </button>
            );
          },
        )}
      </div>
    </section>
  );
}

/* ======================================================
   REVIEW STEP
====================================================== */

interface ReviewStepProps {
  template: AcademicTemplate;
  levelCount: number;
  classCount: number;
  sectionCount: number;
  termCount: number;
}

function ReviewStep({
  template,
  levelCount,
  classCount,
  sectionCount,
  termCount,
}: ReviewStepProps) {
  return (
    <section className="p-5 sm:p-8 lg:p-10">
      <StepHeader
        eyebrow="Step 3"
        icon={<Layers3 className="h-5 w-5" />}
        title={`Review ${template.name}`}
        description="This is the academic structure that will be created for your school."
      />

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryMetric
          icon={
            <Layers3 className="h-4 w-4" />
          }
          value={levelCount}
          label="Levels"
        />

        <SummaryMetric
          icon={
            <BookOpen className="h-4 w-4" />
          }
          value={classCount}
          label="Classes"
        />

        <SummaryMetric
          icon={
            <Users className="h-4 w-4" />
          }
          value={sectionCount}
          label="Sections"
        />

        <SummaryMetric
          icon={
            <CalendarDays className="h-4 w-4" />
          }
          value={termCount}
          label="Terms"
        />
      </div>

      <div className="mt-8 space-y-4">
        {template.levels.map(
          (level) => (
            <div
              key={level.id}
              className="rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    {level.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {level.classes.length}{" "}
                    {level.classes.length ===
                    1
                      ? "class"
                      : "classes"}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {level.code}
                </span>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {level.classes.map(
                  (academicClass) => (
                    <div
                      key={
                        academicClass.id
                      }
                      className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {
                            academicClass.name
                          }
                        </span>

                        <span className="text-[10px] font-medium text-slate-400">
                          {
                            academicClass.code
                          }
                        </span>
                      </div>

                      {academicClass
                        .sections
                        .length >
                        0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {academicClass.sections.map(
                            (
                              section,
                            ) => (
                              <span
                                key={
                                  section.id
                                }
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                              >
                                {
                                  section.name
                                }
                              </span>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          ),
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-[var(--color-primary)]/10 bg-[var(--color-primary)]/[0.04] p-4">
        <div className="flex gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />

          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            This template is only a starting
            point. You can customise the academic
            structure and configure your school&apos;s
            {" "}department or programme pathways in the next step.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ======================================================
   DEPARTMENT / PROGRAMME SETUP STEP
====================================================== */

interface DepartmentSetupStepProps {
  template: AcademicTemplate;
  enabled: boolean;
  label: string;
  programs: OnboardingProgramInput[];
  onEnabledChange: (enabled: boolean) => void;
  onLabelChange: (label: string) => void;
  onProgramsChange: (programs: OnboardingProgramInput[]) => void;
}

function DepartmentSetupStep({
  template,
  enabled,
  label,
  programs,
  onEnabledChange,
  onLabelChange,
  onProgramsChange,
}: DepartmentSetupStepProps) {
  const availableClasses = template.levels.flatMap((level) =>
    level.classes.map((academicClass) => ({
      id: academicClass.id,
      name: academicClass.name,
      code: academicClass.code,
      levelName: level.name,
    })),
  );

  function updateProgram(
    index: number,
    patch: Partial<OnboardingProgramInput>,
  ) {
    onProgramsChange(
      programs.map((program, programIndex) =>
        programIndex === index
          ? { ...program, ...patch }
          : program,
      ),
    );
  }

  function addProgram() {
    onProgramsChange([
      ...programs,
      {
        name: "",
        code: "",
        description: "",
        classCodes: [],
      },
    ]);
  }

  function removeProgram(index: number) {
    onProgramsChange(
      programs.filter((_, programIndex) => programIndex !== index),
    );
  }

  function handleProgramNameChange(index: number, name: string) {
    const current = programs[index];
    if (!current) return;

    const previousSuggestedCode = toProgramCode(current.name);
    const nextSuggestedCode = toProgramCode(name);
    const shouldRefreshCode =
      !current.code || current.code === previousSuggestedCode;

    updateProgram(index, {
      name,
      ...(shouldRefreshCode ? { code: nextSuggestedCode } : {}),
    });
  }

  function toggleClass(index: number, classCode: string) {
    const current = programs[index];
    if (!current) return;

    const selected = new Set(current.classCodes);
    if (selected.has(classCode)) {
      selected.delete(classCode);
    } else {
      selected.add(classCode);
    }

    updateProgram(index, {
      classCodes: [...selected],
    });
  }

  return (
    <section className="p-5 sm:p-8 lg:p-10">
      <StepHeader
        eyebrow="Step 4"
        icon={<Users className="h-5 w-5" />}
        title={`Configure ${label.toLowerCase()}s`}
        description="Review the suggestions from your academic template. You can rename them, add your own, and choose exactly which classes each one applies to."
      />

      <div className="mt-8 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <Layers3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Does your school organise students into academic pathways?
              </p>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 dark:text-slate-400">
                Examples include Science, Commercial, Arts, Technical or other school-defined pathways.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            disabled={availableClasses.length === 0}
            onClick={() => onEnabledChange(!enabled)}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              enabled
                ? "bg-[var(--color-primary)] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${enabled ? "bg-white" : "bg-slate-400"}`} />
            {enabled ? "Enabled" : "Disabled"}
          </button>
        </div>

        {availableClasses.length === 0 && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
            This template does not currently include classes, so academic pathways cannot be assigned yet.
          </p>
        )}
      </div>

      {enabled ? (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-5 dark:border-slate-700 dark:bg-slate-800/40">
            <div>
              <label
                htmlFor="program-label"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                What should SchoolOS call these pathways?
              </label>
              <input
                id="program-label"
                value={label}
                onChange={(event) => onLabelChange(event.target.value)}
                maxLength={40}
                placeholder="Department"
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Examples: Department, Programme, Track or Stream.
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Quick terminology
              </p>
              <div className="flex flex-wrap gap-2">
                {["Department", "Programme", "Track", "Stream"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onLabelChange(option)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      label.toLowerCase() === option.toLowerCase()
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Your {label.toLowerCase()}s
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {programs.length} configured. Select at least one class for each.
              </p>
            </div>
            <button
              type="button"
              onClick={addProgram}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-primary)]/30 bg-[var(--color-primary)]/5 px-4 text-sm font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary)]/10"
            >
              <Plus className="h-4 w-4" />
              Add {label.toLowerCase()}
            </button>
          </div>

          {programs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                <Layers3 className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                No {label.toLowerCase()}s added yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add your first one or choose a different academic template.
              </p>
              <button
                type="button"
                onClick={addProgram}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-3 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add first {label.toLowerCase()}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {programs.map((program, index) => (
                <article
                  key={`${program.code || "new"}-${index}`}
                  className="rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {index + 1}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {program.name.trim() || `New ${label.toLowerCase()}`}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeProgram(index)}
                      aria-label={`Remove ${program.name || `${label} ${index + 1}`}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {label} name <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={program.name}
                        onChange={(event) => handleProgramNameChange(index, event.target.value)}
                        placeholder="e.g. Science"
                        maxLength={80}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Unique code <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={program.code}
                        onChange={(event) => updateProgram(index, { code: event.target.value.toUpperCase().replace(/\s+/g, "_") })}
                        placeholder="e.g. SCIENCE"
                        maxLength={30}
                        className={inputClass}
                      />
                      <p className="mt-1 text-[11px] text-slate-400">
                        Letters, numbers, hyphens and underscores.
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Description <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        value={program.description ?? ""}
                        onChange={(event) => updateProgram(index, { description: event.target.value })}
                        placeholder={`Brief description of the ${label.toLowerCase()}`}
                        maxLength={500}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Applicable classes <span className="text-red-500">*</span>
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Choose every class where this {label.toLowerCase()} is available.
                        </p>
                      </div>
                      <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        {program.classCodes.length} selected
                      </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {template.levels.map((level) => (
                        <div
                          key={level.id}
                          className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"
                        >
                          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                            {level.name}
                          </p>
                          <div className="space-y-2">
                            {level.classes.map((academicClass) => {
                              const checked = program.classCodes.includes(academicClass.code);
                              return (
                                <label
                                  key={academicClass.id}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 text-xs transition hover:border-slate-200 hover:bg-white dark:hover:border-slate-700 dark:hover:bg-slate-900"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleClass(index, academicClass.code)}
                                    className="h-4 w-4 rounded border-slate-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                                  />
                                  <span className="font-medium text-slate-700 dark:text-slate-200">
                                    {academicClass.name}
                                  </span>
                                  <span className="ml-auto text-[10px] text-slate-400">
                                    {academicClass.code}
                                  </span>
                                </label>
                              );
                            })}
                            {level.classes.length === 0 && (
                              <p className="text-xs text-slate-400">No classes in this level.</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
            <p className="text-xs leading-5 text-blue-800 dark:text-blue-300">
              These settings create your school&apos;s own {label.toLowerCase()} records. They do not change the global academic template or other schools&apos; configurations.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/40">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Academic pathways are turned off
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Students will be placed directly into classes without selecting a {label.toLowerCase()}. You can configure pathways later in your school settings.
          </p>
        </div>
      )}
    </section>
  );
}

function toProgramCode(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);
}

/* ======================================================
   SESSION STEP
====================================================== */

interface SessionStepProps {
  template: AcademicTemplate;
  sessionName: string;
  sessionStartDate: string;
  sessionEndDate: string;
  currentTermCode: string;
  onSessionNameChange: (
    value: string,
  ) => void;
  onStartDateChange: (
    value: string,
  ) => void;
  onEndDateChange: (
    value: string,
  ) => void;
  onTermChange: (
    value: string,
  ) => void;
}

function SessionStep({
  template,
  sessionName,
  sessionStartDate,
  sessionEndDate,
  currentTermCode,
  onSessionNameChange,
  onStartDateChange,
  onEndDateChange,
  onTermChange,
}: SessionStepProps) {
  return (
    <section className="p-5 sm:p-8 lg:p-10">
      <StepHeader
        eyebrow="Step 5"
        icon={<CalendarDays className="h-5 w-5" />}
        title="Configure your academic session"
        description="Tell us about the academic session your school is currently operating."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <FormField
            label="Academic session name"
            required
            hint="For example, 2026/2027"
          >
            <input
              type="text"
              value={sessionName}
              onChange={(event) =>
                onSessionNameChange(
                  event.target.value,
                )
              }
              placeholder="2026/2027"
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Start date"
              hint="Optional"
            >
              <input
                type="date"
                value={
                  sessionStartDate
                }
                onChange={(event) =>
                  onStartDateChange(
                    event.target.value,
                  )
                }
                className={inputClass}
              />
            </FormField>

            <FormField
              label="End date"
              hint="Optional"
            >
              <input
                type="date"
                value={
                  sessionEndDate
                }
                onChange={(event) =>
                  onEndDateChange(
                    event.target.value,
                  )
                }
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField
            label="Current term"
            required
            hint="Choose the term your school is currently in"
          >
            <div className="relative">
              <select
                value={
                  currentTermCode
                }
                onChange={(event) =>
                  onTermChange(
                    event.target.value,
                  )
                }
                className={`${inputClass} appearance-none pr-10`}
              >
                <option value="">
                  Select current term
                </option>

                {template.terms.map(
                  (term) => (
                    <option
                      key={term.id}
                      value={
                        term.code
                      }
                    >
                      {term.name}
                    </option>
                  ),
                )}
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </FormField>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[var(--color-primary)] shadow-sm dark:bg-slate-900">
            <CalendarDays className="h-5 w-5" />
          </div>

          <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
            Your academic calendar
          </h3>

          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Session dates are optional during
            setup. You can configure detailed
            term dates and calendar events later.
          </p>

          <div className="mt-5 space-y-2">
            {template.terms.map(
              (term) => (
                <div
                  key={term.id}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs ${
                    term.code ===
                    currentTermCode
                      ? "bg-[var(--color-primary)]/10 font-semibold text-[var(--color-primary)]"
                      : "bg-white text-slate-500 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  <span>
                    {term.name}
                  </span>

                  {term.code ===
                    currentTermCode && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ======================================================
   CONFIRM STEP
====================================================== */

interface ConfirmStepProps {
  template: AcademicTemplate;
  schoolType: SchoolType;
  educationSystem: EducationSystem;
  sessionName: string;
  sessionStartDate: string;
  sessionEndDate: string;
  currentTermCode: string;
  levelCount: number;
  classCount: number;
  sectionCount: number;
  termCount: number;
  programEnabled: boolean;
  programLabel: string;
  programs: OnboardingProgramInput[];
}

function ConfirmStep({
  template,
  schoolType,
  educationSystem,
  sessionName,
  sessionStartDate,
  sessionEndDate,
  currentTermCode,
  levelCount,
  classCount,
  sectionCount,
  termCount,
  programEnabled,
  programLabel,
  programs,
}: ConfirmStepProps) {
  const currentTerm =
    template.terms.find(
      (term) =>
        term.code ===
        currentTermCode,
    );
  const displayProgramLabel = programLabel.trim() || "Department";

  return (
    <section className="p-5 sm:p-8 lg:p-10">
      <StepHeader
        eyebrow="Step 6"
        icon={<CheckCircle2 className="h-5 w-5" />}
        title="Everything looks good"
        description="Review your setup before we create your school's academic structure."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <ReviewCard
          icon={<School className="h-4 w-4" />}
          label="School type"
          value={schoolTypeLabel(schoolType)}
          description="Selected school structure"
        />

        <ReviewCard
          icon={<Globe2 className="h-4 w-4" />}
          label="Education system"
          value={educationSystemLabel(educationSystem)}
          description="Selected education framework"
        />

        <ReviewCard
          icon={
            <GraduationCap className="h-4 w-4" />
          }
          label="Academic template"
          value={template.name}
          description={template.code}
        />

        <ReviewCard
          icon={
            <CalendarDays className="h-4 w-4" />
          }
          label="Academic session"
          value={sessionName}
          description={
            sessionStartDate &&
            sessionEndDate
              ? `${formatDate(sessionStartDate)} — ${formatDate(sessionEndDate)}`
              : "Dates can be configured later"
          }
        />

        <ReviewCard
          icon={
            <BookOpen className="h-4 w-4" />
          }
          label="Current term"
          value={
            currentTerm?.name ??
            "Not selected"
          }
          description="Current academic period"
        />

        <ReviewCard
          icon={
            <Layers3 className="h-4 w-4" />
          }
          label="Academic structure"
          value={`${levelCount} levels`}
          description={`${classCount} classes • ${sectionCount} sections • ${termCount} terms`}
        />

        <ReviewCard
          icon={<Users className="h-4 w-4" />}
          label={`${displayProgramLabel} setup`}
          value={programEnabled ? `${programs.length} configured` : "Disabled"}
          description={programEnabled ? `${displayProgramLabel}s will be available during student placement` : "Students will be placed directly into classes"}
        />
      </div>

      {programEnabled && programs.length > 0 && (
        <div className="mt-6 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {displayProgramLabel} assignments
          </h3>
          <div className="mt-3 space-y-3">
            {programs.map((program, index) => {
              const applicableClasses = template.levels.flatMap((level) =>
                level.classes
                  .filter((academicClass) => program.classCodes.includes(academicClass.code))
                  .map((academicClass) => ({
                    code: academicClass.code,
                    name: academicClass.name,
                  })),
              );

              return (
                <div key={`${program.code}-${index}`} className="flex flex-col gap-2 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between dark:bg-slate-800/60">
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {program.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{program.code}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {applicableClasses.map((academicClass) => (
                      <span key={`${academicClass.code}-${academicClass.name}`} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        {academicClass.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
        <div className="flex gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

          <div>
            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              Ready to set up your school
            </p>

            <p className="mt-1 text-xs leading-5 text-emerald-700/80 dark:text-emerald-400/80">
              SchoolOS will create your academic
              session, terms, levels, classes and
              sections{programEnabled ? `, plus your ${programLabel.toLowerCase()} configuration` : ""} from this setup.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ======================================================
   SHARED COMPONENTS
====================================================== */

function StepHeader({
  eyebrow,
  icon,
  title,
  description,
}: {
  eyebrow: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
        {icon}
        {eyebrow}
      </div>

      <h2 className="mt-4 max-w-2xl text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        {title}
      </h2>

      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

function MiniStat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
      {icon}
      <strong className="text-slate-700 dark:text-slate-200">
        {value}
      </strong>
      {label}
    </span>
  );
}

function SummaryMetric({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[var(--color-primary)] shadow-sm dark:bg-slate-900">
        {icon}
      </div>

      <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
        {value}
      </p>

      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        {label}
      </p>
    </div>
  );
}

function ReviewCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700">
      <div className="flex gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">
            {label}
          </p>

          <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
          {required && (
            <span className="ml-1 text-red-500">
              *
            </span>
          )}
        </label>

        {hint && (
          <span className="text-[11px] text-slate-400">
            {hint}
          </span>
        )}
      </div>

      {children}
    </div>
  );
}

function OnboardingLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/20">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>

        <h2 className="mt-5 text-base font-bold text-slate-900 dark:text-white">
          Loading school setup
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Preparing your academic options...
        </p>
      </div>
    </div>
  );
}

function OnboardingError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-950/30">
          <School className="h-5 w-5" />
        </div>

        <h2 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
          Unable to load setup options
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          We couldn't load the available academic
          systems. Please try again.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

function formatDate(
  value: string,
) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "en-NG",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500";