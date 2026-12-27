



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
  Info,
  Trash2,
  Users,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";



import type {
  AcademicTemplate,
  CompleteSchoolOnboardingInput,
  SchoolType,
  EducationSystem,
  OnboardingProgramInput,
  OnboardingSubjectInput,
} from "../types/onboarding.types";
import {
  useAcademicTemplates,
  useCompleteSchoolOnboarding,
  useSchoolOnboardingSummary,
} from "../hook/useOnboarding";
import CompletedOnboardingSummary from "../components/CompletedOnboardingSummary";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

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
    title: "Subjects",
    description: "Choose subjects and allocate them to classes",
  },
  {
    number: 6,
    title: "Academic session",
    description: "Configure your current session",
  },
  {
    number: 7,
    title: "Confirm setup",
    description: "Review and finish",
  },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const prefersReducedMotion = useReducedMotion();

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

  // Existing onboarding always created the template's suggested sections.
  // Keep that behaviour by default; schools without sections can opt out.
  const [sectionEnabled, setSectionEnabled] = useState(true);

  const [programEnabled, setProgramEnabled] =
    useState(false);

  const [programLabel, setProgramLabel] =
    useState("Department");

  const [programs, setPrograms] =
    useState<OnboardingProgramInput[]>([]);

  const [subjects, setSubjects] =
    useState<OnboardingSubjectInput[]>([]);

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

  // Always check the authenticated school's persisted setup before showing
  // the editable wizard. Completed schools receive a read-only snapshot.
  const onboardingSummaryQuery = useSchoolOnboardingSummary();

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

  const currentStep = steps[step - 1] ?? steps[0]!;
  const progressPercent = Math.round((step / steps.length) * 100);

  useEffect(() => {
    if (step === 1 || typeof window === "undefined") return;
    if (window.matchMedia("(min-width: 1024px)").matches) return;

    document.getElementById("onboarding-step-panel")?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [step, prefersReducedMotion]);

  function handleSchoolTypeChange(value: SchoolType) {
    setSchoolType(value);
    setSelectedTemplateCode("");
    setPrograms([]);
    setSubjects([]);
    setCurrentTermCode("");
  }

  function handleEducationSystemChange(value: EducationSystem) {
    setEducationSystem(value);
    setSelectedTemplateCode("");
    setPrograms([]);
    setSubjects([]);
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

      // Older template seeds may contain the same subject name more than once
      // (for example, Civic Education previously had separate JSS and SS rows).
      // The school subject catalogue must contain one subject with multiple
      // class/programme allocations, so merge same-name suggestions here too.
      const subjectSuggestionsByName = new Map<
        string,
        OnboardingSubjectInput
      >();

      const orderedSubjectSuggestions = [
        ...(template.subjects ?? []),
      ].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

      for (const subject of orderedSubjectSuggestions) {
        const normalizedName = subject.name
          .trim()
          .replace(/\s+/g, " ")
          .toLocaleLowerCase();

        if (!normalizedName) continue;

        const incomingMappings = (subject.classMappings ?? []).map((mapping) => ({
          classCode:
            mapping.classCode ?? mapping.academicClass?.code ?? "",
          programCode:
            mapping.programCode ?? mapping.program?.code ?? null,
          isCompulsory: mapping.isCompulsory ?? subject.isCompulsory ?? true,
        }));

        const existing = subjectSuggestionsByName.get(normalizedName);

        if (!existing) {
          subjectSuggestionsByName.set(normalizedName, {
            name: subject.name.trim(),
            code: subject.code,
            description: subject.description ?? "",
            isCompulsory: subject.isCompulsory ?? true,
            classMappings: incomingMappings,
          });
          continue;
        }

        const existingMappingKeys = new Set(
          existing.classMappings.map((mapping) =>
            `${mapping.classCode.trim().toUpperCase()}::${mapping.programCode?.trim().toUpperCase() ?? "__ALL__"}`,
          ),
        );

        for (const mapping of incomingMappings) {
          const mappingKey =
            `${mapping.classCode.trim().toUpperCase()}::${mapping.programCode?.trim().toUpperCase() ?? "__ALL__"}`;

          if (!existingMappingKeys.has(mappingKey)) {
            existing.classMappings.push(mapping);
            existingMappingKeys.add(mappingKey);
          }
        }
      }

      setSubjects([...subjectSuggestionsByName.values()]);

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

  function getSubjectConfigurationError(): string | null {
    if (!selectedTemplate) {
      return "Select an academic template first.";
    }

    const availableClassCodes = new Set(
      selectedTemplate.levels.flatMap((level) =>
        level.classes.map((academicClass) => academicClass.code.toUpperCase()),
      ),
    );

    const names = new Set<string>();
    const codes = new Set<string>();

    for (const [subjectIndex, subject] of subjects.entries()) {
      const name = subject.name.trim();
      const code = subject.code.trim().toUpperCase();

      if (name.length < 2 || name.length > 80) {
        return `Enter a valid name for subject ${subjectIndex + 1} (2–80 characters).`;
      }

      if (!/^[A-Za-z0-9_-]{2,30}$/.test(code)) {
        return `Enter a valid code for "${name}". Use 2–30 letters, numbers, hyphens or underscores.`;
      }

      if (names.has(name.toLocaleLowerCase())) {
        return `The subject name "${name}" is duplicated.`;
      }

      if (codes.has(code)) {
        return `The subject code "${code}" is duplicated.`;
      }

      names.add(name.toLocaleLowerCase());
      codes.add(code);

      if (subject.classMappings.length === 0) {
        return `Allocate "${name}" to at least one class, or remove it and configure it later.`;
      }

      const seenMappings = new Set<string>();
      const scopesByClass = new Map<string, Set<string>>();

      for (const mapping of subject.classMappings) {
        const classCode = mapping.classCode.trim().toUpperCase();
        const programCode = mapping.programCode?.trim().toUpperCase() || null;

        if (!availableClassCodes.has(classCode)) {
          return `"${name}" refers to a class that is not in the selected academic template.`;
        }

        if (programCode) {
          if (!programEnabled) {
            return `Enable ${programLabel.toLowerCase()}s or change the allocation for "${name}" to the whole class.`;
          }

          const program = programs.find(
            (item) => item.code.trim().toUpperCase() === programCode,
          );

          if (!program) {
            return `"${name}" refers to an unknown ${programLabel.toLowerCase()}.`;
          }

          if (!program.classCodes.some(
            (item) => item.trim().toUpperCase() === classCode,
          )) {
            return `${program.name} is not mapped to ${classCode}.`;
          }
        }

        const scopeKey = programCode ?? "__ALL__";
        const mappingKey = `${classCode}::${scopeKey}`;

        if (seenMappings.has(mappingKey)) {
          return `"${name}" has a duplicate allocation for ${classCode}${programCode ? ` / ${programCode}` : ""}.`;
        }
        seenMappings.add(mappingKey);

        const scopes = scopesByClass.get(classCode) ?? new Set<string>();
        scopes.add(scopeKey);
        scopesByClass.set(classCode, scopes);

        if (scopes.has("__ALL__") && scopes.size > 1) {
          return `"${name}" cannot be allocated to the whole of ${classCode} and individual ${programLabel.toLowerCase()}s at the same time.`;
        }
      }
    }

    return null;
  }

  function handleProgramEnabledChange(enabled: boolean) {
    setProgramEnabled(enabled);

    // Department-specific mappings cannot remain active when the feature is
    // switched off. Keep the user's entries visible so they can convert them
    // to whole-class allocations in the subject step rather than silently
    // broadening student eligibility.
  }

  function moveToStep(nextStep: Step, direction: 1 | -1) {
    setStepDirection(direction);
    setStep(nextStep);
  }

  function goNext() {
    setStepDirection(1);
    if (step === 1) {
      if (!schoolType || !educationSystem) {
        return;
      }

      moveToStep(2, 1);
      return;
    }

    if (step === 2) {
      if (!selectedTemplate) {
        return;
      }

      moveToStep(3, 1);
      return;
    }

    if (step === 3) {
      moveToStep(4, 1);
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

      moveToStep(5, 1);
      return;
    }

    if (step === 5) {
      const subjectError = getSubjectConfigurationError();

      if (subjectError) {
        toast.error("Check your subject setup", {
          description: subjectError,
        });
        return;
      }

      moveToStep(6, 1);
      return;
    }

    if (step === 6) {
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

      moveToStep(7, 1);
    }
  }

  function goBack() {
    if (step === 1) {
      return;
    }

    setStepDirection(-1);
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
      moveToStep(4, -1);
      return;
    }

    const subjectError = getSubjectConfigurationError();

    if (subjectError) {
      toast.error("Check your subject setup", {
        description: subjectError,
      });
      moveToStep(5, -1);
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
      sectionEnabled,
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
      subjects: subjects.map((subject) => ({
        name: subject.name.trim(),
        code: subject.code.trim().toUpperCase(),
        ...(subject.description?.trim()
          ? { description: subject.description.trim() }
          : {}),
        isCompulsory: subject.isCompulsory,
        classMappings: subject.classMappings.map((mapping) => ({
          classCode: mapping.classCode.trim().toUpperCase(),
          programCode: mapping.programCode?.trim()
            ? mapping.programCode.trim().toUpperCase()
            : null,
          isCompulsory: mapping.isCompulsory,
        })),
      })),
    };

    try {
      await onboardingMutation.mutateAsync(payload);

      toast.success("School setup completed", {
        description:
          "Your academic structure is ready. Welcome to SchoolOS!",
        duration: 4500,
      });

     navigate("/dashboard", {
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


  if (onboardingSummaryQuery.isLoading) {
    return <OnboardingLoading />;
  }

  if (onboardingSummaryQuery.isError) {
    return (
      <OnboardingSummaryError
        onRetry={() => void onboardingSummaryQuery.refetch()}
      />
    );
  }

  if (onboardingSummaryQuery.data?.onboardingCompleted === true) {
    return (
      <CompletedOnboardingSummary
        data={onboardingSummaryQuery.data}
        onGoToDashboard={() => navigate("/dashboard", { replace: true })}
      />
    );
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
    <div
      className="min-h-screen bg-[var(--onboarding-background)] text-[#172B3D]"
      style={
        {
          "--onboarding-primary": "#173653",
          "--onboarding-accent": "#D5AD63",
          "--onboarding-background": "#F4F3EF",
          "--onboarding-surface": "#FFFFFF",
        } as CSSProperties
      }
    >
      {/* Soft brand atmosphere; intentionally decorative and non-interactive. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-48 h-[26rem] w-[26rem] rounded-full bg-[#D5AD63]/10 blur-3xl" />
        <div className="absolute -bottom-48 -right-40 h-[30rem] w-[30rem] rounded-full bg-[#173653]/[0.06] blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D5AD63]/70 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-[1440px] px-3 pb-6 pt-4 sm:px-6 sm:pb-10 sm:pt-7 lg:px-8 lg:pt-9">
        {/* Brand header */}
        <header className="mb-5 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-white shadow-lg shadow-[#173653]/15">
              <School className="h-5 w-5" strokeWidth={1.8} />
              <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-[#F4F3EF] bg-[#D5AD63]" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#173653]/70">
                  SchoolOS
                </p>
                <span className="h-1 w-1 rounded-full bg-[#D5AD63]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  School setup
                </p>
              </div>
              <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-[#173653] sm:text-2xl">
                Let&apos;s configure your school
              </h1>
              <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                A guided setup for your school&apos;s academic foundation.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD1] bg-white/85 px-3 py-2 text-[11px] font-semibold text-slate-600 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#B38A43]" />
              Usually takes a few minutes
            </div>
          </div>
        </header>

        {/* Responsive setup layout */}
        <div className="grid min-w-0 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-8">
          {/* Desktop progress navigation */}
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-[26px] border border-[#E6E0D5] bg-white/95 p-5 shadow-[0_16px_45px_-36px_rgba(23,54,83,0.35)]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Setup journey
                </p>
                <span className="rounded-full bg-[#F5F0E7] px-2.5 py-1 text-[10px] font-bold text-[#173653]">
                  {step} / {steps.length}
                </span>
              </div>

              <div
                className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EEEAE2]"
                role="progressbar"
                aria-label="Onboarding progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <motion.div
                  className="h-full rounded-full bg-[#D5AD63]"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: "easeOut" }}
                />
              </div>

              <div className="mt-5 space-y-1">
                {steps.map((item) => {
                  const completed = step > item.number;
                  const active = step === item.number;

                  return (
                    <div
                      key={item.number}
                      aria-current={active ? "step" : undefined}
                      className={[
                        "relative flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors duration-200",
                        active
                          ? "border border-[#E7DFD1] bg-[#F8F5EF]"
                          : "border border-transparent",
                      ].join(" ")}
                    >
                      <div
                        className={[
                          "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200",
                          completed
                            ? "bg-[#173653] text-white"
                            : active
                              ? "bg-[#173653] text-white shadow-md shadow-[#173653]/15 ring-2 ring-[#D5AD63]/40"
                              : "border border-[#E7E2D9] bg-white text-slate-400",
                        ].join(" ")}
                      >
                        {completed ? <Check className="h-4 w-4" strokeWidth={2.5} /> : item.number}
                      </div>

                      <div className="min-w-0 pt-0.5">
                        <p
                          className={[
                            "text-xs font-bold",
                            active || completed ? "text-[#173653]" : "text-slate-400",
                          ].join(" ")}
                        >
                          {item.title}
                        </p>
                        <p className="mt-1 text-[10px] leading-4 text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-[#E9E1D4] bg-[#F8F5EF] p-4">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#B38A43] shadow-sm">
                    <Info className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#173653]">
                      You stay in control
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">
                      Recommendations are starting points. You can customise your academic structure now and continue managing it from the dashboard later.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <main className="min-w-0">
            {/* Mobile progress: concise, readable and thumb-friendly. */}
            <section
              className="mb-4 rounded-2xl border border-[#E6E0D5] bg-white px-4 py-3.5 shadow-sm lg:hidden"
              aria-label={`Step ${step} of ${steps.length}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#B38A43]">
                    Step {step} of {steps.length}
                  </p>
                  <h2 className="mt-1 text-sm font-bold text-[#173653]">
                    {currentStep.title}
                  </h2>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                    {currentStep.description}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#F5F0E7] px-2.5 py-1 text-[10px] font-bold tabular-nums text-[#173653]">
                  {progressPercent}%
                </span>
              </div>
              <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEEAE2]"
                role="progressbar"
                aria-label="Onboarding progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <motion.div
                  className="h-full rounded-full bg-[#D5AD63]"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: "easeOut" }}
                />
              </div>
            </section>

            {/* Active step */}
            <div
              id="onboarding-step-panel"
              className="scroll-mt-4 rounded-[24px] border border-[#E6E0D5] bg-white shadow-[0_18px_55px_-38px_rgba(23,54,83,0.38)] sm:rounded-[28px]"
            >
              <div className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={
                      prefersReducedMotion
                        ? false
                        : {
                            opacity: 0,
                            x: stepDirection > 0 ? 16 : -16,
                            y: 6,
                          }
                    }
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            x: stepDirection > 0 ? -10 : 10,
                            y: -4,
                          }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.22,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    aria-live="polite"
                    aria-label={`Step ${step}: ${currentStep.title}`}
                  >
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
                                    sectionEnabled={sectionEnabled}
                                    onSectionEnabledChange={setSectionEnabled}
                                  />
                                )}

                                {/* Step 4: Departments / programmes */}
                                {step === 4 && selectedTemplate && (
                                  <DepartmentSetupStep
                                    template={selectedTemplate}
                                    enabled={programEnabled}
                                    label={programLabel}
                                    programs={programs}
                                    onEnabledChange={handleProgramEnabledChange}
                                    onLabelChange={setProgramLabel}
                                    onProgramsChange={setPrograms}
                                  />
                                )}

                                {/* Step 5: Subjects and class allocations */}
                                {step === 5 && selectedTemplate && (
                                  <SubjectSetupStep
                                    template={selectedTemplate}
                                    programEnabled={programEnabled}
                                    programLabel={programLabel}
                                    programs={programs}
                                    subjects={subjects}
                                    onSubjectsChange={setSubjects}
                                  />
                                )}

                                {/* Step 6: Academic session */}
                                {step === 6 && selectedTemplate && (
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

                                {/* Step 7: Confirmation */}
                                {step === 7 && selectedTemplate && schoolType && educationSystem && (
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
                                    sectionCount={sectionEnabled ? sectionCount : 0}
                                    termCount={termCount}
                                    sectionEnabled={sectionEnabled}
                                    programEnabled={programEnabled}
                                    programLabel={programLabel}
                                    programs={programs}
                                    subjects={subjects}
                                  />
                                )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Persistent navigation. On phones it stays reachable near the bottom. */}
              <footer
                className="sticky bottom-0 z-20 flex items-center justify-between gap-3 rounded-b-[24px] border-t border-[#EAE5DC] bg-white/95 px-4 py-3 backdrop-blur-xl sm:static sm:rounded-b-[28px] sm:px-7 sm:py-4"
                style={{
                  paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
                }}
              >
                <button
                  type="button"
                  onClick={goBack}
                  disabled={
                    step === 1 ||
                    onboardingMutation.isPending
                  }
                  className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-[#E6E0D5] bg-white px-3 text-sm font-semibold text-slate-600 transition hover:border-[#D5AD63] hover:bg-[#F8F5EF] hover:text-[#173653] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5AD63] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-5"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span>Back</span>
                </button>

                {step < 7 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={
                      (step === 1 && (!schoolType || !educationSystem)) ||
                      (step === 2 && !selectedTemplate) ||
                      (step === 6 &&
                        (!sessionName.trim() ||
                          !currentTermCode ||
                          Boolean(
                            sessionStartDate &&
                              sessionEndDate &&
                              new Date(sessionEndDate) <= new Date(sessionStartDate),
                          )))
                    }
                    className="inline-flex min-h-11 min-w-0 flex-[1.35] items-center justify-center gap-2 rounded-xl bg-[#173653] px-4 text-sm font-semibold text-white shadow-md shadow-[#173653]/15 transition hover:bg-[#21496B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5AD63] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:min-w-[170px] sm:px-6"
                  >
                    <span>{step === 6 ? "Review setup" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleComplete}
                    disabled={
                      onboardingMutation.isPending
                    }
                    className="inline-flex min-h-11 min-w-0 flex-[1.35] items-center justify-center gap-2 rounded-xl bg-[#173653] px-4 text-sm font-semibold text-white shadow-md shadow-[#173653]/15 transition hover:bg-[#21496B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5AD63] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:min-w-[190px] sm:px-6"
                  >
                    {onboardingMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Setting up...</span>
                      </>
                    ) : (
                      <>
                        <span>Complete setup</span>
                        <CheckCircle2 className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </footer>
            </div>

            <p className="mt-4 px-1 text-center text-[10px] leading-5 text-slate-400 sm:text-xs">
              Your school&apos;s own colours and identity can be configured after setup.
            </p>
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
    <section className="p-4 sm:p-7 lg:p-9">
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
                  ? "border-[var(--onboarding-primary)] bg-[var(--onboarding-primary)]/[0.05] ring-1 ring-[var(--onboarding-primary)]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{option.label}</span>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--onboarding-primary)]" />}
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
                  ? "border-[var(--onboarding-primary)] bg-[var(--onboarding-primary)]/[0.05] ring-1 ring-[var(--onboarding-primary)]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{option.label}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-[var(--onboarding-primary)]" />}
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{option.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 rounded-2xl border border-[#D5AD63]/50 bg-[#F5F0E7] p-4 dark:border-[#D5AD63]/40 dark:bg-[#173653]/[0.08]">
        <div className="flex gap-3">
          <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#173653] dark:text-[#173653]/70" />
          <p className="text-xs leading-5 text-[#173653] dark:text-[#D5AD63]">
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
      <section className="p-4 sm:p-7 lg:p-9">
        <div className="flex min-h-64 flex-col items-center justify-center text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--onboarding-primary)]" />
          <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">Finding matching academic structures</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Checking templates for your school profile.</p>
        </div>
      </section>
    );
  }

  if (templates.length === 0) {
    return (
      <section className="p-4 sm:p-7 lg:p-9">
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
    <section className="p-4 sm:p-7 lg:p-9">
      <StepHeader
        eyebrow="Step 2"
        icon={<GraduationCap className="h-5 w-5" />}
        title="Choose your academic structure"
        description={`Showing structures compatible with ${schoolType ? schoolTypeLabel(schoolType) : "your school"} and the ${educationSystem ? educationSystemLabel(educationSystem) : "selected"} education system.`}
      />

      <div className="mt-8 grid min-w-0 gap-3 sm:gap-4 md:grid-cols-3">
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
                    ? "border-[var(--onboarding-primary)] bg-[var(--onboarding-primary)]/[0.04] shadow-lg shadow-[var(--onboarding-primary)]/10"
                    : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
                }`}
              >
                {selected && (
                  <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--onboarding-primary)] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                )}

                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
                    selected
                      ? "bg-[var(--onboarding-primary)] text-white"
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
                  <MiniStat
                    icon={<BookOpen className="h-3.5 w-3.5" />}
                    value={template.subjects?.length ?? 0}
                    label="subject suggestions"
                  />
                </div>

                <div
                  className={`mt-5 flex items-center gap-1 text-xs font-semibold ${
                    selected
                      ? "text-[var(--onboarding-primary)]"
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
  sectionEnabled: boolean;
  onSectionEnabledChange: (enabled: boolean) => void;
}

function ReviewStep({
  template,
  levelCount,
  classCount,
  sectionCount,
  termCount,
  sectionEnabled,
  onSectionEnabledChange,
}: ReviewStepProps) {
  return (
    <section className="p-4 sm:p-7 lg:p-9">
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
          value={sectionEnabled ? sectionCount : 0}
          label={sectionEnabled ? "Sections to create" : "Sections disabled"}
        />

        <SummaryMetric
          icon={
            <CalendarDays className="h-4 w-4" />
          }
          value={termCount}
          label="Terms"
        />
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-900/40">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--onboarding-primary)]">
            Class organisation
          </p>
          <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            Does your school divide classes into sections?
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            This is a school-specific setting. It does not change the selected
            curriculum or academic template.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2" role="group" aria-label="Class section configuration">
          <button
            type="button"
            aria-pressed={sectionEnabled}
            onClick={() => onSectionEnabledChange(true)}
            className={[
              "rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D5AD63]/25",
              sectionEnabled
                ? "border-[#D5AD63] bg-[#F8F5EF] shadow-sm dark:bg-[#D5AD63]/10"
                : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Yes, we use sections
                </span>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Classes are divided into groups, such as JSS 1A, JSS 1B and
                  JSS 1C.
                </p>
              </div>
              <span
                className={[
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                  sectionEnabled
                    ? "border-[#173653] bg-[#173653] text-white"
                    : "border-slate-300 text-transparent dark:border-slate-600",
                ].join(" ")}
                aria-hidden="true"
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            </div>
            <span className="mt-3 inline-flex rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Example: JSS 1A
            </span>
          </button>

          <button
            type="button"
            aria-pressed={!sectionEnabled}
            onClick={() => onSectionEnabledChange(false)}
            className={[
              "rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D5AD63]/25",
              !sectionEnabled
                ? "border-[#D5AD63] bg-[#F8F5EF] shadow-sm dark:bg-[#D5AD63]/10"
                : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  No, we do not use sections
                </span>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Students belong directly to the class, such as JSS 1, JSS 2
                  and JSS 3.
                </p>
              </div>
              <span
                className={[
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                  !sectionEnabled
                    ? "border-[#173653] bg-[#173653] text-white"
                    : "border-slate-300 text-transparent dark:border-slate-600",
                ].join(" ")}
                aria-hidden="true"
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            </div>
            <span className="mt-3 inline-flex rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Example: JSS 1
            </span>
          </button>
        </div>

        {!sectionEnabled && (
          <p className="mt-4 rounded-xl border border-[#D5AD63]/30 bg-[#F8F5EF] px-3.5 py-3 text-xs leading-5 text-[#536575] dark:bg-[#D5AD63]/10 dark:text-slate-300">
            The suggested sections shown in this template will not be created.
            Your school will use whole-class enrolment and attendance instead.
          </p>
        )}

        {sectionEnabled && sectionCount === 0 && (
          <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
            This template has no preset section suggestions. You can create
            sections for your classes later from your school settings.
          </p>
        )}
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

                      {sectionEnabled ? (
                        academicClass.sections.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {academicClass.sections.map((section) => (
                              <span
                                key={section.id}
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                              >
                                {section.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-[10px] text-slate-400">
                            No preset sections
                          </p>
                        )
                      ) : (
                        <p className="mt-2 inline-flex rounded-md bg-[#F5F0E7] px-2 py-1 text-[10px] font-semibold text-[#806238] dark:bg-[#D5AD63]/10 dark:text-[#D5AD63]">
                          Whole class · no sections
                        </p>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          ),
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-[var(--onboarding-primary)]/10 bg-[var(--onboarding-primary)]/[0.04] p-4">
        <div className="flex gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--onboarding-primary)]" />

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
    <section className="p-4 sm:p-7 lg:p-9">
      <StepHeader
        eyebrow="Step 4"
        icon={<Users className="h-5 w-5" />}
        title={`Configure ${label.toLowerCase()}s`}
        description="Review the suggestions from your academic template. You can rename them, add your own, and choose exactly which classes each one applies to."
      />

      <div className="mt-8 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--onboarding-primary)]/10 text-[var(--onboarding-primary)]">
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
                ? "bg-[var(--onboarding-primary)] text-white"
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
                        ? "border-[var(--onboarding-primary)] bg-[var(--onboarding-primary)]/10 text-[var(--onboarding-primary)]"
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
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--onboarding-primary)]/30 bg-[var(--onboarding-primary)]/5 px-4 text-sm font-semibold text-[var(--onboarding-primary)] transition hover:bg-[var(--onboarding-primary)]/10"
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
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--onboarding-primary)] px-3 text-xs font-semibold text-white"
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

                  <div className="grid min-w-0 gap-3 sm:gap-4 sm:grid-cols-2">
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
                                    className="h-4 w-4 rounded border-slate-300 text-[var(--onboarding-primary)] focus:ring-[var(--onboarding-primary)]"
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

          <div className="rounded-xl border border-[#E9DFC9] bg-[#F5F0E7]/80 p-4 dark:border-[#D5AD63]/40 dark:bg-[#173653]/[0.08]">
            <p className="text-xs leading-5 text-[#173653] dark:text-[#D5AD63]">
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

/* ======================================================
   SUBJECT AND CLASS ALLOCATION SETUP STEP
====================================================== */

interface SubjectSetupStepProps {
  template: AcademicTemplate;
  programEnabled: boolean;
  programLabel: string;
  programs: OnboardingProgramInput[];
  subjects: OnboardingSubjectInput[];
  onSubjectsChange: (subjects: OnboardingSubjectInput[]) => void;
}

function SubjectSetupStep({
  template,
  programEnabled,
  programLabel,
  programs,
  subjects,
  onSubjectsChange,
}: SubjectSetupStepProps) {
  const availableClasses = template.levels.flatMap((level) =>
    level.classes.map((academicClass) => ({
      id: academicClass.id,
      name: academicClass.name,
      code: academicClass.code,
      levelName: level.name,
    })),
  );

  function updateSubject(
    index: number,
    patch: Partial<OnboardingSubjectInput>,
  ) {
    onSubjectsChange(
      subjects.map((subject, subjectIndex) =>
        subjectIndex === index
          ? { ...subject, ...patch }
          : subject,
      ),
    );
  }

  function addSubject() {
    const name = "";
    onSubjectsChange([
      ...subjects,
      {
        name,
        code: "",
        description: "",
        isCompulsory: true,
        classMappings: availableClasses.length > 0
          ? [{
              classCode: availableClasses[0].code,
              programCode: null,
              isCompulsory: true,
            }]
          : [],
      },
    ]);
  }

  function removeSubject(index: number) {
    onSubjectsChange(
      subjects.filter((_, subjectIndex) => subjectIndex !== index),
    );
  }

  function handleSubjectNameChange(index: number, name: string) {
    const current = subjects[index];
    if (!current) return;

    const previousSuggestedCode = toProgramCode(current.name);
    const nextSuggestedCode = toProgramCode(name);
    const shouldRefreshCode =
      !current.code || current.code === previousSuggestedCode;

    updateSubject(index, {
      name,
      ...(shouldRefreshCode ? { code: nextSuggestedCode } : {}),
    });
  }

  function addClassMapping(subjectIndex: number) {
    const current = subjects[subjectIndex];
    if (!current || availableClasses.length === 0) return;

    updateSubject(subjectIndex, {
      classMappings: [
        ...current.classMappings,
        {
          classCode: availableClasses[0].code,
          programCode: null,
          isCompulsory: true,
        },
      ],
    });
  }

  function updateClassMapping(
    subjectIndex: number,
    mappingIndex: number,
    patch: Partial<OnboardingSubjectInput["classMappings"][number]>,
  ) {
    const current = subjects[subjectIndex];
    if (!current) return;

    updateSubject(subjectIndex, {
      classMappings: current.classMappings.map((mapping, index) =>
        index === mappingIndex
          ? {
              ...mapping,
              ...patch,
              ...(patch.classCode && patch.classCode !== mapping.classCode
                ? { programCode: null }
                : {}),
            }
          : mapping,
      ),
    });
  }

  function removeClassMapping(subjectIndex: number, mappingIndex: number) {
    const current = subjects[subjectIndex];
    if (!current) return;

    updateSubject(subjectIndex, {
      classMappings: current.classMappings.filter(
        (_, index) => index !== mappingIndex,
      ),
    });
  }

  return (
    <section className="p-4 sm:p-7 lg:p-9">
      <StepHeader
        eyebrow="Step 5"
        icon={<BookOpen className="h-5 w-5" />}
        title="Configure your school subjects"
        description="Start with the curriculum suggestions, then add, remove or customise subjects. Allocate each subject to a class and, where applicable, to one or more specific departments."
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Subjects</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{subjects.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Classes available</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{availableClasses.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Allocations</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {subjects.reduce((total, subject) => total + subject.classMappings.length, 0)}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E9DFC9] bg-[#F5F0E7]/80 p-4 dark:border-[#D5AD63]/40 dark:bg-[#173653]/[0.08] sm:flex-row sm:items-start">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#173653] dark:text-[#173653]/70" />
        <div>
          <p className="text-sm font-semibold text-[#173653] dark:text-[#F5F0E7]">
            Your school stays in control
          </p>
          <p className="mt-1 text-xs leading-5 text-[#173653] dark:text-[#D5AD63]">
            These are your school's own subject records. You can continue adding,
            editing and allocating subjects from Academic Management after setup.
            Leaving this list empty is allowed; you can configure subjects later.
          </p>
        </div>
      </div>

      {!programEnabled && subjects.some((subject) =>
        subject.classMappings.some((mapping) => Boolean(mapping.programCode)),
      ) && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-300">
          Academic pathways are turned off, but some suggested allocations still refer to a {programLabel.toLowerCase()}.
          Change those allocations to “Whole class” before continuing.
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Subject catalogue
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {subjects.length} subject{subjects.length === 1 ? "" : "s"} configured.
            Each subject needs at least one class allocation.
          </p>
        </div>
        <button
          type="button"
          onClick={addSubject}
          disabled={availableClasses.length === 0}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--onboarding-primary)]/30 bg-[var(--onboarding-primary)]/5 px-4 text-sm font-semibold text-[var(--onboarding-primary)] transition hover:bg-[var(--onboarding-primary)]/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            No subjects added yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">
            Add your school's subjects now, or continue without them and configure
            the subject catalogue later from Academic Management.
          </p>
          <button
            type="button"
            onClick={addSubject}
            disabled={availableClasses.length === 0}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--onboarding-primary)] px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add your first subject
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {subjects.map((subject, subjectIndex) => (
            <article
              key={`${subject.code || "new-subject"}-${subjectIndex}`}
              className="rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--onboarding-primary)]/10 text-xs font-bold text-[var(--onboarding-primary)]">
                    {subjectIndex + 1}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {subject.name.trim() || `New subject ${subjectIndex + 1}`}
                    </h4>
                    <p className="text-[11px] text-slate-400">{subject.code || "Subject code required"}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeSubject(subjectIndex)}
                  aria-label={`Remove ${subject.name || `subject ${subjectIndex + 1}`}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid min-w-0 gap-3 sm:gap-4 sm:grid-cols-2">
                <FormField label="Subject name" required>
                  <input
                    value={subject.name}
                    onChange={(event) => handleSubjectNameChange(subjectIndex, event.target.value)}
                    placeholder="e.g. Mathematics"
                    maxLength={80}
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Unique subject code" required hint="2–30 characters">
                  <input
                    value={subject.code}
                    onChange={(event) =>
                      updateSubject(subjectIndex, {
                        code: event.target.value.toUpperCase().replace(/\s+/g, "_"),
                      })
                    }
                    placeholder="e.g. MATHEMATICS"
                    maxLength={30}
                    className={inputClass}
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <FormField label="Description" hint="Optional">
                    <input
                      value={subject.description ?? ""}
                      onChange={(event) => updateSubject(subjectIndex, { description: event.target.value })}
                      placeholder="Brief description of this subject"
                      maxLength={500}
                      className={inputClass}
                    />
                  </FormField>
                </div>
              </div>

              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={subject.isCompulsory}
                  onChange={(event) => updateSubject(subjectIndex, { isCompulsory: event.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[var(--onboarding-primary)] focus:ring-[var(--onboarding-primary)]"
                />
                Compulsory by default in the school subject catalogue
              </label>

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Class allocations
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-400">
                      Allocate this subject to a whole class or to a specific {programLabel.toLowerCase()}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addClassMapping(subjectIndex)}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add allocation
                  </button>
                </div>

                {subject.classMappings.length === 0 ? (
                  <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                    Add at least one class allocation before continuing.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {subject.classMappings.map((mapping, mappingIndex) => {
                      const eligiblePrograms = programs.filter((program) =>
                        program.classCodes.some(
                          (classCode) =>
                            classCode.toUpperCase() === mapping.classCode.toUpperCase(),
                        ),
                      );

                      return (
                        <div
                          key={`${subjectIndex}-${mappingIndex}`}
                          className="grid gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                        >
                          <FormField label="Class">
                            <select
                              value={mapping.classCode}
                              onChange={(event) =>
                                updateClassMapping(subjectIndex, mappingIndex, {
                                  classCode: event.target.value,
                                })
                              }
                              className={inputClass}
                            >
                              <option value="">Select class</option>
                              {availableClasses.map((academicClass) => (
                                <option key={academicClass.id} value={academicClass.code}>
                                  {academicClass.name} · {academicClass.levelName}
                                </option>
                              ))}
                            </select>
                          </FormField>

                          <FormField
                            label={programEnabled ? `${programLabel} scope` : "Allocation scope"}
                          >
                            <select
                              value={mapping.programCode ?? ""}
                              onChange={(event) =>
                                updateClassMapping(subjectIndex, mappingIndex, {
                                  programCode: event.target.value || null,
                                })
                              }
                              disabled={(!programEnabled && !mapping.programCode) || (eligiblePrograms.length === 0 && !mapping.programCode)}
                              className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              <option value="">
                                {programEnabled ? "Whole class / all departments" : "Whole class"}
                              </option>
                              {eligiblePrograms.map((program) => (
                                <option key={program.code} value={program.code}>
                                  {program.name}
                                </option>
                              ))}
                            </select>
                          </FormField>

                          <div className="flex items-end gap-3 sm:pb-1">
                            <label className="inline-flex min-h-11 items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                              <input
                                type="checkbox"
                                checked={mapping.isCompulsory}
                                onChange={(event) =>
                                  updateClassMapping(subjectIndex, mappingIndex, {
                                    isCompulsory: event.target.checked,
                                  })
                                }
                                className="h-4 w-4 rounded border-slate-300 text-[var(--onboarding-primary)]"
                              />
                              Compulsory
                            </label>
                            <button
                              type="button"
                              onClick={() => removeClassMapping(subjectIndex, mappingIndex)}
                              aria-label="Remove class allocation"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {programEnabled && programs.length === 0 && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
          Your {programLabel.toLowerCase()} feature is enabled but no {programLabel.toLowerCase()}s are configured. Whole-class subject allocations are still available.
        </p>
      )}

      <p className="mt-5 text-[11px] leading-5 text-slate-400">
        Note: A whole-class allocation cannot coexist with department-specific
        allocations for the same subject and class. You can use multiple distinct
        departments for one subject where needed.
      </p>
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
    <section className="p-4 sm:p-7 lg:p-9">
      <StepHeader
        eyebrow="Step 5"
        icon={<CalendarDays className="h-5 w-5" />}
        title="Configure your academic session"
        description="Tell us about the academic session your school is currently operating."
      />

      <div className="mt-8 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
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

          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[var(--onboarding-primary)] shadow-sm dark:bg-slate-900">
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
                      ? "bg-[var(--onboarding-primary)]/10 font-semibold text-[var(--onboarding-primary)]"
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
  sectionEnabled: boolean;
  programEnabled: boolean;
  programLabel: string;
  programs: OnboardingProgramInput[];
  subjects: OnboardingSubjectInput[];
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
  sectionEnabled,
  programEnabled,
  programLabel,
  programs,
  subjects,
}: ConfirmStepProps) {
  const currentTerm =
    template.terms.find(
      (term) =>
        term.code ===
        currentTermCode,
    );
  const displayProgramLabel = programLabel.trim() || "Department";

  return (
    <section className="p-4 sm:p-7 lg:p-9">
      <StepHeader
        eyebrow="Step 7"
        icon={<CheckCircle2 className="h-5 w-5" />}
        title="Everything looks good"
        description="Review your setup before we create your school's academic structure."
      />

      <div className="mt-8 grid min-w-0 gap-3 sm:gap-4 sm:grid-cols-2">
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
          description={
            sectionEnabled
              ? `${classCount} classes • ${sectionCount > 0 ? `${sectionCount} sections` : "sections enabled"} • ${termCount} terms`
              : `${classCount} classes • whole-class structure • ${termCount} terms`
          }
        />

        <ReviewCard
          icon={<Users className="h-4 w-4" />}
          label="Class sections"
          value={sectionEnabled ? "Enabled" : "Not used"}
          description={
            sectionEnabled
              ? sectionCount > 0
                ? `${sectionCount} template section suggestions will be created`
                : "No preset sections; you can add them later"
              : "Students will be enrolled and marked present by class"
          }
        />

        <ReviewCard
          icon={<Users className="h-4 w-4" />}
          label={`${displayProgramLabel} setup`}
          value={programEnabled ? `${programs.length} configured` : "Disabled"}
          description={programEnabled ? `${displayProgramLabel}s will be available during student placement` : "Students will be placed directly into classes"}
        />

        <ReviewCard
          icon={<BookOpen className="h-4 w-4" />}
          label="Subject catalogue"
          value={`${subjects.length} subjects`}
          description={
            subjects.length > 0
              ? `${subjects.reduce((total, subject) => total + subject.classMappings.length, 0)} class allocations`
              : "No subjects added yet; you can configure them later"
          }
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

      {subjects.length > 0 && (
        <div className="mt-6 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Subject allocations
          </h3>
          <div className="mt-3 space-y-3">
            {subjects.map((subject, index) => (
              <div
                key={`${subject.code}-${index}`}
                className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {subject.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {subject.code} · {subject.isCompulsory ? "Compulsory catalogue subject" : "Optional catalogue subject"}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                    {subject.classMappings.length} allocations
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {subject.classMappings.map((mapping, mappingIndex) => {
                    const className = template.levels
                      .flatMap((level) => level.classes)
                      .find((item) => item.code.toUpperCase() === mapping.classCode.toUpperCase())?.name
                      ?? mapping.classCode;
                    const programName = mapping.programCode
                      ? programs.find((item) => item.code.toUpperCase() === mapping.programCode?.toUpperCase())?.name
                      : null;

                    return (
                      <span
                        key={`${mapping.classCode}-${mapping.programCode ?? "all"}-${mappingIndex}`}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        {className}{programName ? ` · ${programName}` : " · All departments"}
                        {mapping.isCompulsory ? " · Compulsory" : " · Optional"}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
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
              session, terms, levels and classes
              {sectionEnabled
                ? sectionCount > 0
                  ? ` with ${sectionCount} suggested sections`
                  : " with sections enabled; you can add sections later"
                : " without separate sections"}
              {programEnabled ? `, ${programLabel.toLowerCase()}s` : ""}, and {subjects.length} subjects with their class allocations from this setup.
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
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--onboarding-primary)]">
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
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[var(--onboarding-primary)] shadow-sm dark:bg-slate-900">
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
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--onboarding-primary)]/10 text-[var(--onboarding-primary)]">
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
    <div className="flex min-h-screen items-center justify-center bg-[#F4F3EF] px-4 py-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#173653] text-white shadow-lg shadow-[#173653]/20">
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

function OnboardingSummaryError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F3EF] px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-[#E6E0D5] bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F0E7] text-[#173653]">
          <School className="h-5 w-5" />
        </div>
        <h2 className="mt-5 text-lg font-bold text-[#173653]">
          Unable to check your school setup
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          SchoolOS could not retrieve your saved school configuration. Please retry before continuing.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#173653] px-5 text-sm font-semibold text-white transition hover:bg-[#21496B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5AD63] focus-visible:ring-offset-2 sm:w-auto"
        >
          Retry
        </button>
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
    <div className="flex min-h-screen items-center justify-center bg-[var(--onboarding-background)] px-4">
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
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[var(--onboarding-primary)] px-5 text-sm font-semibold text-white"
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
  "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--onboarding-primary)] focus:ring-4 focus:ring-[var(--onboarding-accent)]/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500";