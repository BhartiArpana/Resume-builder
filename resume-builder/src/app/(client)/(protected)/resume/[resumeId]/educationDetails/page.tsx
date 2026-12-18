"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { Plus, Trash2, Pencil, GraduationCap, X } from "lucide-react";

import type { RootState } from "@/lib/store/app.store";
import type { IEducation } from "@/types/resume.types";
import { useResume } from "@/features/resumeLayer/hook/useResume";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 5;

const initialForm: IEducation = {
  institute: "",
  degree: "",
  startDate: "",
  endDate: "",
};

const inputClass =
  "w-full rounded-lg border border-[#E5D2CE] bg-white px-3 py-2 text-sm text-[#4D3437] outline-none transition placeholder:text-[#B49A9A] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

const labelClass = "mb-1 block text-xs font-medium text-[#59383D] sm:text-[13px]";

// Backend date "2023-01-01T00:00:00.000Z" -> "2023-01-01" (input type="date" ke liye)
const toDateInput = (value?: string | Date | null) =>
  value ? String(value).slice(0, 10) : "";

const normalizeEducation = (list: IEducation[]): IEducation[] =>
  list.map((item) => ({
    ...item,
    institute: item.institute ?? "",
    degree: item.degree ?? "",
    startDate: toDateInput(item.startDate),
    endDate: toDateInput(item.endDate),
  }));

function EducationStep() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = params.resumeId as string;

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";
  const previewPath = `/resume/${resumeId}/preview`;

  const resume = useSelector((state: RootState) => state.resume.resume);
  const { handleGetResume, handleUpdateResume } = useResume();

  const [fetched, setFetched] = useState(false);
  const [ready, setReady] = useState(false);

  const [form, setForm] = useState<IEducation>(initialForm);
  const [educationList, setEducationList] = useState<IEducation[]>([]);
  const [showForm, setShowForm] = useState(true);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const formHasData = Boolean(
    form.institute.trim() || form.degree.trim() || form.startDate || form.endDate
  );

  /* 1. Page khulte hi backend se resume mangao */
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await handleGetResume(resumeId);
      } catch {
        // fetch fail ho to form empty hi rahega
      } finally {
        if (active) setFetched(true);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  /* 2. Data aane ke baad ek baar education set karo (user ki editing overwrite nahi hogi) */
  useEffect(() => {
    if (!fetched || ready) return;

    // redux me kisi purane resume ka data ho sakta hai, use ignore karo
    const loadedId = (resume as { _id?: string } | null)?._id;
    const isStale = Boolean(loadedId) && loadedId !== resumeId;

    const existing = isStale ? [] : normalizeEducation(resume?.education ?? []);

    setEducationList(existing);
    // education hai to list dikhao, nahi hai to seedha empty form
    setShowForm(existing.length === 0);
    setReady(true);
  }, [fetched, ready, resume, resumeId]);

  const handleChange = (field: keyof IEducation, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditIndex(null);
    setError("");
  };

  const handleOpenForm = () => {
    resetForm();
    setShowForm(true);
  };

  const handleCloseForm = () => {
    resetForm();
    setShowForm(false);
  };

  // Form validate karke education object return karta hai, invalid ho to null
  const buildEducationFromForm = (): IEducation | null => {
    const { institute, degree, startDate, endDate } = form;

    if (!institute.trim() || !degree.trim() || !startDate || !endDate) {
      setError("Please fill all education details.");
      return null;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError("End date cannot be earlier than start date.");
      return null;
    }

    return {
      institute: institute.trim(),
      degree: degree.trim(),
      startDate,
      endDate,
    };
  };

  // "Save & Add Another" / "Update Education"
  const handleSubmitEducation = () => {
    const education = buildEducationFromForm();
    if (!education) return;

    if (editIndex !== null) {
      setEducationList((prev) =>
        prev.map((item, i) => (i === editIndex ? education : item))
      );
    } else {
      setEducationList((prev) => [...prev, education]);
    }

    handleCloseForm();
  };

  const handleEdit = (index: number) => {
    setForm({ ...educationList[index] });
    setEditIndex(index);
    setShowForm(true);
    setError("");
  };

  const handleDelete = (index: number) => {
    const remaining = educationList.length - 1;

    setEducationList((prev) => prev.filter((_, i) => i !== index));

    if (editIndex === index) {
      handleCloseForm();
    } else if (editIndex !== null && editIndex > index) {
      setEditIndex((prev) => (prev !== null ? prev - 1 : null));
    }

    // Saare records delete ho gaye to form dikhao, taaki naya add kar sako
    if (remaining === 0) {
      setShowForm(true);
    }
  };

  const handleSaveAndContinue = async () => {
    setError("");

    let finalList = educationList;

    // Form khula hai aur usme data hai -> pehle usko add karo
    if (showForm && formHasData) {
      const education = buildEducationFromForm();
      if (!education) return;

      finalList =
        editIndex !== null
          ? educationList.map((item, i) => (i === editIndex ? education : item))
          : [...educationList, education];
    }

    // Normal flow me kam se kam 1 record chahiye.
    // Preview se edit karte waqt user saare records hata bhi sakta hai.
    if (finalList.length === 0 && !isFromPreview) {
      setError("Please add at least one education record.");
      return;
    }

    try {
      setSaving(true);

      // DB me sirf education jayega
      const result = await handleUpdateResume(resumeId, {
        education: finalList,
      });

      if (!result) {
        setError("Unable to save your education. Please try again.");
        return;
      }

      // preview se aaye the to preview, warna next step
      router.push(
        isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP + 1)
      );
    } catch (err) {
      console.error("Save education error:", err);
      setError("Something went wrong while saving education.");
    } finally {
      setSaving(false);
    }
  };

  const handlePrevious = () => {
    router.push(
      isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP - 1)
    );
  };

  // Preview se aaye ho to khali hone par bhi save ho sakta hai
  const saveDisabled =
    saving || (!isFromPreview && educationList.length === 0 && !formHasData);

  return (
    <>
      <LoadingUI
        show={!ready || saving}
        message={saving ? "Saving your education..." : "Loading your details..."}
      />

      <ErrorMessage
        show={Boolean(error)}
        message={error}
        onClose={() => setError("")}
      />

      <StepShell
        step={CURRENT_STEP}
        title="Your education."
        subtitle="Add your academic background, qualifications and study duration."
      >
        {ready && (
          <div className="space-y-3">
            {/* ===== Added education ===== */}
            {educationList.length > 0 && (
              <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                    ADDED EDUCATION ({educationList.length})
                  </p>

                  {!showForm && (
                    <button
                      type="button"
                      onClick={handleOpenForm}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#722F37] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5D252D]"
                    >
                      <Plus size={14} />
                      Add Education
                    </button>
                  )}
                </div>

                <div className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
                  {educationList.map((edu, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#F0E3DF] bg-[#F8F4E7]/60 px-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#722F37]">
                          <GraduationCap size={18} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-[#722F37]">
                            {edu.degree}
                          </h3>
                          <p className="truncate text-xs text-[#806D6F]">
                            {edu.institute} · {edu.startDate} — {edu.endDate}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(index)}
                          aria-label="Edit education"
                          className="rounded-md p-1.5 text-[#806B66] transition hover:bg-white hover:text-[#722F37]"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(index)}
                          aria-label="Delete education"
                          className="rounded-md p-1.5 text-[#806B66] transition hover:bg-[#FBEDEF] hover:text-[#A33F4C]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ===== Form ===== */}
            {showForm && (
              <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                    {editIndex !== null ? "EDIT EDUCATION" : "ADD EDUCATION"}
                  </p>

                  {educationList.length > 0 && (
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      aria-label="Close form"
                      className="rounded-full border border-[#E5D2CE] p-1.5 text-[#806B66] transition hover:bg-[#F8F4E7]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Institution / University{" "}
                      <span className="text-[#D07A81]">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.institute}
                      onChange={(e) => handleChange("institute", e.target.value)}
                      placeholder="e.g. University of Delhi"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Degree / Qualification{" "}
                      <span className="text-[#D07A81]">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.degree}
                      onChange={(e) => handleChange("degree", e.target.value)}
                      placeholder="e.g. B.Tech in Computer Science"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Start Date <span className="text-[#D07A81]">*</span>
                    </label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => handleChange("startDate", e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      End Date <span className="text-[#D07A81]">*</span>
                    </label>
                    <input
                      type="date"
                      value={form.endDate}
                      min={form.startDate || undefined}
                      onChange={(e) => handleChange("endDate", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-col-reverse gap-2.5 border-t border-[#F0E3DF] pt-3 sm:flex-row sm:justify-end">
                  {educationList.length > 0 && (
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className="rounded-xl border border-[#E5D2CE] px-5 py-2 text-sm font-semibold text-[#806D6F] hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSubmitEducation}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#722F37] px-5 py-2 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7]"
                  >
                    <Plus size={15} />
                    {editIndex !== null
                      ? "Update Education"
                      : "Save & Add Another"}
                  </button>
                </div>
              </section>
            )}

            {showForm && educationList.length === 0 && (
              <p className="text-center text-[11px] text-[#A58E90]">
                Only one education? Just click Save & Continue.
              </p>
            )}

            {/* ===== Footer ===== */}
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={saving}
                className="rounded-xl border border-[#722F37] px-5 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7] disabled:opacity-50"
              >
                {isFromPreview ? "← Back to Preview" : "← Previous"}
              </button>

              <button
                type="button"
                onClick={handleSaveAndContinue}
                disabled={saveDisabled}
                className="rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D252D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : isFromPreview
                    ? "Save & Back to Preview"
                    : "Save & Continue →"}
              </button>
            </div>
          </div>
        )}
      </StepShell>
    </>
  );
}

// useSearchParams ko Suspense chahiye, warna build me error aata hai
export default function EducationDetailsPage() {
  return (
    <Suspense fallback={null}>
      <EducationStep />
    </Suspense>
  );
}