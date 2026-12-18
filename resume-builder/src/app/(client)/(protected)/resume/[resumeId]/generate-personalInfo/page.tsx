"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

import { useResume } from "@/features/resumeLayer/hook/useResume";
import { setError } from "@/features/resumeLayer/slice/resume.slice";

import type { RootState } from "@/lib/store/app.store";
import type { IpersonalInfo, IResume } from "@/types/resume.types";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 1;

const initialFormData: IpersonalInfo = {
  fullname: "",
  email: "",
  mobile: "",
  location: "",
  github: "",
  linkedin: "",
  porfolio: "",
};

const inputClass =
  "w-full rounded-lg border border-[#E5D2CE] bg-[#FFFEFA] px-3 py-2 text-sm text-[#4D3437] outline-none transition placeholder:text-[#B49A9A] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

const labelClass = "mb-1 block text-xs font-medium text-[#59383D] sm:text-[13px]";

function PersonalInfoForm() {
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();

  const { resumeId } = useParams<{ resumeId: string }>();
  const { handleGetResume, handleUpdateResume } = useResume();

  const { resume, loading, error } = useSelector(
    (state: RootState) => state.resume
  );

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";
  const previewPath = `/resume/${resumeId}/preview`;

  const [formData, setFormData] = useState<IpersonalInfo>(initialFormData);
  const [saving, setSaving] = useState(false);

  // prefill sirf ek baar ho, taaki user ki typing overwrite na ho
  const prefilled = useRef(false);

  /* 1. Page khulte hi backend se resume mangao */
  useEffect(() => {
    if (resumeId) {
      handleGetResume(resumeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  /* 2. Data aate hi form prefill karo (data nahi hai to form empty hi rahega) */
  useEffect(() => {
    if (prefilled.current || !resume) return;

    // redux me kisi purane resume ka data ho sakta hai, usse prefill mat karo
    const loadedId = (resume as { _id?: string })._id;
    if (loadedId && loadedId !== resumeId) return;

    const info = resume.personalInfo;
    if (info) {
      setFormData({
        fullname: info.fullname ?? "",
        email: info.email ?? "",
        mobile: info.mobile ?? "",
        location: info.location ?? "",
        github: info.github ?? "",
        linkedin: info.linkedin ?? "",
        porfolio: info.porfolio ?? "",
      });
    }

    prefilled.current = true;
  }, [resume, resumeId]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !formData.fullname.trim() ||
      !formData.email.trim() ||
      !formData.mobile.trim()
    ) {
      return;
    }

    const body: Partial<IResume> = { personalInfo: formData };

    setSaving(true);
    const updatedResume = await handleUpdateResume(resumeId, body);
    setSaving(false);

    if (updatedResume) {
      // preview se aaye the to preview, warna next step
      router.push(
        isFromPreview
          ? previewPath
          : getStepPath(resumeId, CURRENT_STEP + 1)
      );
    }
  };

  const handleBack = () => {
    router.push(
      isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP - 1)
    );
  };

  return (
    <>
      <LoadingUI
        show={loading}
        message={
          saving
            ? "Saving your personal information..."
            : "Loading your details..."
        }
      />

      <ErrorMessage
        show={Boolean(error)}
        message={error || ""}
        onClose={() => dispatch(setError(null))}
      />

      <StepShell
        step={CURRENT_STEP}
        title="Let's get to know you."
        subtitle="Start with your personal details so recruiters can identify and contact you."
      >
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm sm:p-5"
        >
          {/* Personal Details */}
          <p className="mb-3 text-[11px] font-bold tracking-wider text-[#80666A]">
            PERSONAL DETAILS
          </p>

          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullname" className={labelClass}>
                Full Name <span className="text-[#D07A81]">*</span>
              </label>
              <input
                id="fullname"
                name="fullname"
                type="text"
                value={formData.fullname}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address <span className="text-[#D07A81]">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="mobile" className={labelClass}>
                Mobile Number <span className="text-[#D07A81]">*</span>
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="location" className={labelClass}>
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Patna, Bihar, India"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="porfolio" className={labelClass}>
                Portfolio Website
              </label>
              <input
                id="porfolio"
                name="porfolio"
                type="url"
                value={formData.porfolio}
                onChange={handleChange}
                placeholder="https://yourportfolio.com"
                className={inputClass}
              />
            </div>
          </div>

          {/* Professional Links */}
          <p className="mb-3 mt-5 border-t border-[#F0E3DF] pt-4 text-[11px] font-bold tracking-wider text-[#80666A]">
            PROFESSIONAL LINKS
          </p>

          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <div>
              <label htmlFor="github" className={labelClass}>
                GitHub Profile
              </label>
              <input
                id="github"
                name="github"
                type="url"
                value={formData.github}
                onChange={handleChange}
                placeholder="https://github.com/username"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="linkedin" className={labelClass}>
                LinkedIn Profile
              </label>
              <input
                id="linkedin"
                name="linkedin"
                type="url"
                value={formData.linkedin}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
                className={inputClass}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-[#F0E3DF] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="rounded-xl border border-[#722F37] px-5 py-2.5 text-sm font-semibold text-[#722F37] transition hover:bg-[#F8F4E7] disabled:opacity-50"
            >
              {isFromPreview ? "← Back to Preview" : "← Back to Home"}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D252D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isFromPreview
                  ? "Save & Back to Preview"
                  : "Save & Continue"}
              {!saving && <span>→</span>}
            </button>
          </div>
        </form>
      </StepShell>
    </>
  );
}

// useSearchParams ko Suspense chahiye, warna build me error aata hai
export default function Page() {
  return (
    <Suspense fallback={null}>
      <PersonalInfoForm />
    </Suspense>
  );
}