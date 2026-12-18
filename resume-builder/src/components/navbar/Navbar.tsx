
"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { LogIn, CircleUserRound, FileText } from "lucide-react";
import type { RootState } from "@/lib/store/app.store";

export default function Navbar() {
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <nav className="sticky top-0 z-50 border-b border-[#722F37]/10 bg-[#F8F4E7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#722F37] text-[#F8F4E7]">
            <FileText size={20} />
          </div>

          <span className="font-serif text-xl font-semibold tracking-wide text-[#722F37]">
            Resume Studio
          </span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-5 sm:gap-8">
          {user ? (
            <Link
              href="/dashboard"
              aria-label="Go to dashboard"
              title="Dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#722F37]/20 bg-white text-[#722F37] transition hover:bg-[#F2E3E3]"
            >
              <CircleUserRound size={22} />
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="flex items-center gap-2 rounded-lg border border-[#722F37]/20 px-4 py-2 text-sm font-semibold text-[#722F37] transition hover:bg-[#722F37] hover:text-[#F8F4E7]"
            >
              <LogIn size={17} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
