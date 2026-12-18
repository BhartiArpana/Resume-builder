"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import type { IWorkExperience } from "@/types/resume.types";
import { useAI } from "@/features/aiLayer/hook/useAi";
import { useResume } from "@/features/resumeLayer/hook/useResume";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 3;

interface ExperienceFormData {
  position: string;
  company: string;
  startDate: string;
  endDate: string;
  experienceLevel: string;
  techStack: string;
  responsibilities: string;
  description: string;
}

const emptyForm: ExperienceFormData = {
  position: "",
  company: "",
  startDate: "",
  endDate: "",
  experienceLevel: "",
  techStack: "",
  responsibilities: "",
  description: "",
};

const inputClass =
  "w-full rounded-lg border border-[#E5D2CE] bg-white px-3 py-2 text-sm text-[#4D3437] outline-none transition placeholder:text-[#B49A9A] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

const labelClass = "mb-1 block text-xs font-medium text-[#59383D] sm:text-[13px]";

type Props = {
  initialExperiences?: IWorkExperience[];
  isFromPreview?: boolean;
  onBack: (experiences: IWorkExperience[]) => void;
};

export default function ExperienceForm({
  initialExperiences = [],
  isFromPreview = false,
  onBack,
}: Props) {
  const router = useRouter();
  const params = useParams();
  const resumeId = params.resumeId as string;

  const previewPath = `/resume/${resumeId}/preview`;

  const { handleUpdateResume } = useResume();
  const {
    handleGenerateExperienceDescription,
    loading: aiLoading,
    error: aiError,
  } = useAI();

  const [experiences, setExperiences] =
    useState<IWorkExperience[]>(initialExperiences);
  const [form, setForm] = useState<ExperienceFormData>(emptyForm);
  const [showForm, setShowForm] = useState(initialExperiences.length === 0);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [generated, setGenerated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // AI hook ka error bhi same popup me
  useEffect(() => {
    if (aiError) setErrorMsg(aiError);
  }, [aiError]);

  const updateField = (field: keyof ExperienceFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setGenerated(false);
    setEditingIndex(null);
    setErrorMsg("");
  };

  const handleGenerateDescription = async () => {
    if (
      !form.position.trim() &&
      !form.responsibilities.trim() &&
      !form.techStack.trim()
    ) {
      setErrorMsg(
        "Please enter your job position, responsibilities or tech stack to generate a description."
      );
      return;
    }

    setErrorMsg("");

    const result = await handleGenerateExperienceDescription({
      jobRole: form.position,
      experienceLevel: form.experienceLevel,
      techStack: form.techStack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      responsibilities: form.responsibilities,
    });

    if (result?.experienceDescription) {
      const description = Array.isArray(result.experienceDescription)
        ? result.experienceDescription.join("\n")
        : result.experienceDescription;

      setForm((prev) => ({ ...prev, description }));
      setGenerated(true);
    }
  };

  const handleDone = () => {
    const experience: IWorkExperience = {
      position: form.position,
      company: form.company,
      startDate: form.startDate,
      endDate: form.endDate,
      description: form.description,
      techStack: form.techStack,
    };

    if (editingIndex !== null) {
      setExperiences((prev) =>
        prev.map((item, i) => (i === editingIndex ? experience : item))
      );
    } else {
      setExperiences((prev) => [...prev, experience]);
    }

    resetForm();
    setShowForm(false);
  };

  const handleEdit = (index: number) => {
    const exp = experiences[index];

    setForm({
      position: exp.position,
      company: exp.company,
      startDate: exp.startDate,
      endDate: exp.endDate,
      experienceLevel: "",
      techStack: exp.techStack || "",
      responsibilities: "",
      description: exp.description,
    });

    setEditingIndex(index);
    setGenerated(true);
    setShowForm(true);
  };

  const handleDelete = (index: number) => {
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddExperience = () => {
    resetForm();
    setShowForm(true);
  };

  const handleContinue = async () => {
    if (showForm || saving) return;

    setSaving(true);
    setErrorMsg("");

    try {
      // DB me sirf workExperience jayega
      const updatedResume = await handleUpdateResume(resumeId, {
        workExperience: experiences,
      });

      if (updatedResume) {
        // preview se aaye the to preview, warna next step
        router.push(
          isFromPreview
            ? previewPath
            : getStepPath(resumeId, CURRENT_STEP + 1)
        );
      } else {
        setErrorMsg("Experience could not be saved. Please try again.");
      }
    } catch (err) {
      console.error("Failed to save work experience:", err);
      setErrorMsg("Something went wrong while saving experience.");
    } finally {
      setSaving(false);
    }
  };

  const handlePrevious = () => {
    if (isFromPreview) {
      router.push(previewPath);
    } else {
      onBack(experiences);
    }
  };

  return (
    <>
      <LoadingUI
        show={saving || aiLoading}
        message={
          aiLoading ? "Generating your description..." : "Saving your experience..."
        }
      />

      <ErrorMessage
        show={Boolean(errorMsg)}
        message={errorMsg}
        onClose={() => setErrorMsg("")}
      />

      <div className="space-y-3">
        {/* Added experiences */}
        {experiences.length > 0 && (
          <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm">
            <p className="mb-2.5 text-[11px] font-bold tracking-wider text-[#80666A]">
              ADDED EXPERIENCES ({experiences.length})
            </p>

            <div className="flex max-h-48 flex-col gap-2 overflow-y-auto pr-1">
              {experiences.map((exp, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#F0E3DF] bg-[#F8F4E7]/60 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-[#722F37]">
                      {exp.position || "Position not specified"}
                    </h4>
                    <p className="truncate text-xs text-[#806D6F]">
                      {exp.company || "Company not specified"} ·{" "}
                      {exp.startDate || "Start"} - {exp.endDate || "Present"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(index)}
                      className="rounded-lg border border-[#E5D2CE] px-2.5 py-1 text-xs font-medium text-[#722F37] hover:bg-[#F3E2DF]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
                      className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Add another */}
        {!showForm && (
          <button
            type="button"
            onClick={handleAddExperience}
            className="w-full rounded-xl border-2 border-dashed border-[#D07A81] bg-[#FFFEFA] px-4 py-3 text-sm font-semibold text-[#722F37] transition hover:bg-[#F3E2DF]"
          >
            + Add Another Experience
          </button>
        )}

        {/* Form */}
        {showForm && (
          <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                {editingIndex !== null ? "EDIT EXPERIENCE" : "ADD EXPERIENCE"}
              </p>
              <span className="text-[11px] text-[#A58E90]">
                All fields are optional
              </span>
            </div>

            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Job Position</label>
                <input
                  type="text"
                  value={form.position}
                  onChange={(e) => updateField("position", e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Company Name</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  placeholder="Enter company name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => updateField("startDate", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => updateField("endDate", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Experience Level</label>
                <select
                  value={form.experienceLevel}
                  onChange={(e) => updateField("experienceLevel", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select level</option>
                  <option value="Intern">Intern</option>
                  <option value="Entry Level">Entry Level</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior Level">Senior Level</option>
                  <option value="Lead">Lead</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Tech Stack</label>
                <input
                  type="text"
                  value={form.techStack}
                  onChange={(e) => updateField("techStack", e.target.value)}
                  placeholder="React, Next.js, TypeScript"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Responsibilities</label>
                <textarea
                  rows={3}
                  value={form.responsibilities}
                  onChange={(e) =>
                    updateField("responsibilities", e.target.value)
                  }
                  placeholder="Describe your roles and responsibilities..."
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateDescription}
              disabled={aiLoading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#722F37] bg-[#F3E2DF] px-4 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#EED4D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              ✦ {aiLoading ? "Generating..." : "Generate Description with AI"}
            </button>

            {/* Description: AI se aaye ya user khud likhna chahe */}
            {generated ? (
              <div className="mt-3">
                <label className={labelClass}>Experience Description</label>
                <textarea
                  rows={5}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Your generated description will appear here..."
                  className={`${inputClass} resize-none`}
                />
                <p className="mt-1 text-[11px] text-[#A58E90]">
                  You can edit the generated description.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setGenerated(true)}
                className="mt-2 text-xs font-medium text-[#722F37] hover:underline"
              >
                or write the description yourself
              </button>
            )}

            <div className="mt-4 flex flex-col-reverse gap-2.5 border-t border-[#F0E3DF] pt-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="rounded-xl border border-[#E5D2CE] px-5 py-2 text-sm font-semibold text-[#806D6F] hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDone}
                className="rounded-xl bg-[#722F37] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#5D252D]"
              >
                Done
              </button>
            </div>
          </section>
        )}

        {/* Footer */}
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
            onClick={handleContinue}
            disabled={showForm || saving}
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
    </>
  );
}