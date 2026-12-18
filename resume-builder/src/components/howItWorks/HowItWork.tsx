
"use client";

import Link from "next/link";
import Navbar from "@/components/navbar/Navbar";

const steps = [
  {
    number: "01",
    title: "Create Your Resume",
    description:
      "Start your professional journey by creating a new resume. Choose a fresh canvas and begin building your career profile.",
    icon: "✦",
    tag: "GET STARTED",
  },
  {
    number: "02",
    title: "Add Your Details",
    description:
      "Enter your personal information, education, work experience, projects and skills to build a complete professional profile.",
    icon: "✎",
    tag: "YOUR PROFILE",
  },
  {
    number: "03",
    title: "Generate Content with AI",
    description:
      "Use AI assistance to generate your professional summary, skills and descriptions that communicate your experience more effectively.",
    icon: "✧",
    tag: "AI POWERED",
  },
  {
    number: "04",
    title: "Analyze Your ATS Score",
    description:
      "Analyze your resume with ATS scoring to understand its compatibility and identify areas that may need improvement.",
    icon: "▥",
    tag: "ATS ANALYSIS",
  },
  {
    number: "05",
    title: "Preview & Export",
    description:
      "Review your completed resume in a clean professional layout, make final adjustments and export your resume.",
    icon: "▤",
    tag: "READY TO SHARE",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="min-h-screen bg-[#F3E1DF] text-[#32191C]">
      <Navbar />

      {/* Hero Section */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">

        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#722F37]/15 bg-[#FFFEFA] px-4 py-2 text-xs font-semibold text-[#722F37] transition hover:bg-[#F8F4E7] sm:text-sm"
          >
            <span>←</span>
            Back to Home
          </Link>
        </div>

        <div className="grid gap-8 border-b border-[#722F37]/10 pb-10 md:grid-cols-[1.2fr_0.8fr] md:items-end lg:pb-14">

          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#722F37] sm:text-xs">
              YOUR CAREER, YOUR STORY
            </p>

            <h1 className="max-w-2xl font-serif text-4xl leading-tight text-[#32191C] sm:text-5xl lg:text-6xl">
              From a blank page to a
              <span className="text-[#722F37]"> stronger resume.</span>
            </h1>
          </div>

          <p className="max-w-lg text-sm leading-7 text-[#80666A] sm:text-base">
            Building a professional resume doesn't have to be complicated.
            Follow a simple process, get assistance from AI, analyze your
            ATS score and prepare your resume with confidence.
          </p>
        </div>

        {/* Process Introduction */}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#722F37]">
              THE PROCESS
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
              How it works.
            </h2>
          </div>

          <p className="text-sm text-[#80666A]">
            5 simple steps to build your resume.
          </p>
        </div>

        {/* Steps */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {steps.map((step, index) => (
            <article
              key={step.number}
              className={`group flex flex-col rounded-2xl border border-[#722F37]/10 bg-[#FFFEFA] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-7 ${
                index === 3 ? "lg:col-start-1" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3D7D9] font-serif text-2xl text-[#722F37]">
                  {step.icon}
                </div>

                <span className="font-serif text-3xl text-[#D8B8B9]">
                  {step.number}
                </span>
              </div>

              <p className="mt-7 text-[9px] font-bold tracking-[0.2em] text-[#A47B7E]">
                {step.tag}
              </p>

              <h3 className="mt-2 font-serif text-xl text-[#32191C] sm:text-2xl">
                {step.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-7 text-[#80666A]">
                {step.description}
              </p>

              <div className="mt-6 h-px w-full bg-[#722F37]/10" />

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-medium text-[#80666A]">
                  Step {step.number}
                </span>

                <span className="text-lg text-[#722F37] transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <section className="mt-12 overflow-hidden rounded-3xl border border-[#722F37]/10 bg-gradient-to-r from-[#EBC7CB] via-[#F3D9D9] to-[#E9C2C7] px-5 py-10 text-center sm:mt-16 sm:px-10 sm:py-14">

          <p className="text-xs font-bold tracking-[0.22em] text-[#722F37]">
            YOUR NEXT CHAPTER STARTS HERE
          </p>

          <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl leading-tight text-[#54252C] sm:text-4xl lg:text-5xl">
            Ready to create a resume that represents you?
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#80666A] sm:text-base">
            Bring your experience, skills and ambitions together.
            Let AI help you present your professional story.
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#722F37] px-7 py-3.5 text-sm font-semibold text-[#F8F4E7] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#5C252D]"
          >
            Create Your Resume
            <span>→</span>
          </Link>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#722F37]/10 py-7 text-center sm:flex-row sm:text-left">
          <p className="font-serif text-lg text-[#722F37]">
            ✦ Resume Studio
          </p>

          <Link
            href="/"
            className="text-sm font-medium text-[#80666A] transition hover:text-[#722F37]"
          >
            ← Back to Home
          </Link>

          <p className="text-xs text-[#A08384]">
            Build your career story with confidence.
          </p>
        </footer>

      </section>
    </main>
  );
}
