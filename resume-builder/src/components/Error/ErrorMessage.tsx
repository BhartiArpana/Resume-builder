
"use client";

import { ErrorMessageProps } from "@/types/global-types";
import { X, AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorMessage({
  show,
  message = "Something went wrong. Please try again.",
  onClose,
  onRetry,
  retryText = "Try Again",
}: ErrorMessageProps) {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center
      justify-center bg-[#3B2025]/40 backdrop-blur-md
      px-4 py-6"
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="error-title"
        aria-describedby="error-description"
        className="relative w-full max-w-[360px]
        rounded-2xl border border-[#722F37]/15
        bg-[#F8F4E7] px-6 py-8 text-center
        shadow-2xl sm:max-w-[410px] sm:px-9 sm:py-10"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close error"
          className="absolute right-4 top-4 rounded-full
          p-2 text-[#722F37] transition
          hover:bg-[#D07A81]/20"
        >
          <X size={21} />
        </button>

        {/* Error Icon */}
        <div className="mx-auto mb-5 flex h-16 w-16
        items-center justify-center rounded-full
        bg-[#F5D9DC] text-[#722F37]">
          <AlertCircle size={34} strokeWidth={1.8} />
        </div>

        {/* Heading */}
        <h2
          id="error-title"
          className="font-serif text-xl font-semibold
          text-[#722F37] sm:text-2xl"
        >
          Something went wrong!
        </h2>

        {/* Error Message */}
        <p
          id="error-description"
          className="mt-3 break-words text-sm
          leading-relaxed text-[#76585B] sm:text-base"
        >
          {message}
        </p>

        {/* Retry Button */}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-7 inline-flex min-h-11
            w-full items-center justify-center gap-2
            rounded-xl bg-[#722F37] px-6 py-3
            text-sm font-semibold text-[#F8F4E7]
            transition duration-200
            hover:bg-[#5C242C]
            active:scale-[0.98]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#D07A81]
            focus-visible:ring-offset-2
            sm:w-auto"
          >
            <RefreshCw size={17} />
            {retryText}
          </button>
        )}
      </div>
    </div>
  );
}
