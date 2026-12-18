"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import {
  Plus,
  Sparkles,
  Trash2,
  Pencil,
  Code2,
  ExternalLink,
  Check,
  X,
} from "lucide-react";

import type { IProject } from "@/types/resume.types";
import type { RootState } from "@/lib/store/app.store";
import { useAI } from "@/features/aiLayer/hook/useAi";
import { useResume } from "@/features/resumeLayer/hook/useResume";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 4;

// Save ke baad kahan jana hai (pehle jaisa hi rakha hai)
const NEXT_ROUTE = (resumeId: string) => `/resume/${resumeId}/educationDetails`;

interface ProjectFormState {
  title: string;
  description: string;
  liveUrl: string;
  githubUrl: string;
  techStack: string;
  projectFeatures: string;
}

const emptyForm: ProjectFormState = {
  title: "",
  description: "",
  liveUrl: "",
  githubUrl: "",
  techStack: "",
  projectFeatures: "",
};

const inputClass =
  "w-full rounded-lg border border-[#E5D2CE] bg-white px-3 py-2 text-sm text-[#4D3437] outline-none transition placeholder:text-[#B49A9A] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

const labelClass = "mb-1 block text-xs font-medium text-[#59383D] sm:text-[13px]";

// Backend ka project form/list ke format me laao
// (techStack string ho ya array, urls/features missing ho, sab chalega)
const normalizeProjects = (list: IProject[]): IProject[] =>
  list.map((item) => {
    const tech = (item as { techStack?: string | string[] }).techStack;
    const techArray = Array.isArray(tech)
      ? tech
      : typeof tech === "string"
        ? tech
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

    return {
      ...item,
      title: item.title ?? "",
      description: item.description ?? "",
      liveUrl: item.liveUrl ?? "",
      githubUrl: item.githubUrl ?? "",
      projectFeatures: item.projectFeatures ?? "",
      techStack: techArray,
    } as IProject;
  });

function ProjectStep() {
  const params = useParams<{ resumeId: string }>();
  const resumeId = params.resumeId;
  const router = useRouter();
  const searchParams = useSearchParams();

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";
  const previewPath = `/resume/${resumeId}/preview`;

  const { handleGenerateProjectdescription } = useAI();
  const { handleGetResume, handleUpdateResume } = useResume();

  const resume = useSelector((state: RootState) => state.resume.resume);

  const [fetched, setFetched] = useState(false);
  const [ready, setReady] = useState(false);

  const [projects, setProjects] = useState<IProject[]>([]);
  const [form, setForm] = useState<ProjectFormState>(emptyForm);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [descriptionGenerated, setDescriptionGenerated] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Form me kuch bhi bhara hai ya nahi
  const formHasData = Boolean(
    form.title.trim() ||
      form.techStack.trim() ||
      form.projectFeatures.trim() ||
      form.description.trim()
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

  /* 2. Data aane ke baad ek baar projects set karo (user ki editing overwrite nahi hogi) */
  useEffect(() => {
    if (!fetched || ready) return;

    // redux me kisi purane resume ka data ho sakta hai, use ignore karo
    const loadedId = (resume as { _id?: string } | null)?._id;
    const isStale = Boolean(loadedId) && loadedId !== resumeId;

    const existing = isStale ? [] : normalizeProjects(resume?.projects ?? []);

    setProjects(existing);
    // projects hain to list dikhao, nahi hain to seedha empty form
    setShowForm(existing.length === 0);
    setReady(true);
  }, [fetched, ready, resume, resumeId]);

  const updateField = (field: keyof ProjectFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    // Details badalne par purana AI description outdated ho sakta hai
    if (
      field === "title" ||
      field === "techStack" ||
      field === "projectFeatures"
    ) {
      setSuccessMessage("");
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingIndex(null);
    setDescriptionGenerated(false);
    setError("");
    setSuccessMessage("");
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
  };

  const closeForm = () => {
    resetForm();
    setShowForm(false);
  };

  const handleGenerateDescription = async () => {
    if (
      !form.title.trim() ||
      !form.techStack.trim() ||
      !form.projectFeatures.trim()
    ) {
      setError(
        "Please enter the project title, technology stack, and project features."
      );
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setSuccessMessage("");

      const result = await handleGenerateProjectdescription({
        jobTitle: form.title.trim(),
        techStack: form.techStack
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        projectFeatures: form.projectFeatures.trim(),
      });

      // Different response shapes handle karo
      const response = result as any;

      const descriptionData =
        response?.data?.data?.projectDescription ??
        response?.data?.projectDescription ??
        response?.projectDescription ??
        response?.data ??
        response;

      let description = "";

      if (Array.isArray(descriptionData)) {
        description = descriptionData
          .filter((item: unknown) => typeof item === "string")
          .join("\n");
      } else if (typeof descriptionData === "string") {
        description = descriptionData;
      }

      if (!description.trim()) {
        console.log("Unexpected AI response:", result);
        setError("AI could not generate a description. Please try again.");
        return;
      }

      setForm((prev) => ({ ...prev, description }));
      setDescriptionGenerated(true);
      setSuccessMessage("Description generated. You can edit it below.");
    } catch (err) {
      console.error("Project description generation error:", err);
      setError(
        "Something went wrong while generating the description. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  // Form se project object banata hai. Invalid ho to null return karta hai.
  const buildProjectFromForm = (): IProject | null => {
    if (!form.title.trim()) {
      setError("Please enter a project title.");
      return null;
    }

    if (!form.techStack.trim()) {
      setError("Please enter the technology stack.");
      return null;
    }

    if (!form.description.trim()) {
      setError("Please generate or write a project description first.");
      return null;
    }

    return {
      title: form.title.trim(),
      description: form.description.trim(),
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      techStack: form.techStack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      projectFeatures: form.projectFeatures.trim(),
    };
  };

  // "Save & Add Another" / "Update Project" button
  const handleAddProject = () => {
    setError("");
    setSuccessMessage("");

    const project = buildProjectFromForm();
    if (!project) return;

    if (editingIndex !== null) {
      setProjects((prev) =>
        prev.map((item, index) => (index === editingIndex ? project : item))
      );
    } else {
      setProjects((prev) => [...prev, project]);
    }

    closeForm();
  };

  const handleEditProject = (index: number) => {
    const project = projects[index];

    setForm({
      title: project.title,
      description: project.description,
      liveUrl: project.liveUrl,
      githubUrl: project.githubUrl,
      techStack: project.techStack.join(", "),
      projectFeatures: project.projectFeatures,
    });

    setEditingIndex(index);
    setDescriptionGenerated(true);
    setShowForm(true);
    setError("");
    setSuccessMessage("");
  };

  const handleDeleteProject = (index: number) => {
    const remaining = projects.length - 1;

    setProjects((prev) => prev.filter((_, i) => i !== index));

    if (editingIndex === index) {
      closeForm();
    } else if (editingIndex !== null && editingIndex > index) {
      setEditingIndex((prev) => (prev !== null ? prev - 1 : null));
    }

    // Saare projects delete ho gaye to form dikhao, taaki naya add kar sako
    if (remaining === 0) {
      setShowForm(true);
    }
  };

  const handleSaveAndContinue = async () => {
    setError("");

    let finalProjects = projects;

    // Form khula hai aur usme data hai -> pehle usko add karo
    if (showForm && formHasData) {
      const project = buildProjectFromForm();
      if (!project) return;

      finalProjects =
        editingIndex !== null
          ? projects.map((item, i) => (i === editingIndex ? project : item))
          : [...projects, project];
    }

    // Normal flow me kam se kam 1 project chahiye.
    // Preview se edit karte waqt user saare projects hata bhi sakta hai.
    if (finalProjects.length === 0 && !isFromPreview) {
      setError("Please add at least one project before continuing.");
      return;
    }

    try {
      setSaving(true);

      // DB me sirf projects jayenge
      const result = await handleUpdateResume(resumeId, {
        projects: finalProjects,
      });

      if (!result) {
        setError("Unable to save your projects. Please try again.");
        return;
      }

      // preview se aaye the to preview, warna next step
      router.push(isFromPreview ? previewPath : NEXT_ROUTE(resumeId));
    } catch (err) {
      console.error("Save projects error:", err);
      setError("Unable to save your projects. Please try again.");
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
    saving ||
    generating ||
    (!isFromPreview && projects.length === 0 && !formHasData);

  return (
    <>
      <LoadingUI
        show={!ready || saving || generating}
        message={
          generating
            ? "Generating your description..."
            : saving
              ? "Saving your projects..."
              : "Loading your details..."
        }
      />

      <ErrorMessage
        show={Boolean(error)}
        message={error}
        onClose={() => setError("")}
      />

      <StepShell
        wide
        step={CURRENT_STEP}
        title="Showcase your work."
        subtitle="Add projects that show your skills. AI can write the descriptions for you."
      >
        {ready && (
          <div className="space-y-3">
            {/* ===== Added projects ===== */}
            {projects.length > 0 && (
              <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                    ADDED PROJECTS ({projects.length})
                  </p>

                  {!showForm && (
                    <button
                      type="button"
                      onClick={openNewForm}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#722F37] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5D252D]"
                    >
                      <Plus size={14} />
                      Add Project
                    </button>
                  )}
                </div>

                <div className="grid max-h-60 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {projects.map((project, index) => (
                    <article
                      key={`${project.title}-${index}`}
                      className="rounded-xl border border-[#F0E3DF] bg-[#F8F4E7]/60 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold tracking-widest text-[#B77C83]">
                            PROJECT {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3 className="truncate text-sm font-semibold text-[#722F37]">
                            {project.title}
                          </h3>
                        </div>

                        <div className="flex shrink-0 gap-0.5">
                          <button
                            type="button"
                            onClick={() => handleEditProject(index)}
                            aria-label="Edit project"
                            className="rounded-md p-1.5 text-[#806B66] transition hover:bg-white hover:text-[#722F37]"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(index)}
                            aria-label="Delete project"
                            className="rounded-md p-1.5 text-[#806B66] transition hover:bg-[#FBEDEF] hover:text-[#A33F4C]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <p className="mt-1.5 line-clamp-2 whitespace-pre-line text-xs leading-5 text-[#786A65]">
                        {project.description}
                      </p>

                      {project.techStack.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {project.techStack.slice(0, 4).map((tech, i) => (
                            <span
                              key={`${tech}-${i}`}
                              className="rounded bg-[#F4E8E5] px-2 py-0.5 text-[10px] font-medium text-[#722F37]"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.techStack.length > 4 && (
                            <span className="px-1 py-0.5 text-[10px] text-[#A58E90]">
                              +{project.techStack.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      {(project.githubUrl || project.liveUrl) && (
                        <div className="mt-2 flex gap-3">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#722F37] hover:underline"
                            >
                              <Code2 size={12} />
                              GitHub
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#722F37] hover:underline"
                            >
                              <ExternalLink size={12} />
                              Live Demo
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ===== Project form ===== */}
            {showForm && (
              <section className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold tracking-wider text-[#80666A]">
                    {editingIndex !== null ? "EDIT PROJECT" : "ADD A PROJECT"}
                  </p>

                  {projects.length > 0 && (
                    <button
                      type="button"
                      onClick={closeForm}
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
                      Project Title <span className="text-[#D07A81]">*</span>
                    </label>
                    <input
                      value={form.title}
                      onChange={(e) => updateField("title", e.target.value)}
                      placeholder="e.g. AI Resume Builder"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Tech Stack <span className="text-[#D07A81]">*</span>
                    </label>
                    <input
                      value={form.techStack}
                      onChange={(e) => updateField("techStack", e.target.value)}
                      placeholder="React, Node.js, MongoDB"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Features & Contributions{" "}
                      <span className="text-[#D07A81]">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={form.projectFeatures}
                      onChange={(e) =>
                        updateField("projectFeatures", e.target.value)
                      }
                      placeholder="Describe the main features and your contributions..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>GitHub URL</label>
                    <input
                      type="url"
                      value={form.githubUrl}
                      onChange={(e) => updateField("githubUrl", e.target.value)}
                      placeholder="https://github.com/..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Live Project URL</label>
                    <input
                      type="url"
                      value={form.liveUrl}
                      onChange={(e) => updateField("liveUrl", e.target.value)}
                      placeholder="https://your-project.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* AI button */}
                <button
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={generating}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#722F37] bg-[#F3E2DF] px-4 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#EED4D1] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Sparkles size={15} />
                  {generating ? "Generating..." : "Generate Description with AI"}
                </button>

                {/* Description: AI se ya khud likho */}
                {descriptionGenerated ? (
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label className={labelClass}>Project Description</label>
                      {successMessage && (
                        <span className="flex items-center gap-1 text-[11px] font-medium text-[#456B45]">
                          <Check size={12} />
                          {successMessage}
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={5}
                      value={form.description}
                      onChange={(e) =>
                        updateField("description", e.target.value)
                      }
                      placeholder="Edit your description..."
                      className={`${inputClass} resize-none whitespace-pre-line`}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDescriptionGenerated(true)}
                    className="mt-2 text-xs font-medium text-[#722F37] hover:underline"
                  >
                    or write the description yourself
                  </button>
                )}

                {/* Form buttons */}
                <div className="mt-4 flex flex-col-reverse gap-2.5 border-t border-[#F0E3DF] pt-3 sm:flex-row sm:justify-end">
                  {projects.length > 0 && (
                    <button
                      type="button"
                      onClick={closeForm}
                      className="rounded-xl border border-[#E5D2CE] px-5 py-2 text-sm font-semibold text-[#806D6F] hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleAddProject}
                    disabled={generating}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#722F37] px-5 py-2 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Plus size={15} />
                    {editingIndex !== null
                      ? "Update Project"
                      : "Save & Add Another"}
                  </button>
                </div>
              </section>
            )}

            {/* ===== Hint ===== */}
            {showForm && projects.length === 0 && (
              <p className="text-center text-[11px] text-[#A58E90]">
                Only one project? Just click Save & Continue.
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
export default function GenerateProjectDescriptionPage() {
  return (
    <Suspense fallback={null}>
      <ProjectStep />
    </Suspense>
  );
}