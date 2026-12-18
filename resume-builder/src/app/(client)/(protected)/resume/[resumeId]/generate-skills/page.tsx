"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { Sparkles, X, Plus } from "lucide-react";

import { useAI } from "@/features/aiLayer/hook/useAi";
import { useResume } from "@/features/resumeLayer/hook/useResume";
import type { GenerateSkillsBody } from "@/types/ai-types";
import type { RootState } from "@/lib/store/app.store";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 6;

const initialForm: GenerateSkillsBody = {
  experienceLevel: "Fresher",
  jobTitle: "",
};

const popularRoles = [
  "MERN Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "React Developer",
];

const inputClass =
  "w-full rounded-lg border border-[#E5D2CE] bg-white px-3 py-2 text-sm text-[#4D3437] outline-none transition placeholder:text-[#B49A9A] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

const labelClass = "mb-1 block text-xs font-medium text-[#59383D] sm:text-[13px]";

// "React, Node; MongoDB" -> ["React", "Node", "MongoDB"]
const parseSkills = (raw: string) =>
  raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

// Backend se skills string ho ya array, dono chalega
const toSkillArray = (value?: string | string[] | null): string[] => {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : value.split(",");
  return arr.map((s) => String(s).trim()).filter(Boolean);
};

// Duplicate (case-insensitive) hata ke merge karta hai
const mergeSkills = (existing: string[], incoming: string[]) => {
  const next = [...existing];
  incoming.forEach((skill) => {
    if (!next.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      next.push(skill);
    }
  });
  return next;
};

function SkillsStep() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = params.resumeId as string;

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";
  const previewPath = `/resume/${resumeId}/preview`;

  const {
    handleGenerateSkills,
    loading: generateLoading,
    error: generateError,
  } = useAI();
  const { handleGetResume, handleUpdateResume } = useResume();

  const {
    resume,
    loading: saveLoading,
    error: saveError,
  } = useSelector((state: RootState) => state.resume);

  const [fetched, setFetched] = useState(false);
  const [ready, setReady] = useState(false);

  const [form, setForm] = useState<GenerateSkillsBody>(initialForm);
  const [skills, setSkills] = useState<string[]>([]);
  const [manualSkill, setManualSkill] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const hasPendingSkill = manualSkill.trim().length > 0;
  const pendingSkillMessage =
    "You typed a skill but haven't added it. Click the Add button first.";

  /* 1. Page khulte hi backend se resume mangao */
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await handleGetResume(resumeId);
      } catch {
        // fetch fail ho to skills empty hi rahengi
      } finally {
        if (active) setFetched(true);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  /* 2. Data aane ke baad ek baar skills set karo (user ki editing overwrite nahi hogi) */
  useEffect(() => {
    if (!fetched || ready) return;

    // redux me kisi purane resume ka data ho sakta hai, use ignore karo
    const loadedId = (resume as { _id?: string } | null)?._id;
    const isStale = Boolean(loadedId) && loadedId !== resumeId;

    setSkills(isStale ? [] : toSkillArray(resume?.skills));
    setReady(true);
  }, [fetched, ready, resume, resumeId]);

  // AI / save ke errors bhi same popup me
  useEffect(() => {
    if (generateError) setErrorMsg(generateError);
  }, [generateError]);

  useEffect(() => {
    if (saveError) setErrorMsg(saveError);
  }, [saveError]);

  const handleChange = (field: keyof GenerateSkillsBody, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrorMsg("");
  };

  // AI response se skills nikalo
  const extractSkills = (result: unknown): string[] => {
    if (Array.isArray(result)) {
      return result.filter((item): item is string => typeof item === "string");
    }

    if (result && typeof result === "object") {
      const response = result as {
        skills?: unknown;
        data?: { skills?: unknown };
      };

      const generated = response.skills ?? response.data?.skills;

      if (Array.isArray(generated)) {
        return generated.filter(
          (item): item is string => typeof item === "string"
        );
      }
    }

    return [];
  };

  const handleGenerate = async () => {
    if (!form.jobTitle.trim()) {
      setErrorMsg("Please enter your target job role.");
      return;
    }

    if (hasPendingSkill) {
      setErrorMsg(pendingSkillMessage);
      return;
    }

    setErrorMsg("");

    const result = await handleGenerateSkills({
      experienceLevel: form.experienceLevel,
      jobTitle: form.jobTitle.trim(),
    });

    if (!result) return;

    const generated = extractSkills(result)
      .map((s) => s.trim())
      .filter(Boolean);

    if (generated.length === 0) {
      setErrorMsg("No skills were returned. Please try generating again.");
      return;
    }

    setSkills((prev) => mergeSkills(prev, generated));
  };

  const handleAddSkill = () => {
    const incoming = parseSkills(manualSkill);
    if (incoming.length === 0) return;

    setSkills((prev) => mergeSkills(prev, incoming));
    setManualSkill("");
    setErrorMsg("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((skill) => skill !== skillToRemove));
  };

  const handleSaveAndContinue = async () => {
    if (hasPendingSkill) {
      setErrorMsg(pendingSkillMessage);
      return;
    }

    // Normal flow me kam se kam 1 skill chahiye.
    // Preview se edit karte waqt user saari skills hata bhi sakta hai.
    if (skills.length === 0 && !isFromPreview) {
      setErrorMsg("Please add at least one skill before continuing.");
      return;
    }

    if (!resumeId) {
      setErrorMsg("Resume ID is missing.");
      return;
    }

    setErrorMsg("");

    // DB me sirf skills jayengi
    const result = await handleUpdateResume(resumeId, { skills });

    if (!result) return;

    // preview se aaye the to preview, warna next step
    router.push(
      isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP + 1)
    );
  };

  const handlePrevious = () => {
    router.push(
      isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP - 1)
    );
  };

  // Preview se aaye ho to khali hone par bhi save ho sakta hai
  const saveDisabled =
    saveLoading || generateLoading || (!isFromPreview && skills.length === 0);

  return (
    <>
      <LoadingUI
        show={!ready || saveLoading || generateLoading}
        message={
          generateLoading
            ? "Generating your skills..."
            : !ready
              ? "Loading your details..."
              : "Saving your skills..."
        }
      />

      <ErrorMessage
        show={Boolean(errorMsg)}
        message={errorMsg}
        onClose={() => setErrorMsg("")}
      />

      <StepShell
        wide
        step={CURRENT_STEP}
        title="Your professional skills."
        subtitle="Generate skills for your target role with AI, then keep only what you actually know."
      >
        {ready && (
          <>
            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
              {/* ===== Left: Generate ===== */}
              <section className="flex flex-col rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
                <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                  01 — GENERATE WITH AI
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Experience Level</label>
                    <select
                      value={form.experienceLevel}
                      onChange={(e) =>
                        handleChange("experienceLevel", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="Fresher">Fresher</option>
                      <option value="Experienced">Experienced</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Target Job Role</label>
                    <input
                      type="text"
                      value={form.jobTitle}
                      onChange={(e) => handleChange("jobTitle", e.target.value)}
                      placeholder="e.g. MERN Stack Developer"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <p className="mb-1.5 text-[10px] font-bold tracking-wider text-[#80666A]">
                    POPULAR ROLES
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {popularRoles.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleChange("jobTitle", role)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                          form.jobTitle === role
                            ? "border-[#722F37] bg-[#722F37]/10 font-medium text-[#722F37]"
                            : "border-[#E5D2CE] bg-white text-[#806D6F] hover:border-[#722F37] hover:text-[#722F37]"
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={generateLoading || !form.jobTitle.trim()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#722F37] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D252D] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles size={15} />
                    {generateLoading ? "Generating..." : "Generate Skills with AI"}
                  </button>
                </div>
              </section>

              {/* ===== Right: Your skills ===== */}
              <section className="flex flex-col rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                    02 — YOUR SKILLS
                  </p>
                  <span className="rounded-full bg-[#722F37]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#722F37]">
                    {skills.length} {skills.length === 1 ? "skill" : "skills"}
                  </span>
                </div>

                {/* Chips */}
                <div className="mt-3 flex max-h-44 min-h-20 flex-1 flex-wrap content-start gap-1.5 overflow-y-auto rounded-lg border border-[#F0E3DF] bg-[#F8F4E7]/50 p-2.5">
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
                        className="text-[#A45E65] transition hover:text-[#722F37]"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}

                  {skills.length === 0 && (
                    <p className="text-xs text-[#A58E90]">
                      No skills yet. Generate with AI or add your own below.
                    </p>
                  )}
                </div>

                {/* Manual add */}
                <div className="mt-3">
                  <label className={labelClass}>Add your own skill</label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualSkill}
                      onChange={(e) => setManualSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      placeholder="e.g. TypeScript, Docker"
                      className={`${inputClass} min-w-0 flex-1 ${
                        hasPendingSkill ? "border-[#D07A81]" : ""
                      }`}
                    />

                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className={`inline-flex items-center gap-1 rounded-lg bg-[#722F37] px-4 text-sm font-semibold text-white transition hover:bg-[#5D252D] ${
                        hasPendingSkill
                          ? "animate-pulse ring-2 ring-[#D07A81]/50"
                          : ""
                      }`}
                    >
                      <Plus size={15} />
                      Add
                    </button>
                  </div>

                  <p
                    className={`mt-1.5 text-[11px] ${
                      hasPendingSkill
                        ? "font-medium text-[#B4474F]"
                        : "text-[#A58E90]"
                    }`}
                  >
                    {hasPendingSkill
                      ? "Click Add to include this skill."
                      : "Separate multiple skills with commas, then click Add."}
                  </p>
                </div>
              </section>
            </div>

            {/* ===== Footer ===== */}
            <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={saveLoading}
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
                {saveLoading
                  ? "Saving..."
                  : isFromPreview
                    ? "Save & Back to Preview"
                    : "Save & Continue →"}
              </button>
            </div>
          </>
        )}
      </StepShell>
    </>
  );
}

// useSearchParams ko Suspense chahiye, warna build me error aata hai
export default function GenerateSkillsPage() {
  return (
    <Suspense fallback={null}>
      <SkillsStep />
    </Suspense>
  );
}