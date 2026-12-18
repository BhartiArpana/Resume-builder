"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";

import type { RootState } from "@/lib/store/app.store";
import type { IResume } from "@/types/resume.types";
import type { GenerateSummaryBody } from "@/types/ai-types";
import { useResume } from "@/features/resumeLayer/hook/useResume";
import { useAI } from "@/features/aiLayer/hook/useAi";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 2;

const experienceLevels = ["Fresher", "Entry Level", "Mid Level", "Senior Level"];

const inputClass =
  "w-full rounded-lg border border-[#E9DDD0] bg-white px-3 py-2 text-sm text-[#3D2929] outline-none transition placeholder:text-[#A08D82] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

const labelClass = "mb-1 block text-xs font-semibold text-[#59383D] sm:text-[13px]";

// "React, Node; MongoDB" -> ["React", "Node", "MongoDB"]
const parseSkills = (raw: string) =>
  raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

function SummaryForm() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const resumeId = params.resumeId as string;

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";
  const previewPath = `/resume/${resumeId}/preview`;

  const { resume, loading: resumeLoading } = useSelector(
    (state: RootState) => state.resume
  );
  const { handleGetResume, handleUpdateResume } = useResume();
  const {
    handleGenerateSummary,
    loading: aiLoading,
    error: aiError,
  } = useAI();

  const [experienceLevel, setExperienceLevel] = useState("Fresher");
  const [jobTitle, setJobTitle] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [summary, setSummary] = useState("");

  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  // prefill sirf ek baar ho, taaki user ki editing overwrite na ho
  const prefilled = useRef(false);

  const hasPendingSkill = skillInput.trim().length > 0;

  /* 1. Page khulte hi backend se resume mangao */
  useEffect(() => {
    if (resumeId) {
      handleGetResume(resumeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  /* 2. Data aate hi prefill karo (data nahi hai to form empty hi rahega) */
  useEffect(() => {
    if (prefilled.current || !resume) return;

    // redux me kisi purane resume ka data ho sakta hai, usse prefill mat karo
    const loadedId = (resume as { _id?: string })._id;
    if (loadedId && loadedId !== resumeId) return;

    // summary = DB me save hone wala data
    if (resume.summary) setSummary(resume.summary);
    // skills sirf AI ke input ke liye hain (is page se save nahi hote)
    if (resume.skills) setSkills(toSkillArray(resume.skills));

    prefilled.current = true;
  }, [resume, resumeId]);

  // AI hook ka error bhi same popup me dikhe
  useEffect(() => {
    if (aiError) setPageError(aiError);
  }, [aiError]);

  const handleAddSkill = () => {
    const incoming = parseSkills(skillInput);
    if (incoming.length === 0) return;

    setSkills((prev) => {
      const next = [...prev];
      incoming.forEach((skill) => {
        const exists = next.some((s) => s.toLowerCase() === skill.toLowerCase());
        if (!exists) next.push(skill);
      });
      return next;
    });

    setSkillInput("");
    setPageError("");
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((skill) => skill !== skillToRemove));
  };

  const pendingSkillMessage =
    "You typed a skill but haven't added it. Click the Add button first.";

  const handleGenerate = async () => {
    setPageError("");

    if (!jobTitle.trim()) {
      setPageError("Please enter your target job title.");
      return;
    }

    if (hasPendingSkill) {
      setPageError(pendingSkillMessage);
      return;
    }

    if (skills.length === 0) {
      setPageError("Please add at least one skill using the Add button.");
      return;
    }

    const body: GenerateSummaryBody = {
      experienceLevel,
      jobTitle: jobTitle.trim(),
      skills,
    };

    try {
      const result = (await handleGenerateSummary(body)) as
        | string
        | { summary?: string; data?: { summary?: string } }
        | null;

      const generatedSummary =
        typeof result === "string"
          ? result
          : result?.summary ?? result?.data?.summary ?? "";

      if (!generatedSummary.trim()) {
        setPageError("AI could not generate a summary. Please try again.");
        return;
      }

      setSummary(generatedSummary);
    } catch {
      setPageError("Unable to generate summary. Please try again.");
    }
  };

  const handleSave = async () => {
    setPageError("");

    if (hasPendingSkill) {
      setPageError(pendingSkillMessage);
      return;
    }

    if (!summary.trim()) {
      setPageError("Please generate or write your professional summary.");
      return;
    }

    try {
      setSaving(true);

      // DB me sirf summary jayegi
      const body: Partial<IResume> = { summary: summary.trim() };
      const result = await handleUpdateResume(resumeId, body);

      if (!result) {
        setPageError("Summary could not be saved. Please try again.");
        return;
      }

      // preview se aaye the to preview, warna next step
      router.push(
        isFromPreview
          ? previewPath
          : getStepPath(resumeId, CURRENT_STEP + 1)
      );
    } catch {
      setPageError("Something went wrong while saving your summary.");
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    router.push(
      isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP - 1)
    );
  };

  const loaderMessage = aiLoading
    ? "Generating your summary..."
    : saving
      ? "Saving your summary..."
      : "Loading your details...";

  return (
    <>
      <LoadingUI
        show={saving || aiLoading || (resumeLoading && !prefilled.current)}
        message={loaderMessage}
      />

      <ErrorMessage
        show={Boolean(pageError)}
        message={pageError}
        onClose={() => setPageError("")}
      />

      <StepShell
        wide
        step={CURRENT_STEP}
        title="Let your experience speak for itself."
        subtitle="Tell us your goal and skills. AI writes a summary, and you can edit it before saving."
      >
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          {/* ===== Left: Background ===== */}
          <section className="flex flex-col rounded-2xl border border-[#E9DDD0] bg-[#FFFCF5] p-4 shadow-sm sm:p-5">
            <p className="text-[11px] font-bold tracking-wider text-[#B47A7D]">
              01 — YOUR BACKGROUND
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Experience level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className={inputClass}
                >
                  {experienceLevels.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Target job title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Skills */}
            <div className="mt-3">
              <label className={labelClass}>Your key skills</label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  placeholder="e.g. React, Node.js, MongoDB"
                  className={`${inputClass} min-w-0 flex-1 ${
                    hasPendingSkill ? "border-[#D07A81]" : ""
                  }`}
                />

                <button
                  type="button"
                  onClick={handleAddSkill}
                  className={`rounded-lg bg-[#722F37] px-4 text-sm font-semibold text-white transition hover:bg-[#5D242C] ${
                    hasPendingSkill ? "animate-pulse ring-2 ring-[#D07A81]/50" : ""
                  }`}
                >
                  Add
                </button>
              </div>

              <p
                className={`mt-1.5 text-[11px] ${
                  hasPendingSkill ? "font-medium text-[#B4474F]" : "text-[#A08D82]"
                }`}
              >
                {hasPendingSkill
                  ? "Click Add to include this skill."
                  : "Separate multiple skills with commas, then click Add."}
              </p>

              <div className="mt-2.5 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E7C9C9] bg-[#F9EAEA] px-2.5 py-1 text-xs font-medium text-[#722F37]"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="font-bold text-[#A45E65] hover:text-[#722F37]"
                    >
                      ×
                    </button>
                  </span>
                ))}

                {skills.length === 0 && (
                  <p className="text-xs text-[#A08D82]">No skills added yet.</p>
                )}
              </div>
            </div>

            <div className="mt-auto pt-4">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={aiLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#722F37] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D242C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>✦</span>
                {aiLoading ? "Generating..." : "Generate with AI"}
              </button>
              <p className="mt-2 text-center text-[11px] text-[#A08D82]">
                You can edit the AI-generated content anytime.
              </p>
            </div>
          </section>

          {/* ===== Right: Summary ===== */}
          <section className="flex flex-col rounded-2xl border border-[#E9DDD0] bg-[#FFFCF5] p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold tracking-wider text-[#B47A7D]">
                02 — PROFESSIONAL SUMMARY
              </p>
              <span className="rounded-full bg-[#F9EAEA] px-2.5 py-0.5 text-[10px] font-semibold text-[#722F37]">
                EDITABLE
              </span>
            </div>

            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={9}
              maxLength={1500}
              placeholder="Your AI-generated summary will appear here. You can also write your own..."
              className="mt-3 w-full flex-1 resize-none rounded-lg border border-[#E9DDD0] bg-white p-3 text-sm leading-6 text-[#3D2929] outline-none placeholder:text-[#A08D82] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10"
            />

            <div className="mt-1.5 flex justify-between text-[11px] text-[#A08D82]">
              <span>Keep it clear and professional.</span>
              <span>{summary.length}/1500</span>
            </div>

            <p className="mt-3 rounded-lg border border-[#E7C9C9] bg-[#F9EAEA]/60 px-3 py-2 text-[11px] leading-5 text-[#8C7770]">
              <span className="font-semibold text-[#722F37]">✦ Tip: </span>
              Focus on your strengths, relevant skills and career goals. Avoid
              generic statements.
            </p>
          </section>
        </div>

        {/* Footer buttons */}
        <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={saving}
            className="rounded-xl border border-[#722F37] px-5 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7] disabled:opacity-50"
          >
            {isFromPreview ? "← Back to Preview" : "← Previous"}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !summary.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D242C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : isFromPreview
                ? "Save & Back to Preview"
                : "Save & Continue →"}
          </button>
        </div>
      </StepShell>
    </>
  );
}

// resume.skills string[] ho ya string, dono chal jayein
function toSkillArray(value: string | string[]): string[] {
  const arr = Array.isArray(value) ? value : value.split(",");
  return arr.map((s) => String(s).trim()).filter(Boolean);
}

// useSearchParams ko Suspense chahiye, warna build me error aata hai
export default function GenerateSummaryPage() {
  return (
    <Suspense fallback={null}>
      <SummaryForm />
    </Suspense>
  );
}