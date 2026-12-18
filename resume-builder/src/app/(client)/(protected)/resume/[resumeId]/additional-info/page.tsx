"use client";

import { Suspense, useEffect, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { Award, Languages, Trophy, Plus, X } from "lucide-react";

import type { RootState } from "@/lib/store/app.store";
import type { IResume } from "@/types/resume.types";
import { useResume } from "@/features/resumeLayer/hook/useResume";

import LoadingUI from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";
import StepShell, { getStepPath } from "@/components/resumeStep/StepShell";

const CURRENT_STEP = 7;

const inputClass =
  "w-full rounded-lg border border-[#E5D2CE] bg-white px-3 py-2 text-sm text-[#4D3437] outline-none transition placeholder:text-[#B49A9A] focus:border-[#722F37] focus:ring-2 focus:ring-[#722F37]/10";

// Backend se data string ho ya array, dono chalega
const toList = (value?: string | string[] | null): string[] => {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : value.split(",");
  return arr.map((s) => String(s).trim()).filter(Boolean);
};

// Duplicate (case-insensitive) hata ke merge karta hai
const mergeItems = (existing: string[], incoming: string[]) => {
  const next = [...existing];
  incoming.forEach((item) => {
    if (!next.some((s) => s.toLowerCase() === item.toLowerCase())) {
      next.push(item);
    }
  });
  return next;
};

interface EntrySectionProps {
  title: string;
  icon: ReactNode;
  placeholder: string;
  hint: string;
  splitByComma: boolean;
  items: string[];
  input: string;
  onInputChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (value: string) => void;
}

function EntrySection({
  title,
  icon,
  placeholder,
  hint,
  items,
  input,
  onInputChange,
  onAdd,
  onRemove,
}: EntrySectionProps) {
  const hasPending = input.trim().length > 0;

  return (
    <section className="flex flex-col rounded-2xl border border-[#EAD9D5] bg-[#FFFEFA] p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#722F37]">
          {icon}
          <h2 className="text-sm font-bold">{title}</h2>
        </div>
        <span className="rounded-full bg-[#722F37]/10 px-2 py-0.5 text-[11px] font-semibold text-[#722F37]">
          {items.length}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder={placeholder}
          className={`${inputClass} min-w-0 flex-1 ${
            hasPending ? "border-[#D07A81]" : ""
          }`}
        />

        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${title}`}
          className={`inline-flex items-center justify-center rounded-lg bg-[#722F37] px-3 text-white transition hover:bg-[#5D252D] ${
            hasPending ? "animate-pulse ring-2 ring-[#D07A81]/50" : ""
          }`}
        >
          <Plus size={16} />
        </button>
      </div>

      <p
        className={`mt-1.5 text-[11px] ${
          hasPending ? "font-medium text-[#B4474F]" : "text-[#A58E90]"
        }`}
      >
        {hasPending ? "Click + to include this." : hint}
      </p>

      <div className="mt-2.5 flex max-h-32 min-h-12 flex-1 flex-wrap content-start gap-1.5 overflow-y-auto rounded-lg border border-[#F0E3DF] bg-[#F8F4E7]/50 p-2">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#E7C9C9] bg-[#F9EAEA] px-2.5 py-1 text-xs font-medium text-[#722F37]"
          >
            <span className="truncate">{item}</span>
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item}`}
              className="shrink-0 text-[#A45E65] transition hover:text-[#722F37]"
            >
              <X size={13} />
            </button>
          </span>
        ))}

        {items.length === 0 && (
          <p className="text-xs text-[#A58E90]">Nothing added yet.</p>
        )}
      </div>
    </section>
  );
}

function AdditionalInfoStep() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = params.resumeId as string;

  // preview se aaya hai ya nahi
  const isFromPreview = searchParams.get("from") === "preview";
  const previewPath = `/resume/${resumeId}/preview`;

  const { handleGetResume, handleUpdateResume } = useResume();

  const { resume, error } = useSelector((state: RootState) => state.resume);

  const [fetched, setFetched] = useState(false);
  const [ready, setReady] = useState(false);

  const [certifications, setCertifications] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [achievements, setAchievements] = useState<string[]>([]);

  const [certInput, setCertInput] = useState("");
  const [langInput, setLangInput] = useState("");
  const [achInput, setAchInput] = useState("");

  const [localError, setLocalError] = useState("");
  const [saving, setSaving] = useState(false);

  const hasPending = Boolean(
    certInput.trim() || langInput.trim() || achInput.trim()
  );

  /* 1. Page khulte hi backend se resume mangao */
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await handleGetResume(resumeId);
      } catch {
        // fetch fail ho to sections khali hi rahenge
      } finally {
        if (active) setFetched(true);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  /* 2. Data aane ke baad ek baar set karo (user ki editing overwrite nahi hogi) */
  useEffect(() => {
    if (!fetched || ready) return;

    // redux me kisi purane resume ka data ho sakta hai, use ignore karo
    const loadedId = (resume as { _id?: string } | null)?._id;
    const isStale = Boolean(loadedId) && loadedId !== resumeId;

    if (!isStale) {
      setCertifications(toList(resume?.certifications));
      setLanguages(toList(resume?.languages));
      setAchievements(toList(resume?.achievements));
    }

    setReady(true);
  }, [fetched, ready, resume, resumeId]);

  // Store ka error bhi same popup me
  useEffect(() => {
    if (error) setLocalError(error);
  }, [error]);

  const addFrom = (
    raw: string,
    splitByComma: boolean,
    setter: Dispatch<SetStateAction<string[]>>,
    clearInput: () => void
  ) => {
    const incoming = (splitByComma ? raw.split(/[,;\n]+/) : [raw])
      .map((s) => s.trim())
      .filter(Boolean);

    if (incoming.length === 0) return;

    setter((prev) => mergeItems(prev, incoming));
    clearInput();
    setLocalError("");
  };

  const removeItem = (
    value: string,
    setter: Dispatch<SetStateAction<string[]>>
  ) => {
    setter((prev) => prev.filter((item) => item !== value));
  };

  const handleSave = async () => {
    setLocalError("");

    if (hasPending) {
      setLocalError(
        "You typed something but haven't added it. Click the + button first."
      );
      return;
    }

    // DB me sirf ye teen cheezein jayengi
    const body: Partial<IResume> = {
      certifications,
      languages,
      achievements,
    };

    try {
      setSaving(true);

      const result = await handleUpdateResume(resumeId, body);

      if (!result) {
        setLocalError("Unable to save your information. Please try again.");
        return;
      }

      // Ye last step hai, isliye dono cases me preview pe hi jayenge
      router.push(previewPath);
    } catch {
      setLocalError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handlePrevious = () => {
    router.push(
      isFromPreview ? previewPath : getStepPath(resumeId, CURRENT_STEP - 1)
    );
  };

  return (
    <>
      <LoadingUI
        show={!ready || saving}
        message={
          saving
            ? "Saving your additional information..."
            : "Loading your details..."
        }
      />

      <ErrorMessage
        show={Boolean(localError)}
        message={localError}
        onClose={() => setLocalError("")}
      />

      <StepShell
        wide
        step={CURRENT_STEP}
        title="Additional information."
        subtitle="Add certifications, languages and achievements. All optional."
      >
        {ready && (
          <>
            <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-3">
              <EntrySection
                title="Certifications"
                icon={<Award size={16} />}
                placeholder="e.g. AWS Developer"
                hint="Separate multiple with commas."
                splitByComma
                items={certifications}
                input={certInput}
                onInputChange={setCertInput}
                onAdd={() =>
                  addFrom(certInput, true, setCertifications, () =>
                    setCertInput("")
                  )
                }
                onRemove={(v) => removeItem(v, setCertifications)}
              />

              <EntrySection
                title="Languages"
                icon={<Languages size={16} />}
                placeholder="e.g. English, Hindi"
                hint="Separate multiple with commas."
                splitByComma
                items={languages}
                input={langInput}
                onInputChange={setLangInput}
                onAdd={() =>
                  addFrom(langInput, true, setLanguages, () => setLangInput(""))
                }
                onRemove={(v) => removeItem(v, setLanguages)}
              />

              <EntrySection
                title="Achievements"
                icon={<Trophy size={16} />}
                placeholder="e.g. Won college hackathon"
                hint="One achievement at a time."
                splitByComma={false}
                items={achievements}
                input={achInput}
                onInputChange={setAchInput}
                onAdd={() =>
                  addFrom(achInput, false, setAchievements, () =>
                    setAchInput("")
                  )
                }
                onRemove={(v) => removeItem(v, setAchievements)}
              />
            </div>

            {/* Footer */}
            <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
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
                onClick={handleSave}
                disabled={saving}
                className="rounded-xl bg-[#722F37] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5D252D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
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
export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdditionalInfoStep />
    </Suspense>
  );
}