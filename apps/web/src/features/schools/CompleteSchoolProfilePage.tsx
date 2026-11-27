import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";

import {
  Check,
  ChevronRight,
  Globe2,
  ImagePlus,
  MapPin,
  Palette,
  School,
  UploadCloud,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { api } from "../../lib/api";
import { useTheme } from "../../features/theme/useTheme";

type School = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
};

type SchoolResponse = {
  success: boolean;
  message: string;
  data: School;
};

type UpdateSchoolResponse = {
  success: boolean;
  message: string;
  data: School;
};

type LogoUploadSignatureResponse = {
  success: boolean;
  message: string;
  data: {
    timestamp: number;
    signature: string;
    folder: string;
    cloudName: string;
    apiKey: string;
  };
};

export default function CompleteSchoolProfilePage() {
  const navigate = useNavigate();
  const { setSchoolTheme } = useTheme();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "Nigeria",
    logoUrl: "",
    primaryColor: "#1E3A8A",
    secondaryColor: "#D4AF37",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");

  useEffect(() => {
    async function loadSchool() {
      try {
        const response =
          await api<SchoolResponse>("/schools/me");

        const school = response.data;

        setForm({
          name: school.name ?? "",
          email: school.email ?? "",
          phone: school.phone ?? "",
          address: school.address ?? "",
          city: school.city ?? "",
          state: school.state ?? "",
          country: school.country ?? "Nigeria",
          logoUrl: school.logoUrl ?? "",
          primaryColor:
            school.primaryColor ?? "#1E3A8A",
          secondaryColor:
            school.secondaryColor ?? "#D4AF37",
        });

        setLogoPreview(school.logoUrl ?? "");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load school information.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadSchool();
  }, []);

  function handleChange(
    field: keyof typeof form,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleLogoUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Logo must be smaller than 5MB.");
      return;
    }

    setLogoUploading(true);

    const toastId = toast.loading(
      "Preparing logo upload...",
    );

    try {
      /*
       * 1. Get signed Cloudinary upload credentials
       *    from SchoolOS.
       */
      const signatureResponse =
        await api<LogoUploadSignatureResponse>(
          "/schools/me/logo-upload-signature",
        );

      const {
        timestamp,
        signature,
        folder,
        cloudName,
        apiKey,
      } = signatureResponse.data;

      /*
       * 2. Upload directly to Cloudinary.
       */
      const formData = new FormData();

      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append(
        "timestamp",
        String(timestamp),
      );
      formData.append("signature", signature);
      formData.append("folder", folder);

      toast.loading(
        "Uploading school logo...",
        {
          id: toastId,
        },
      );

      const cloudinaryResponse =
        await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          },
        );

      const cloudinaryData =
        await cloudinaryResponse.json();

      if (!cloudinaryResponse.ok) {
        throw new Error(
          cloudinaryData?.error?.message ||
            "Cloudinary failed to upload the logo.",
        );
      }

      if (
        !cloudinaryData.public_id ||
        !cloudinaryData.secure_url
      ) {
        throw new Error(
          "Cloudinary returned an invalid upload response.",
        );
      }

      /*
       * 3. Send the Cloudinary asset to SchoolOS.
       *    The API verifies that the asset belongs
       *    to this school before saving it.
       */
      toast.loading(
        "Verifying school logo...",
        {
          id: toastId,
        },
      );

      const response =
        await api<UpdateSchoolResponse>(
          "/schools/me/logo",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              publicId:
                cloudinaryData.public_id,
              secureUrl:
                cloudinaryData.secure_url,
            }),
          },
        );

      /*
       * 4. Update local state.
       */
      const savedLogoUrl =
        response.data.logoUrl ??
        cloudinaryData.secure_url;

      setForm((current) => ({
        ...current,
        logoUrl: savedLogoUrl,
      }));

      setLogoPreview(savedLogoUrl);

      toast.success(
        response.message ||
          "School logo uploaded successfully.",
        {
          id: toastId,
          description:
            "Your school logo has been updated.",
        },
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to upload school logo.",
        {
          id: toastId,
        },
      );
    } finally {
      setLogoUploading(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("School name is required.");
      return;
    }

    if (!form.email.trim()) {
      toast.error("School email is required.");
      return;
    }

    if (logoUploading) {
      toast.error(
        "Please wait for the logo upload to finish.",
      );
      return;
    }

    setSaving(true);

    const toastId = toast.loading(
      "Saving your school profile...",
    );

    try {
      const response =
        await api<UpdateSchoolResponse>(
          "/schools/me",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: form.name.trim(),
              email: form.email.trim(),
              phone:
                form.phone.trim() || undefined,
              address:
                form.address.trim() || undefined,
              city:
                form.city.trim() || undefined,
              state:
                form.state.trim() || undefined,
              country:
                form.country.trim() || undefined,
              primaryColor:
                form.primaryColor.trim() ||
                undefined,
              secondaryColor:
                form.secondaryColor.trim() ||
                undefined,
            }),
          },
        );

      /*
       * Apply the saved school branding immediately to the
       * current SchoolOS workspace. The database remains the
       * source of truth; this only synchronizes the active UI.
       */
      setSchoolTheme({
        primaryColor:
          response.data.primaryColor ??
          form.primaryColor,
        secondaryColor:
          response.data.secondaryColor ??
          form.secondaryColor,
      });

      toast.success(
        response.message ||
          "School profile saved successfully.",
        {
          id: toastId,
          description:
            "Your school information has been updated.",
        },
      );

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update school profile.",
        {
          id: toastId,
        },
      );
    } finally {
      setSaving(false);
    }
  }

  function handleSkip() {
    toast("You can complete your school profile later.", {
      description:
        "Taking you to your dashboard.",
    });

    setTimeout(() => {
      navigate("/dashboard");
    }, 500);
  }

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950">
      {/* Background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-950/20" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl dark:bg-indigo-950/20" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Top bar */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900">
              <School size={20} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                SchoolOS
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                School setup
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            Skip for now
          </button>
        </div>

        {/* Main */}
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-8">
              <div className="mb-8">
                <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
                  Almost there
                </span>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Complete your school profile
                </h1>

                <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Add your school's basic information
                  and branding to personalize your
                  SchoolOS workspace.
                </p>
              </div>

              <div className="space-y-5">
                <Step
                  number="1"
                  title="Academic setup"
                  completed
                />

                <Step
                  number="2"
                  title="School profile"
                  active
                />

                <Step
                  number="3"
                  title="Dashboard"
                />
              </div>
            </div>
          </aside>

          {/* Form */}
          <main>
            {/* Mobile heading */}
            <div className="mb-6 lg:hidden">
              <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
                School setup
              </span>

              <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Complete your school profile
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Add your school's information and
                branding.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {/* School information */}
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <SectionHeader
                  icon={<School size={19} />}
                  title="School information"
                  description="Basic information about your school."
                />

                <div className="p-5 sm:p-7">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="School name"
                      required
                      value={form.name}
                      onChange={(value) =>
                        handleChange(
                          "name",
                          value,
                        )
                      }
                      placeholder="e.g. Gracefield Academy"
                    />

                    <Field
                      label="School email"
                      required
                      type="email"
                      value={form.email}
                      onChange={(value) =>
                        handleChange(
                          "email",
                          value,
                        )
                      }
                      placeholder="school@example.com"
                    />

                    <Field
                      label="Phone number"
                      value={form.phone}
                      onChange={(value) =>
                        handleChange(
                          "phone",
                          value,
                        )
                      }
                      placeholder="+234 801 234 5678"
                    />

                    <Field
                      label="Country"
                      value={form.country}
                      onChange={(value) =>
                        handleChange(
                          "country",
                          value,
                        )
                      }
                      icon={<Globe2 size={16} />}
                    />

                    <Field
                      label="State"
                      value={form.state}
                      onChange={(value) =>
                        handleChange(
                          "state",
                          value,
                        )
                      }
                      placeholder="e.g. Lagos"
                    />

                    <Field
                      label="City"
                      value={form.city}
                      onChange={(value) =>
                        handleChange(
                          "city",
                          value,
                        )
                      }
                      placeholder="e.g. Ikeja"
                    />

                    <div className="sm:col-span-2">
                      <Field
                        label="School address"
                        value={form.address}
                        onChange={(value) =>
                          handleChange(
                            "address",
                            value,
                          )
                        }
                        placeholder="Enter your school's full address"
                        icon={<MapPin size={16} />}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Branding */}
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <SectionHeader
                  icon={<Palette size={19} />}
                  title="School branding"
                  description="Personalize the look and feel of your school."
                />

                <div className="space-y-6 p-5 sm:p-7">
                  {/* Logo */}
                  <div>
                    <div className="mb-3">
                      <p className="text-sm font-semibold text-[var(--color-text)]">
                        School logo
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                        Upload a clear school logo. PNG, JPG, WEBP and similar image formats are supported.
                      </p>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                        {logoPreview ? (
                          <img
                            src={logoPreview}
                            alt="School logo preview"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <ImagePlus
                            size={28}
                            className="text-[var(--color-text-subtle)]"
                          />
                        )}
                      </div>

                      <div className="flex-1">
                        <label
                          className={[
                            "inline-flex cursor-pointer items-center gap-2 rounded-xl",
                            "border border-[var(--color-border)]",
                            "bg-[var(--color-surface)]",
                            "px-4 py-2.5 text-sm font-semibold",
                            "text-[var(--color-text)]",
                            "transition hover:bg-[var(--color-surface-muted)]",
                            logoUploading
                              ? "pointer-events-none opacity-60"
                              : "",
                          ].join(" ")}
                        >
                          <UploadCloud size={17} />
                          {logoUploading ? "Uploading..." : "Upload logo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={logoUploading}
                            onChange={(event) => {
                              const file = event.target.files?.[0];

                              if (file) {
                                void handleLogoUpload(file);
                              }

                              event.currentTarget.value = "";
                            }}
                          />
                        </label>

                        <p className="mt-2 text-xs text-[var(--color-text-subtle)]">
                          Maximum file size: 5MB.
                        </p>
                      </div>

                      {logoPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogoPreview("");
                            setForm((current) => ({
                              ...current,
                              logoUrl: "",
                            }));
                          }}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-danger)] transition hover:bg-[var(--color-danger-soft)]"
                        >
                          <X size={16} />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Colors */}
                  <div>
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-[var(--color-text)]">
                        Brand colors
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                        These colors will be used throughout your SchoolOS workspace.
                      </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <ColorField
                        label="Primary color"
                        value={form.primaryColor}
                        onChange={(value) =>
                          handleChange("primaryColor", value)
                        }
                      />

                      <ColorField
                        label="Secondary color"
                        value={form.secondaryColor}
                        onChange={(value) =>
                          handleChange("secondaryColor", value)
                        }
                      />
                    </div>
                  </div>

                  {/* Preview */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 sm:p-5">
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-[var(--color-text)]">
                        Branding preview
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        This is how your primary and secondary colors will appear in the workspace.
                      </p>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                      <div
                        className="flex items-center justify-between gap-4 px-4 py-3"
                        style={{
                          backgroundColor:
                            form.primaryColor || "#1E3A8A",
                          color: "#FFFFFF",
                        }}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg"
                            style={{
                              backgroundColor:
                                form.secondaryColor || "#D4AF37",
                              color: "#FFFFFF",
                            }}
                          >
                            {logoPreview ? (
                              <img
                                src={logoPreview}
                                alt=""
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <School size={17} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {form.name.trim() || "Your School"}
                            </p>
                            <p className="text-[11px] opacity-75">
                              SchoolOS workspace
                            </p>
                          </div>
                        </div>

                        <span
                          className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold"
                          style={{
                            backgroundColor:
                              form.secondaryColor || "#D4AF37",
                            color: "#FFFFFF",
                          }}
                        >
                          Preview
                        </span>
                      </div>

                      <div className="grid gap-3 p-4 sm:grid-cols-3">
                        {["Students", "Teachers", "Attendance"].map(
                          (label, index) => (
                            <div
                              key={label}
                              className="rounded-xl border border-[var(--color-border)] p-3"
                            >
                              <p className="text-[11px] font-medium text-[var(--color-text-muted)]">
                                {label}
                              </p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-lg font-bold text-[var(--color-text)]">
                                  {index === 0
                                    ? "—"
                                    : index === 1
                                      ? "—"
                                      : "—"}
                                </span>
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{
                                    backgroundColor:
                                      form.primaryColor || "#1E3A8A",
                                  }}
                                />
                              </div>
                            </div>
                          ),
                        )}
                      </div>

                      <div className="border-t border-[var(--color-border)] p-4">
                        <button
                          type="button"
                          className="rounded-xl px-4 py-2 text-xs font-semibold"
                          style={{
                            backgroundColor:
                              form.primaryColor || "#1E3A8A",
                            color: "#FFFFFF",
                          }}
                        >
                          Primary action
                        </button>

                        <button
                          type="button"
                          className="ml-2 rounded-xl px-4 py-2 text-xs font-semibold"
                          style={{
                            backgroundColor:
                              form.secondaryColor || "#D4AF37",
                            color: "#FFFFFF",
                          }}
                        >
                          Secondary action
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

                  {/* Actions */}
                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={handleSkip}
                      disabled={saving || logoUploading}
                      className="inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Skip for now
                    </button>

                    <button
                      type="submit"
                      disabled={saving || logoUploading}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Check size={17} />
                      {saving ? "Saving..." : "Save & continue"}
                      {!saving && <ChevronRight size={17} />}
                    </button>
                  </div>

                  <p className="text-center text-xs leading-5 text-[var(--color-text-subtle)]">
                    You can update your school information, logo, and branding later from Settings.
                  </p>
                </form>
              </main>
            </div>
          </div>
        </div>
     
  )
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm">
          <School size={22} />
        </div>

        <div className="mt-4 h-5 w-32 animate-pulse rounded-md bg-[var(--color-surface-muted)]" />

        <p className="mt-3 text-sm text-[var(--color-text-muted)]">
          Loading your school profile...
        </p>
      </div>
    </div>
  );
}

interface StepProps {
  number: string;
  title: string;
  completed?: boolean;
  active?: boolean;
}

function Step({
  number,
  title,
  completed = false,
  active = false,
}: StepProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition",
          completed
            ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
            : active
              ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
              : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-subtle)]",
        ].join(" ")}
      >
        {completed ? <Check size={16} /> : number}
      </div>

      <div>
        <p
          className={[
            "text-sm font-semibold",
            active || completed
              ? "text-[var(--color-text)]"
              : "text-[var(--color-text-muted)]",
          ].join(" ")}
        >
          {title}
        </p>

        {active && (
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            Current step
          </p>
        )}
      </div>
    </div>
  );
}

interface SectionHeaderProps {
  icon: ReactNode;
  title: string;
  description: string;
}

function SectionHeader({
  icon,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="flex items-start gap-3 border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        {icon}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-[var(--color-text)]">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  icon?: ReactNode;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  icon,
}: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[var(--color-text)]">
        {label}
        {required && (
          <span className="ml-1 text-[var(--color-danger)]">*</span>
        )}
      </span>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]">
            {icon}
          </span>
        )}

        <input
          type={type}
          value={value}
          required={required}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={[
            "h-11 w-full rounded-xl border border-[var(--color-border)]",
            "bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]",
            "outline-none transition placeholder:text-[var(--color-text-subtle)]",
            "focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]",
            icon ? "pl-10" : "",
          ].join(" ")}
        />
      </div>
    </label>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorField({
  label,
  value,
  onChange,
}: ColorFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[var(--color-text)]">
        {label}
      </span>

      <div className="flex h-11 items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5">
        <input
          type="color"
          value={
            /^#[0-9A-Fa-f]{6}$/.test(value)
              ? value
              : "#2563EB"
          }
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent p-0"
          aria-label={`${label} picker`}
        />

        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          placeholder="#2563EB"
          maxLength={7}
          className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-subtle)]"
        />

        <div
          className="h-7 w-7 shrink-0 rounded-lg border border-black/10 dark:border-white/10"
          style={{
            backgroundColor:
              /^#[0-9A-Fa-f]{6}$/.test(value)
                ? value
                : "#2563EB",
          }}
          aria-hidden="true"
        />
      </div>

      <p className="mt-1.5 text-[11px] text-[var(--color-text-subtle)]">
        Use a 6-digit HEX color, for example #2563EB.
      </p>
    </label>
  );
}
