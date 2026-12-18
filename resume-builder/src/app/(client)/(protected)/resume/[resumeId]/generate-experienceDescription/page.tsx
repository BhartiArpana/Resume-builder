"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";

import type { RootState } from "@/lib/store/app.store";
import { useResume } from "@/features/resumeLayer/hook/useResume";
import LoadingUI from "@/components/loading/LoadingUi";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";
import ExperienceForm from "./components/ExperienceForm";
import type { IWorkExperience } from "@/types/resume.types";

const CURRENT_STEP = 3;

type ExperienceType = "fresher" | "experienced" | null;

const options = [
  {
    value: "fresher" as const,
    icon: "🎓",
    title: "Fresher",
    desc: "I am a student or starting my career.",
  },
  {
    value: "experienced" as const,
    icon: "💼",
    title: "Experienced",
    desc: "I have previous or current work experience.",
  },
];

// Backend ka data form ke format me laao:
// - date: "2023-01-01T00:00:00.000Z" -> "2023-01-01" (input type="date" ke liye)
// - techStack: array ho to "React, Node" string
const toDateInput = (value?: string | Date | null) =>
  value ? String(value).slice(0, 10) : "";

const normalizeExperiences = (list: IWorkExperience[]): IWorkExperience[] =>
  list.map((item) => {
    const tech = (item as { techStack?: string | string[] }).techStack;
    return {
      ...item,
      position: item.position ?? "",
      company: item.company ?? "",
      description: item.description ?? "",
      startDate: toDateInput(item.startDate),
      endDate: toDateInput(item.endDate),
      techStack: Array.isArray(tech) ? tech.join(", ") : tech ?? "",
    } as IWorkExperience;
  });

function ExperienceStep() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const resumeId = params.resumeId as string;

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";

  const { resume } = useSelector((state: RootState) => state.resume);
  const { handleGetResume } = useResume();

  const [fetched, setFetched] = useState(false);
  const [ready, setReady] = useState(false);

  const [experienceType, setExperienceType] = useState<ExperienceType>(null);
  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [experiences, setExperiences] = useState<IWorkExperience[]>([]);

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

  /* 2. Data aane ke baad ek baar initial state set karo */
  useEffect(() => {
    if (!fetched || ready) return;

    // redux me kisi purane resume ka data ho sakta hai, use ignore karo
    const loadedId = (resume as { _id?: string } | null)?._id;
    const isStale = Boolean(loadedId) && loadedId !== resumeId;

    const existing = isStale
      ? []
      : normalizeExperiences(resume?.workExperience ?? []);

    setExperiences(existing);

    // Experience pehle se hai, ya preview se aaye ho -> seedha form (choice screen skip)
    if (existing.length > 0 || isFromPreview) {
      setExperienceType("experienced");
      setShowExperienceForm(true);
    }

    setReady(true);
  }, [fetched, ready, resume, resumeId, isFromPreview]);

  const handleContinue = () => {
    if (!experienceType) return;

    if (experienceType === "experienced") {
      setShowExperienceForm(true);
      return;
    }

    router.push(getStepPath(resumeId, CURRENT_STEP + 1));
  };

  // Form se wapas aate waqt experiences save rakho
  const handleBackFromForm = (data: IWorkExperience[]) => {
    setExperiences(data);
    setShowExperienceForm(false);
  };

  return (
    <>
      <LoadingUI show={!ready} message="Loading your details..." />

      <StepShell
        step={CURRENT_STEP}
        title="Your work experience."
        subtitle="Tell us about your professional journey. AI can write the descriptions for you."
      >
        {ready &&
          (!showExperienceForm ? (
            <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
              <h2 className="text-base font-bold text-[#722F37] sm:text-lg">
                What describes you best?
              </h2>
              <p className="mt-0.5 text-xs text-[#806D6F] sm:text-sm">
                Choose an option to continue.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setExperienceType(opt.value)}
                    className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                      experienceType === opt.value
                        ? "border-[#722F37] bg-[#F3E2DF]"
                        : "border-[#F0E3DF] hover:border-[#D07A81]"
                    }`}
                  >
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#722F37]">
                        {opt.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#806D6F]">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-[#F0E3DF] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() =>
                    router.push(getStepPath(resumeId, CURRENT_STEP - 1))
                  }
                  className="rounded-xl border border-[#722F37] px-5 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7]"
                >
                  ← Previous
                </button>

                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={!experienceType}
                  className="rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D252D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue →
                </button>
              </div>
            </section>
          ) : (
            <ExperienceForm
              initialExperiences={experiences}
              isFromPreview={isFromPreview}
              onBack={handleBackFromForm}
            />
          ))}
      </StepShell>
    </>
  );
}

// useSearchParams ko Suspense chahiye, warna build me error aata hai
export default function GenerateExperienceDescriptionPage() {
  return (
    <Suspense fallback={null}>
      <ExperienceStep />
    </Suspense>
  );
}