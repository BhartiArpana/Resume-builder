"use client";
import { LoadingProps } from "@/types/global-types";

export default function LoadingUI({
  show,
  message = "Please wait while we process your request...",
}: LoadingProps) {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center
      bg-[#3B2025]/35 backdrop-blur-md px-4 py-6"
    >
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-[360px] rounded-2xl
        border border-[#722F37]/15 bg-[#F8F4E7]
        px-6 py-10 text-center shadow-2xl
        sm:max-w-[400px] sm:px-10 sm:py-12"
      >
        {/* Spinner */}
        <div className="mx-auto mb-7 h-14 w-14 animate-spin
        rounded-full border-[5px] border-[#E8C7CB]
        border-t-[#722F37] border-r-[#D07A81]" />

        {/* Loading heading */}
        <h2 className="font-serif text-xl font-semibold
        text-[#722F37] sm:text-2xl">
          Loading...
        </h2>

        {/* Loading message */}
        <p className="mt-3 text-sm leading-relaxed
        text-[#76585B] sm:text-base">
          {message}
        </p>
      </div>
    </div>
  );
}
