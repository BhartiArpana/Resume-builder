"use client";

import type { ReactNode } from "react";

export const RESUME_STEPS = [
  { slug: "generate-personalInfo", label: "Personal Info" },
  { slug: "generate-summaryDescription", label: "Summary" },
  { slug: "generate-experienceDescription", label: "Experience" },
  { slug: "generate-projectDescription", label: "Projects" },
  { slug: "educationDetails", label: "Education" },
  { slug: "generate-skills", label: "Skills" },
  { slug: "additional-info", label: "Additional Info" },
] as const;

/** step is 1-based. Returns "/" for step 0 (home). */
export const getStepPath = (resumeId: string, step: number) =>
  step < 1 || step > RESUME_STEPS.length
    ? "/"
    : `/resume/${resumeId}/${RESUME_STEPS[step - 1].slug}`;

type Props = {
  step: number; // 1-based
  title: string;
  subtitle: string;
  wide?: boolean;
  children: ReactNode;
};

const StepShell = ({ step, title, subtitle, wide = false, children }: Props) => {
  const total = RESUME_STEPS.length;

  const NEXT_ROUTE = (resumeId: string) => getStepPath(resumeId, 5);
  
  return (
    <main className="min-h-screen bg-[#F3E2DF] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto w-full max-w-3xl">
        {/* Header card */}
        <div className="mb-4 rounded-2xl bg-[#F8F4E7] p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-[#F3E2DF] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#722F37] sm:text-xs">
              STEP {String(step).padStart(2, "0")}
            </span>
            <span className="text-xs font-medium text-[#806D6F]">
              {step} of {total} · {RESUME_STEPS[step - 1].label}
            </span>
          </div>

          <h1 className="mt-2.5 text-xl font-bold text-[#722F37] sm:text-2xl">
            {title}
          </h1>
          <p className="mt-1 text-xs leading-5 text-[#806D6F] sm:text-sm">
            {subtitle}
          </p>

          {/* Segmented progress */}
          <div className="mt-3.5 flex gap-1.5">
            {RESUME_STEPS.map((s, i) => (
              <div key={s.slug} className="flex-1">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    i + 1 <= step ? "bg-[#722F37]" : "bg-[#EAD9D5]"
                  }`}
                />
                <p
                  className={`mt-1 hidden truncate text-[10px] sm:block ${
                    i + 1 === step
                      ? "font-semibold text-[#722F37]"
                      : "text-[#A58E90]"
                  }`}
                >
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Page content */}
        {children}
      </div>
    </main>
  );
};

export default StepShell;