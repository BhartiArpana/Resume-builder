"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Check,
  X,
} from "lucide-react";

import type { RootState } from "@/lib/store/app.store";
import { useResume } from "@/features/resumeLayer/hook/useResume";

/* ---------------- steps (edit navigation ke liye) ---------------- */

// index + 1 = step number
const STEP_SLUGS = [
  "generate-personalInfo", // 1
  "generate-summaryDescription", // 2
  "generate-experienceDescription", // 3
  "generate-projectDescription", // 4
  "educationDetails", // 5
  "generate-skills", // 6
  "additional-info", // 7
];

/* ---------------- helpers ---------------- */

const formatDate = (date?: string | Date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const getLink = (url?: string) => {
  const value = url?.trim();
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
};

const clean = (value?: string | null) => (value ?? "").trim();

// string ya string[] -> saaf string[]
const toList = (value?: string | string[] | null): string[] => {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : value.split(",");
  return arr.map((item) => String(item).trim()).filter(Boolean);
};

// description -> bullet points (har nayi line ek point)
const toBullets = (text?: string | null): string[] =>
  (text ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*–·]+/, "").trim())
    .filter(Boolean);

const dateRange = (start?: string, end?: string, showPresent = false) => {
  const s = formatDate(start);
  const e = formatDate(end);
  if (!s && !e) return "";
  if (s && e) return `${s} — ${e}`;
  if (s) return showPresent ? `${s} — Present` : s;
  return e;
};

/* ---------------- small components ---------------- */

function EditButton({
  onClick,
  isEmpty,
  label,
}: {
  onClick: () => void;
  isEmpty?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${isEmpty ? "Add" : "Edit"} ${label}`}
      className="no-print inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#722F37] text-white shadow-sm transition hover:bg-[#5D252D]"
    >
      {isEmpty ? <Plus size={13} /> : <Pencil size={12} />}
    </button>
  );
}

function Section({
  title,
  children,
  isEmpty = false,
  editMode = false,
  onEdit,
}: {
  title: string;
  children?: ReactNode;
  isEmpty?: boolean;
  editMode?: boolean;
  onEdit?: () => void;
}) {
  // normal mode me khali section hide
  if (isEmpty && !editMode) return null;

  return (
    <section
      className={
        editMode
          ? "-mx-2 rounded-lg border border-dashed border-[#722F37]/30 px-2 pb-2"
          : ""
      }
    >
      <div className="mb-2 flex items-center justify-between border-b border-[#722F37]/40 pb-1 pt-1">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#722F37]">
          {title}
        </h2>
        {editMode && onEdit && (
          <EditButton onClick={onEdit} isEmpty={isEmpty} label={title} />
        )}
      </div>

      {isEmpty ? (
        <p className="text-xs italic text-[#A58E90]">Nothing added yet</p>
      ) : (
        children
      )}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="ml-5 list-disc space-y-0.5 text-[13px] leading-6 text-[#3D2929] marker:text-[#722F37]">
      {items.map((item, i) => (
        <li key={`${item}-${i}`}>{item}</li>
      ))}
    </ul>
  );
}

function TechLine({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <p className="mb-1 mt-1.5 text-[13px] text-[#3D2929]">
      <span className="font-semibold text-[#722F37]">Tech Stack: </span>
      {items.join(", ")}
    </p>
  );
}

function InlineLink({ href, label }: { href: string; label: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-[#722F37] underline-offset-2 hover:underline"
    >
      {label}
    </a>
  );
}

// Links ke beech " | " lagata hai
function LinkRow({ links }: { links: { href: string; label: string }[] }) {
  const valid = links.filter((l) => l.href);
  if (valid.length === 0) return null;

  return (
    <span className="text-xs text-[#9B8580]">
      {valid.map((l, i) => (
        <span key={l.label}>
          {i > 0 && <span className="mx-1.5">|</span>}
          <InlineLink href={l.href} label={l.label} />
        </span>
      ))}
    </span>
  );
}

/* ---------------- page ---------------- */

export default function Page() {
  const router = useRouter();
  const params = useParams<{ resumeId: string }>();
  const resumeId = params.resumeId as string;

  const { handleGetResume } = useResume();
  const { resume, loading, error } = useSelector(
    (state: RootState) => state.resume
  );

  const [mounted, setMounted] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (params.resumeId) {
      handleGetResume(params.resumeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.resumeId]);

  const handleSave = () => router.push("/");
  const handleATS = () => router.push(`/resume/${resumeId}/ats-score`);

  // step number (1-based) -> us section ka form, from=preview ke saath
  const goEdit = (step: number) =>
    router.push(`/resume/${resumeId}/${STEP_SLUGS[step - 1]}?from=preview`);

  const handleExport = () => {
    setEditMode(false); // PDF me edit icons / dashed borders na aayein
    setTimeout(() => window.print(), 100);
  };

  if (loading && !resume) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3E2DF]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-[#E8DDD0] border-t-[#722F37]" />
          <p className="text-sm text-[#806D6F]">Preparing your resume preview...</p>
        </div>
      </main>
    );
  }

  if (!resume) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3E2DF] px-5">
        <div className="max-w-md rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-7 text-center shadow-sm">
          <FileText size={32} className="mx-auto mb-3 text-[#722F37]" />
          <h2 className="text-xl font-bold text-[#722F37]">Resume not available</h2>
          <p className="mt-2 text-sm text-[#806D6F]">
            {mounted
              ? error ||
                "Resume data is not available. Please open your resume again."
              : "Loading resume..."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-5 rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5D252D]"
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  /* ---- data cleanup: khali cheezein hata do ---- */
  const info = resume.personalInfo;

  const fullname = clean(info?.fullname);
  const email = clean(info?.email);
  const mobile = clean(info?.mobile);
  const location = clean(info?.location);
  const github = getLink(info?.github);
  const linkedin = getLink(info?.linkedin);
  const portfolio = getLink(info?.porfolio);

  const contacts = [
    email && { text: email, href: `mailto:${email}` },
    mobile && { text: mobile, href: `tel:${mobile}` },
    location && { text: location, href: "" },
  ].filter(Boolean) as { text: string; href: string }[];

  const summary = clean(resume.summary);
  const skills = toList(resume.skills);

  const workExperience = (resume.workExperience ?? []).filter(
    (w) => clean(w.position) || clean(w.company) || clean(w.description)
  );
  const projects = (resume.projects ?? []).filter(
    (p) => clean(p.title) || clean(p.description)
  );
  const education = (resume.education ?? []).filter(
    (e) => clean(e.degree) || clean(e.institute)
  );

  const certifications = toList(resume.certifications);
  const languages = toList(resume.languages);
  const achievements = toList(resume.achievements);

  const toolbarBtn =
    "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#722F37] px-3 py-1.5 text-xs font-semibold text-[#722F37] transition hover:bg-[#722F37]/5 sm:text-sm";

  const toolbarBtnActive =
    "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#722F37] bg-[#722F37] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5D252D] sm:text-sm";

  return (
    <main className="min-h-screen bg-[#F3E2DF] text-[#3D2929]">
      {/* ===== Toolbar ===== */}
      <header className="no-print sticky top-0 z-30 border-b border-[#EAD9D5] bg-[#F8F4E7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-1.5 text-sm font-medium text-[#722F37] hover:underline"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Back</span>
            </button>
            <h1 className="text-sm font-bold text-[#722F37] sm:text-base">
              Resume Preview
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={editMode ? toolbarBtnActive : toolbarBtn}
            >
              {editMode ? <X size={14} /> : <Pencil size={14} />}
              {editMode ? "Done" : "Edit"}
            </button>
            <button type="button" onClick={handleATS} className={toolbarBtn}>
              <Sparkles size={14} />
              ATS Score
            </button>
            <button type="button" onClick={handleExport} className={toolbarBtn}>
              <Download size={14} />
              Export PDF
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#722F37] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#5D252D] sm:text-sm"
            >
              <Check size={14} />
              Save & Finish
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {/* ===== Resume sheet ===== */}
        <article
          id="resume-preview"
          className="mx-auto max-w-[850px] border border-[#E8DDD0] bg-white px-6 py-7 shadow-lg sm:px-10 sm:py-9 print:max-w-none print:border-0 print:p-0 print:shadow-none"
        >
          {/* Header (Step 1: Personal Info) */}
          <div className="relative border-b-2 border-[#722F37] pb-3">
            {editMode && (
              <div className="absolute right-0 top-0">
                <EditButton onClick={() => goEdit(1)} label="Personal Info" />
              </div>
            )}

            <h1 className="text-2xl font-bold tracking-wide text-[#722F37] sm:text-3xl">
              {fullname || "Your Name"}
            </h1>

            {contacts.length > 0 && (
              <p className="mt-1.5 text-xs text-[#3D2929]">
                {contacts.map((c, i) => (
                  <span key={c.text}>
                    {i > 0 && <span className="mx-2 text-[#9B8580]">|</span>}
                    {c.href ? (
                      <a href={c.href} className="hover:underline">
                        {c.text}
                      </a>
                    ) : (
                      c.text
                    )}
                  </span>
                ))}
              </p>
            )}

            {(github || linkedin || portfolio) && (
              <p className="mt-1">
                <LinkRow
                  links={[
                    { href: github, label: "GitHub" },
                    { href: linkedin, label: "LinkedIn" },
                    { href: portfolio, label: "Portfolio" },
                  ]}
                />
              </p>
            )}
          </div>

          <div className="mt-4 space-y-4">
            {/* ===== Summary (Step 2) ===== */}
            <Section
              title="Professional Summary"
              isEmpty={!summary}
              editMode={editMode}
              onEdit={() => goEdit(2)}
            >
              <p className="whitespace-pre-line text-[13px] leading-6 text-[#3D2929]">
                {summary}
              </p>
            </Section>

            {/* ===== Skills (Step 6) ===== */}
            <Section
              title="Skills"
              isEmpty={skills.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(6)}
            >
              <p className="text-[13px] leading-6 text-[#3D2929]">
                {skills.join(", ")}
              </p>
            </Section>

            {/* ===== Work Experience (Step 3) ===== */}
            <Section
              title="Work Experience"
              isEmpty={workExperience.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(3)}
            >
              <div className="space-y-4">
                {workExperience.map((work, index) => {
                  const position = clean(work.position);
                  const company = clean(work.company);
                  const range = dateRange(work.startDate, work.endDate, true);
                  const tech = toList(work.techStack);
                  const points = toBullets(work.description);

                  return (
                    <div key={work._id || index} className="resume-item">
                      {/* Role, company, duration */}
                      <div className="flex flex-col justify-between gap-0.5 border-b border-[#E8DDD0] pb-1 sm:flex-row sm:items-baseline">
                        <h3 className="text-sm text-[#3D2929]">
                          {position && <span className="font-bold">{position}</span>}
                          {position && company && (
                            <span className="mx-1.5 text-[#9B8580]">·</span>
                          )}
                          {company && (
                            <span className="font-semibold text-[#722F37]">
                              {company}
                            </span>
                          )}
                        </h3>

                        {range && (
                          <p className="shrink-0 text-xs font-medium text-[#8C7770]">
                            {range}
                          </p>
                        )}
                      </div>

                      <TechLine items={tech} />
                      <Bullets items={points} />
                    </div>
                  );
                })}
              </div>
            </Section>

            {/* ===== Projects (Step 4) ===== */}
            <Section
              title="Projects"
              isEmpty={projects.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(4)}
            >
              <div className="space-y-4">
                {projects.map((project, index) => {
                  const tech = toList(project.techStack);
                  const points = toBullets(project.description);

                  return (
                    <div key={project._id || index} className="resume-item">
                      {/* Title + links */}
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-[#E8DDD0] pb-1">
                        {clean(project.title) && (
                          <h3 className="text-sm font-bold text-[#3D2929]">
                            {clean(project.title)}
                          </h3>
                        )}

                        <LinkRow
                          links={[
                            { href: getLink(project.githubUrl), label: "GitHub" },
                            { href: getLink(project.liveUrl), label: "Live Link" },
                          ]}
                        />
                      </div>

                      <TechLine items={tech} />
                      <Bullets items={points} />
                    </div>
                  );
                })}
              </div>
            </Section>

            {/* ===== Education (Step 5) ===== */}
            <Section
              title="Education"
              isEmpty={education.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(5)}
            >
              <div className="space-y-2.5">
                {education.map((item, index) => {
                  const range = dateRange(item.startDate, item.endDate);

                  return (
                    <div
                      key={item._id || index}
                      className="resume-item flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline"
                    >
                      <div>
                        {clean(item.degree) && (
                          <h3 className="text-sm font-bold text-[#3D2929]">
                            {clean(item.degree)}
                          </h3>
                        )}
                        {clean(item.institute) && (
                          <p className="text-[13px] text-[#722F37]">
                            {clean(item.institute)}
                          </p>
                        )}
                      </div>

                      {range && (
                        <p className="shrink-0 text-xs font-medium text-[#8C7770]">
                          {range}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </Section>

            {/* ===== Additional Info (Step 7): teeno sections yahin jayenge ===== */}
            <Section
              title="Courses & Certifications"
              isEmpty={certifications.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(7)}
            >
              <Bullets items={certifications} />
            </Section>

            <Section
              title="Achievements"
              isEmpty={achievements.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(7)}
            >
              <Bullets items={achievements} />
            </Section>

            <Section
              title="Languages"
              isEmpty={languages.length === 0}
              editMode={editMode}
              onEdit={() => goEdit(7)}
            >
              <p className="text-[13px] leading-6 text-[#3D2929]">
                {languages.join(", ")}
              </p>
            </Section>
          </div>
        </article>
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .no-print {
            display: none !important;
          }

          #resume-preview {
            width: 100% !important;
            max-width: none !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }

          #resume-preview .resume-item {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          #resume-preview a {
            text-decoration: none !important;
          }
        }
      `}</style>
    </main>
  );
}