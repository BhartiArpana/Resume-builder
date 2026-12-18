"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  Lightbulb,
  Tags,
  Pencil,
  AlertTriangle,
  FileText,
} from "lucide-react";

import type { RootState } from "@/lib/store/app.store";
import type { IResume } from "@/types/resume.types";
import { useResume } from "@/features/resumeLayer/hook/useResume";
import { useAI } from "@/features/aiLayer/hook/useAi";

/* ---------------- types ---------------- */

interface AtsBreakdown {
  contactInfo: number;
  sections: number;
  keywords: number;
  impact: number;
  readability: number;
  length: number;
}

interface AtsResult {
  score: number;
  breakdown: AtsBreakdown;
  strengths: string[];
  improvements: string[];
  missingKeywords: string[];
}

/* ---------------- constants ---------------- */

// index + 1 = step number (preview page wala hi order)
const STEP_SLUGS = [
  "generate-personalInfo", // 1
  "generate-summaryDescription", // 2
  "generate-experienceDescription", // 3
  "generate-projectDescription", // 4
  "educationDetails", // 5
  "generate-skills", // 6
  "additional-info", // 7
];

// Prompt ke rubric ke hisaab se max marks + kis step me fix hoga
const CATEGORIES: {
  key: keyof AtsBreakdown;
  label: string;
  max: number;
  hint: string;
  fixStep?: number;
}[] = [
  { key: "contactInfo", label: "Contact info", max: 10, hint: "Name, email, phone, links", fixStep: 1 },
  { key: "sections", label: "Sections", max: 20, hint: "Standard sections with clear headings" },
  { key: "keywords", label: "Keywords", max: 25, hint: "Role-relevant skills and tools", fixStep: 6 },
  { key: "impact", label: "Impact", max: 20, hint: "Action verbs, results and numbers", fixStep: 3 },
  { key: "readability", label: "Readability", max: 15, hint: "Clear, concise, error-free writing", fixStep: 2 },
  { key: "length", label: "Length", max: 10, hint: "Right size for your experience" },
];

/* ---------------- helpers ---------------- */

const clean = (value?: string | null) => (value ?? "").trim();

const toList = (value?: string | string[] | null): string[] => {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : value.split(",");
  return arr.map((item) => String(item).trim()).filter(Boolean);
};

const formatDate = (date?: string | Date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const range = (start?: string, end?: string) => {
  const s = formatDate(start);
  const e = formatDate(end);
  if (s && e) return `${s} - ${e}`;
  return s || e;
};

// Resume ko plain text me badalta hai, ATS API ko yahi bhejna hai
const buildResumeText = (resume: IResume): string => {
  const lines: string[] = [];
  const info = resume.personalInfo;

  const contact = [
    clean(info?.fullname),
    clean(info?.email),
    clean(info?.mobile),
    clean(info?.location),
    clean(info?.github),
    clean(info?.linkedin),
    clean(info?.porfolio),
  ].filter(Boolean);
  if (contact.length) lines.push(contact.join(" | "));

  if (clean(resume.summary)) {
    lines.push("", "PROFESSIONAL SUMMARY", clean(resume.summary));
  }

  const skills = toList(resume.skills);
  if (skills.length) lines.push("", "SKILLS", skills.join(", "));

  const work = resume.workExperience ?? [];
  if (work.length) {
    lines.push("", "WORK EXPERIENCE");
    work.forEach((w) => {
      lines.push(
        [clean(w.position), clean(w.company), range(w.startDate, w.endDate)]
          .filter(Boolean)
          .join(" | ")
      );
      const tech = toList(w.techStack);
      if (tech.length) lines.push(`Tech Stack: ${tech.join(", ")}`);
      if (clean(w.description)) lines.push(clean(w.description));
    });
  }

  const projects = resume.projects ?? [];
  if (projects.length) {
    lines.push("", "PROJECTS");
    projects.forEach((p) => {
      lines.push(
        [clean(p.title), clean(p.githubUrl), clean(p.liveUrl)]
          .filter(Boolean)
          .join(" | ")
      );
      const tech = toList(p.techStack);
      if (tech.length) lines.push(`Tech Stack: ${tech.join(", ")}`);
      if (clean(p.description)) lines.push(clean(p.description));
    });
  }

  const education = resume.education ?? [];
  if (education.length) {
    lines.push("", "EDUCATION");
    education.forEach((e) => {
      lines.push(
        [clean(e.degree), clean(e.institute), range(e.startDate, e.endDate)]
          .filter(Boolean)
          .join(" | ")
      );
    });
  }

  const certs = toList(resume.certifications);
  if (certs.length) lines.push("", "CERTIFICATIONS", certs.join("\n"));

  const achievements = toList(resume.achievements);
  if (achievements.length) lines.push("", "ACHIEVEMENTS", achievements.join("\n"));

  const languages = toList(resume.languages);
  if (languages.length) lines.push("", "LANGUAGES", languages.join(", "));

  return lines.join("\n").trim();
};

const toNumber = (value: unknown, max: number) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(max, Math.round(n)));
};

const toStringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((v): v is string => typeof v === "string")
        .map((v) => v.trim())
        .filter(Boolean)
    : [];

// API ka jawab string ho (fences ke saath bhi), ya object, ya {atsScore: ...}, sab chalega
const parseAtsResult = (raw: unknown): AtsResult | null => {
  let data: unknown = raw;

  if (typeof data === "string") {
    const text = data.replace(/```json|```/gi, "").trim();
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    try {
      data = JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }

  if (!data || typeof data !== "object") return null;

  const obj = data as Record<string, unknown>;

  // Nested response: { atsScore: ... } ya { data: { atsScore: ... } }
  if (obj.score === undefined) {
    if (obj.atsScore !== undefined) return parseAtsResult(obj.atsScore);
    if (obj.data !== undefined) return parseAtsResult(obj.data);
    return null;
  }

  const b = (obj.breakdown ?? {}) as Record<string, unknown>;
  const breakdown: AtsBreakdown = {
    contactInfo: toNumber(b.contactInfo, 10),
    sections: toNumber(b.sections, 20),
    keywords: toNumber(b.keywords, 25),
    impact: toNumber(b.impact, 20),
    readability: toNumber(b.readability, 15),
    length: toNumber(b.length, 10),
  };

  return {
    score: toNumber(obj.score, 100),
    breakdown,
    strengths: toStringArray(obj.strengths),
    improvements: toStringArray(obj.improvements),
    missingKeywords: toStringArray(obj.missingKeywords),
  };
};

const getTone = (score: number) => {
  if (score >= 80) return { label: "Excellent", color: "#3F7D4E", bg: "#E8F3EB" };
  if (score >= 60) return { label: "Good", color: "#8A7A1F", bg: "#F6F1D8" };
  if (score >= 40) return { label: "Needs work", color: "#B26A1F", bg: "#FBEBD8" };
  return { label: "Needs a lot of work", color: "#A33F4C", bg: "#FBE6E8" };
};

/* ---------------- small components ---------------- */

function ScoreRing({ score }: { score: number }) {
  const tone = getTone(score);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const [shown, setShown] = useState(0);

  // Mount hone ke baad ring bharti hai
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(id);
  }, [score]);

  const offset = circumference - (shown / 100) * circumference;

  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#F0E3DF"
          strokeWidth="10"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={tone.color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold" style={{ color: tone.color }}>
          {score}
        </span>
        <span className="text-xs font-medium text-[#806D6F]">out of 100</span>
      </div>
    </div>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-[#722F37]">
        {icon}
        <h2 className="text-sm font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

/* ---------------- page ---------------- */

export default function page() {
  const router = useRouter();
  const params = useParams<{ resumeId: string }>();
  const resumeId = params.resumeId as string;

  const { handleGetResume } = useResume();
  const { handleAtsScore } = useAI();

  const resume = useSelector((state: RootState) => state.resume.resume);

  const [fetched, setFetched] = useState(false);
  const [analyzing, setAnalyzing] = useState(true);
  const [result, setResult] = useState<AtsResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isEmptyResume, setIsEmptyResume] = useState(false);

  // Page khulte hi sirf ek baar auto-analyze ho
  const started = useRef(false);

  const previewPath = `/resume/${resumeId}/preview`;

  const goFix = (step: number) =>
    router.push(`/resume/${resumeId}/${STEP_SLUGS[step - 1]}?from=preview`);

  /* 1. Latest resume backend se mangao */
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await handleGetResume(resumeId);
      } catch {
        // neeche resume na mile to error dikhayenge
      } finally {
        if (active) setFetched(true);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  const analyze = async (currentResume: IResume | null) => {
    setAnalyzing(true);
    setErrorMsg("");
    setIsEmptyResume(false);

    if (!currentResume) {
      setErrorMsg("Resume could not be loaded. Please go back and try again.");
      setAnalyzing(false);
      return;
    }

    const resumeText = buildResumeText(currentResume);

    // Kuch bhi bhara nahi hai to API call mat karo
    if (resumeText.replace(/[\s|]/g, "").length < 20) {
      setIsEmptyResume(true);
      setAnalyzing(false);
      return;
    }

    try {
      const data = await handleAtsScore({ resumeText });

      // hook error pe undefined return karta hai
      if (!data) {
        setErrorMsg("Could not calculate your ATS score. Please try again.");
        return;
      }

      const parsed = parseAtsResult(data);

      if (!parsed) {
        setErrorMsg(
          "We got an unexpected response from the AI. Please try again."
        );
        return;
      }

      setResult(parsed);
    } catch {
      setErrorMsg("Something went wrong while calculating your score.");
    } finally {
      setAnalyzing(false);
    }
  };

  /* 2. Resume aate hi score nikalo */
  useEffect(() => {
    if (!fetched || started.current) return;
    started.current = true;

    // redux me kisi purane resume ka data ho sakta hai, use mat bhejo
    const loadedId = (resume as { _id?: string } | null)?._id;
    const isStale = Boolean(loadedId) && loadedId !== resumeId;

    analyze(isStale ? null : resume);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetched]);

  const handleRecheck = () => {
    setResult(null);
    analyze(resume);
  };

  const tone = result ? getTone(result.score) : null;

  return (
    <main className="min-h-screen bg-[#F3E2DF] text-[#3D2929]">
      {/* ===== Toolbar ===== */}
      <header className="sticky top-0 z-30 border-b border-[#EAD9D5] bg-[#F8F4E7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push(previewPath)}
              className="flex items-center gap-1.5 text-sm font-medium text-[#722F37] hover:underline"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Back to Preview</span>
              <span className="sm:hidden">Back</span>
            </button>
            <h1 className="text-sm font-bold text-[#722F37] sm:text-base">
              ATS Score
            </h1>
          </div>

          <button
            type="button"
            onClick={handleRecheck}
            disabled={analyzing}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#722F37] px-3 py-1.5 text-xs font-semibold text-[#722F37] transition hover:bg-[#722F37]/5 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <RefreshCw size={14} className={analyzing ? "animate-spin" : ""} />
            Check again
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-3 px-4 py-5 sm:px-6">
        {/* ===== Analyzing ===== */}
        {analyzing && (
          <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] px-6 py-14 text-center shadow-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#E8DDD0] border-t-[#722F37]" />
            <h2 className="text-base font-bold text-[#722F37]">
              Checking your resume...
            </h2>
            <p className="mt-1 text-sm text-[#806D6F]">
              We are checking your sections, keywords and writing. This takes a
              few seconds.
            </p>
          </section>
        )}

        {/* ===== Empty resume ===== */}
        {!analyzing && isEmptyResume && (
          <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] px-6 py-12 text-center shadow-sm">
            <FileText size={32} className="mx-auto mb-3 text-[#722F37]" />
            <h2 className="text-lg font-bold text-[#722F37]">
              Your resume is almost empty
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#806D6F]">
              Add your details first, then check your ATS score.
            </p>
            <button
              type="button"
              onClick={() => router.push(previewPath)}
              className="mt-5 rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5D252D]"
            >
              Back to Preview
            </button>
          </section>
        )}

        {/* ===== Error ===== */}
        {!analyzing && errorMsg && (
          <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] px-6 py-12 text-center shadow-sm">
            <AlertTriangle size={32} className="mx-auto mb-3 text-[#A33F4C]" />
            <h2 className="text-lg font-bold text-[#722F37]">
              Score could not be calculated
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#806D6F]">
              {errorMsg}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => router.push(previewPath)}
                className="rounded-xl border border-[#722F37] px-5 py-2.5 text-sm font-semibold text-[#722F37] hover:bg-[#F8F4E7]"
              >
                Back to Preview
              </button>
              <button
                type="button"
                onClick={handleRecheck}
                className="rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5D252D]"
              >
                Try again
              </button>
            </div>
          </section>
        )}

        {/* ===== Result ===== */}
        {!analyzing && result && tone && (
          <>
            {/* Score summary */}
            <section className="flex flex-col items-center gap-5 rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-5 shadow-sm sm:flex-row sm:p-6">
              <ScoreRing score={result.score} />

              <div className="text-center sm:text-left">
                <span
                  className="inline-block rounded-full px-3 py-1 text-xs font-bold"
                  style={{ color: tone.color, backgroundColor: tone.bg }}
                >
                  {tone.label}
                </span>
                <h2 className="mt-2 text-xl font-bold text-[#722F37] sm:text-2xl">
                  Your resume scores {result.score} out of 100
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#806D6F]">
                  {result.score >= 80
                    ? "Your resume is in good shape for ATS systems. A few small fixes can push it even higher."
                    : result.score >= 60
                      ? "Your resume is decent, but a few changes will help it pass more ATS filters."
                      : "Your resume needs some work to pass ATS filters. Start with the suggestions below."}
                </p>
              </div>
            </section>

            {/* Breakdown */}
            <Card title="Score breakdown" icon={<CheckCircle2 size={16} />}>
              <div className="space-y-3.5">
                {CATEGORIES.map((cat) => {
                  const value = result.breakdown[cat.key];
                  const percent = Math.round((value / cat.max) * 100);
                  const catTone = getTone(percent);
                  const canFix = cat.fixStep !== undefined && percent < 80;

                  return (
                    <div key={cat.key}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#3D2929]">
                            {cat.label}
                          </p>
                          <p className="truncate text-[11px] text-[#A58E90]">
                            {cat.hint}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {canFix && (
                            <button
                              type="button"
                              onClick={() => goFix(cat.fixStep as number)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#722F37] px-2.5 py-1 text-[11px] font-semibold text-[#722F37] transition hover:bg-[#F8F4E7]"
                            >
                              <Pencil size={11} />
                              Improve
                            </button>
                          )}
                          <span
                            className="w-12 text-right text-sm font-bold"
                            style={{ color: catTone.color }}
                          >
                            {value}/{cat.max}
                          </span>
                        </div>
                      </div>

                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F0E3DF]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: catTone.color,
                            transition: "width 700ms ease-out",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Strengths + Improvements */}
            <div className="grid gap-3 md:grid-cols-2">
              <Card
                title="What is working well"
                icon={<CheckCircle2 size={16} />}
              >
                {result.strengths.length > 0 ? (
                  <ul className="space-y-2">
                    {result.strengths.map((item, i) => (
                      <li
                        key={`${item}-${i}`}
                        className="flex gap-2 text-[13px] leading-5 text-[#3D2929]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3F7D4E]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#A58E90]">Nothing to show yet.</p>
                )}
              </Card>

              <Card title="What to improve" icon={<Lightbulb size={16} />}>
                {result.improvements.length > 0 ? (
                  <ul className="space-y-2">
                    {result.improvements.map((item, i) => (
                      <li
                        key={`${item}-${i}`}
                        className="flex gap-2 text-[13px] leading-5 text-[#3D2929]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B26A1F]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#A58E90]">
                    No suggestions. Nice work!
                  </p>
                )}
              </Card>
            </div>

            {/* Missing keywords */}
            <Card title="Missing keywords" icon={<Tags size={16} />}>
              {result.missingKeywords.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingKeywords.map((keyword, i) => (
                      <span
                        key={`${keyword}-${i}`}
                        className="rounded-full border border-[#E7C9C9] bg-[#F9EAEA] px-2.5 py-1 text-xs font-medium text-[#722F37]"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-col gap-2 border-t border-[#F0E3DF] pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11px] text-[#A58E90]">
                      Add only the ones you actually know. Do not add skills you
                      do not have.
                    </p>
                    <button
                      type="button"
                      onClick={() => goFix(6)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#722F37] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5D252D]"
                    >
                      <Pencil size={12} />
                      Edit skills
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#A58E90]">
                  No important keywords are missing.
                </p>
              )}
            </Card>

            {/* Footer */}
            <div className="flex justify-center pt-1 pb-4">
              <button
                type="button"
                onClick={() => router.push(previewPath)}
                className="rounded-xl border border-[#722F37] px-6 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7]"
              >
                Back to Preview
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}