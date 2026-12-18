"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

import Navbar from "@/components/navbar/Navbar";
import type { RootState } from "@/lib/store/app.store";
import { useResume } from "@/features/resumeLayer/hook/useResume";

type ResumeItem = {
  _id: string;
  title?: string;
  createdAt?: string;
  updatedAt?: string;
};

const formatDate = (date?: string) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const steps = [
  "Enter your basic details",
  "AI writes your descriptions",
  "Edit anything you like",
  "Check ATS score & export",
];

/* ---------- Folder Card ---------- */
const ResumeFolder = ({
  resume,
  onOpen,
}: {
  resume: ResumeItem;
  onOpen: () => void;
}) => (
  <button
    type="button"
    onClick={onOpen}
    className="group relative flex flex-col text-left outline-none"
  >
    <div className="h-3 w-16 rounded-t-lg bg-[#D9A3A9] transition group-hover:bg-[#C98289]" />

    <div className="relative flex-1 overflow-hidden rounded-b-2xl rounded-tr-2xl border border-[#722F37]/10 bg-gradient-to-br from-[#F3D7D9] to-[#EBC7CB] p-4 pt-8 shadow-sm transition group-hover:-translate-y-1 group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-[#722F37]">
      <div className="absolute left-4 right-4 top-2 h-8 rounded-t-md border border-[#E8D9CB] bg-[#F8F4E7]" />

      <div className="relative">
        <h3 className="truncate text-base font-semibold text-[#32191C]">
          {resume.title?.trim() || "Untitled Resume"}
        </h3>
        <p className="mt-1 text-xs text-[#80666A]">
          {resume.updatedAt || resume.createdAt
            ? `Edited ${formatDate(resume.updatedAt || resume.createdAt)}`
            : "Draft"}
        </p>
      </div>
    </div>
  </button>
);

const Page = () => {
  const router = useRouter();

  const user = useSelector((state: RootState) => state.auth.user);
  const error = useSelector((state: RootState) => state.resume.error);
  const loading = useSelector((state: RootState) => state.resume.loading);
  const allResume = useSelector(
    (state: RootState) => state.resume.allResume
  ) ;

  const { handleCreateResume, handleGetAllResume } = useResume();

  const [creating, setCreating] = useState(false);
  const [localError, setLocalError] = useState("");

  const resumes = allResume ?? [];

  useEffect(() => {
    if (user) {
      handleGetAllResume();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCreate = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    try {
      setCreating(true);
      setLocalError("");

      const createdResume = await handleCreateResume();

      if (!createdResume?._id) {
        setLocalError("Unable to create resume. Please try again.");
        return;
      }

      router.push(`/resume/${createdResume._id}/generate-personalInfo`);
    } catch {
      setLocalError("Something went wrong. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleOpen = (id: string) => {
    router.push(`/resume/${id}/preview`);
  };

  return (
    <main className="min-h-screen bg-[#F3E1DF] font-sans text-[#32191C]">
      <Navbar />

      <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        {/* Heading */}
        <div className="mb-5 flex flex-col justify-between gap-3 border-b border-[#722F37]/10 pb-4 md:flex-row md:items-end">
          <div>
            <p className="mb-1 text-[10px] font-bold tracking-[0.2em] text-[#722F37] sm:text-xs">
              AI RESUME BUILDER
            </p>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
              Build your resume with AI.
            </h1>
          </div>

          <p className="max-w-sm text-xs leading-6 text-[#80666A] sm:text-sm">
            Share a few details, let AI write the descriptions, then edit,
            check your ATS score and export.
          </p>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-5">
          {/* ========== Create Resume ========== */}
          <div className="flex flex-col rounded-2xl border border-[#722F37]/10 bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
            <div className="flex h-28 items-center justify-center rounded-xl border border-[#D07A81]/20 bg-gradient-to-br from-[#F8E9E4] to-[#F8F4E7]">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#722F37] text-[#F8F4E7] shadow">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-6 w-6"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M12 18v-6m-3 3h6" />
                  </svg>
                </div>
                <p className="text-[10px] font-bold tracking-[0.14em] text-[#722F37]">
                  START A NEW RESUME
                </p>
              </div>
            </div>

            <div className="mt-4">
              <h2 className="text-xl font-bold sm:text-2xl">Create Resume</h2>
              <p className="mt-1.5 text-xs leading-6 text-[#80666A] sm:text-sm">
                Enter your basic details and our AI will generate
                professional, ATS-friendly descriptions for you.
              </p>
            </div>

            <div className="mt-4">
              <button
                onClick={handleCreate}
                disabled={creating}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#722F37] px-4 py-2.5 text-sm font-semibold text-[#F8F4E7] shadow-sm transition hover:bg-[#5C252D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F8F4E7] border-t-transparent" />
                    Creating Resume...
                  </>
                ) : (
                  <>
                    <span className="text-base leading-none">＋</span>
                    Create New Resume
                  </>
                )}
              </button>
            </div>

            {localError || error ? (
              <p className="mt-2 text-xs text-red-600">{localError || error}</p>
            ) : null}

            {/* How it works */}
            <div className="mt-4 border-t border-[#722F37]/10 pt-4">
              <p className="mb-2.5 text-[10px] font-bold tracking-wider text-[#80666A]">
                HOW IT WORKS
              </p>
              <ol className="flex flex-col gap-2">
                {steps.map((step, i) => (
                  <li key={step} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F3D7D9] text-[11px] font-bold text-[#722F37]">
                      {i + 1}
                    </span>
                    <span className="text-xs font-medium text-[#5C3B3F] sm:text-[13px]">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* ========== My Resumes ========== */}
          <div className="flex min-h-[360px] flex-col rounded-2xl border border-[#722F37]/10 bg-[#FFFEFA] p-4 shadow-sm sm:p-5 lg:max-h-[calc(100vh-240px)] lg:min-h-[420px]">
            <div className="flex items-center justify-between border-b border-[#722F37]/10 pb-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold sm:text-2xl">My Resumes</h2>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#F3D7D9] px-2 text-xs font-semibold text-[#722F37]">
                  {resumes.length}
                </span>
              </div>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#B68D91"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <rect x="3" y="3" width="8" height="7" rx="1" />
                <rect x="13" y="3" width="8" height="7" rx="1" />
                <rect x="3" y="12" width="8" height="9" rx="1" />
                <rect x="13" y="12" width="8" height="9" rx="1" />
              </svg>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {loading && resumes.length === 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-28 animate-pulse rounded-2xl bg-[#F3D7D9]/60"
                    />
                  ))}
                </div>
              ) : resumes.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {resumes.map((resume) => (
                    <ResumeFolder
                      key={resume._id}
                      resume={resume}
                      onOpen={() => handleOpen(resume._id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                  <div className="relative mb-4 flex h-28 w-44 items-center justify-center">
                    <div className="absolute h-24 w-40 rounded-full bg-[#F3DDE0]" />

                    <div className="absolute left-6 top-3 rotate-[-10deg] rounded-lg border border-[#E8D9CB] bg-[#F8F4E7] p-2.5 shadow-md">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#C98289"
                        strokeWidth="1.4"
                        className="h-9 w-9"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6M8 13h8M8 17h8" />
                      </svg>
                    </div>

                    <div className="absolute right-6 top-4 rotate-[10deg] rounded-lg border border-[#E8D9CB] bg-white p-2.5 shadow-md">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#D07A81"
                        strokeWidth="1.4"
                        className="h-8 w-8"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6M8 13h8M8 17h5" />
                      </svg>
                    </div>

                    <span className="absolute bottom-0 right-8 text-2xl text-[#722F37]">
                      ✦
                    </span>
                    <span className="absolute left-1 top-8 text-base text-[#D07A81]">
                      ✧
                    </span>
                  </div>

                  <h3 className="text-xl font-bold sm:text-2xl">
                    No resumes yet.
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-6 text-[#80666A] sm:text-sm">
                    Create your first resume in minutes. Just add your details
                    and let AI do the writing.
                  </p>

                  <button
                    onClick={handleCreate}
                    disabled={creating}
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-[#F8F4E7] shadow transition hover:-translate-y-0.5 hover:bg-[#5C252D] disabled:opacity-60"
                  >
                    <span className="text-base leading-none">＋</span>
                    {creating ? "Creating..." : "Create Your First Resume"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feature strip */}
        <div className="mt-5 rounded-xl bg-gradient-to-r from-[#EBC7CB] via-[#F3D9D9] to-[#E9C2C7] px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl text-[#722F37]">✦</span>
              <h3 className="text-base font-bold text-[#54252C] sm:text-lg">
                Everything you need to land the interview
              </h3>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-[#63363B] sm:text-sm">
              <span>✧ AI-generated descriptions</span>
              <span>✎ Easy editing</span>
              <span>▥ ATS score check</span>
              <span>⇩ Export resume</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Page;