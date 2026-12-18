
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { Eye, EyeOff, User, Mail, Phone, Lock, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/authLayer/hook/useAuth";
import type { RootState } from "@/lib/store/app.store";

import LoadingUi from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";

import { setError } from "@/features/authLayer/slice/auth.slice";


export default function RegisterPage() {
  const dispatch = useDispatch();
  const { handleRegister } = useAuth();
   const router = useRouter();

   const user = useSelector(
    (state: RootState) => state.auth.user
  );

  const loading = useSelector(
    (state: RootState) => state.auth.loading
  );

  const error = useSelector(
    (state: RootState) => state.auth.error
  );

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

   useEffect(() => {
      if (user) {
        router.push("/");
      }
    }, [user, router]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    const mobileDigits = formData.mobile.replace(/\D/g, "");

    if (!formData.mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (mobileDigits.length < 7 || mobileDigits.length > 15) {
      newErrors.mobile = "Enter a valid mobile number";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    await handleRegister({
      name: formData.name.trim(),
      email: formData.email.trim(),
      mobile: formData.mobile.trim(),
      password: formData.password,
    });
  };

  const inputClass = (field: string) =>
    `w-full min-w-0 bg-transparent outline-none text-[#722F37] placeholder:text-[#a98c8d] text-sm ${
      errors[field] ? "border-red-500" : ""
    }`;

  return (
    <>
      <LoadingUi show={loading} message="Creating your account..." />

      <ErrorMessage
        show={Boolean(error)}
        message={error || ""}
        onClose={() => dispatch(setError(null))}
      />

      <main className="min-h-dvh w-full bg-[#F8F4E7] flex items-center justify-center p-3 sm:p-4 lg:p-5">

        <div className="w-full max-w-5xl min-h-0 lg:h-[min(92dvh,760px)] grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-2xl shadow-xl bg-white">

          {/* LEFT BRANDING SECTION */}

          <section className="relative hidden lg:flex flex-col justify-between bg-[#722F37] p-7 xl:p-9 text-[#F8F4E7] overflow-hidden">

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-[#F8F4E7] text-[#722F37] flex items-center justify-center font-bold text-lg">
                  A
                </div>

                <span className="text-lg font-semibold tracking-wide">
                  AAP
                </span>
              </div>

              <div className="mt-14 xl:mt-16">
                <p className="text-[#DFA6AA] text-xs uppercase tracking-[3px] mb-4">
                  AI Resume Builder
                </p>

                <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
                  Build your
                  <br />
                  career story.
                </h1>

                <p className="mt-5 text-[#F8F4E7]/75 text-sm leading-7 max-w-sm">
                  Create professional resumes with AI-powered suggestions.
                  Highlight your skills and experience to stand out.
                </p>
              </div>
            </div>

            <div className="relative z-10">
              <div className="w-12 h-1 bg-[#D07A81] rounded-full mb-4" />

              <p className="text-xs text-[#F8F4E7]/70">
                Your next opportunity starts with a stronger resume.
              </p>
            </div>

            <div className="absolute -bottom-32 -right-24 w-72 h-72 rounded-full border border-[#D07A81]/30" />
            <div className="absolute -bottom-20 -right-12 w-52 h-52 rounded-full border border-[#D07A81]/30" />

          </section>

          {/* RIGHT REGISTER SECTION */}

          <section className="flex items-center justify-center bg-[#F8F4E7] px-4 py-6 sm:px-7 lg:px-7 xl:px-9 lg:overflow-hidden">

            <div className="w-full max-w-sm">

              {/* MOBILE BRANDING */}

              <div className="lg:hidden flex items-center justify-center gap-3 mb-5">
                <div className="h-9 w-9 rounded-lg bg-[#722F37] text-[#F8F4E7] flex items-center justify-center font-bold text-lg">
                  A
                </div>

                <span className="text-lg font-bold text-[#722F37]">
                  AAP
                </span>
              </div>

              <div className="mb-5">
                <p className="text-[#D07A81] text-xs font-semibold uppercase tracking-[3px] mb-2">
                  Create account
                </p>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#722F37]">
                  Sign Up
                </h2>

                <p className="mt-2 text-xs sm:text-sm text-[#8D7472]">
                  Sign up to build your resume with AI.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">

                {/* FULL NAME */}

                <div>
                  <label className="block text-xs font-semibold text-[#722F37] mb-1.5">
                    Full Name
                  </label>

                  <div className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border bg-white transition ${
                    errors.name
                      ? "border-red-400"
                      : "border-[#E8D9D3] focus-within:border-[#722F37]"
                  }`}>
                    <User size={17} className="shrink-0 text-[#D07A81]" />

                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass("name")}
                    />
                  </div>

                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* EMAIL */}

                <div>
                  <label className="block text-xs font-semibold text-[#722F37] mb-1.5">
                    Email Address
                  </label>

                  <div className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border bg-white transition ${
                    errors.email
                      ? "border-red-400"
                      : "border-[#E8D9D3] focus-within:border-[#722F37]"
                  }`}>
                    <Mail size={17} className="shrink-0 text-[#D07A81]" />

                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      className={inputClass("email")}
                    />
                  </div>

                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* MOBILE */}

                <div>
                  <label className="block text-xs font-semibold text-[#722F37] mb-1.5">
                    Mobile Number
                  </label>

                  <div className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border bg-white transition ${
                    errors.mobile
                      ? "border-red-400"
                      : "border-[#E8D9D3] focus-within:border-[#722F37]"
                  }`}>
                    <Phone size={17} className="shrink-0 text-[#D07A81]" />

                    <input
                      type="tel"
                      name="mobile"
                      placeholder="Enter your mobile number"
                      value={formData.mobile}
                      onChange={handleChange}
                      className={inputClass("mobile")}
                    />
                  </div>

                  {errors.mobile && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.mobile}
                    </p>
                  )}
                </div>

                {/* PASSWORD */}

                <div>
                  <label className="block text-xs font-semibold text-[#722F37] mb-1.5">
                    Password
                  </label>

                  <div className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border bg-white transition ${
                    errors.password
                      ? "border-red-400"
                      : "border-[#E8D9D3] focus-within:border-[#722F37]"
                  }`}>
                    <Lock size={17} className="shrink-0 text-[#D07A81]" />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      className={inputClass("password")}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="shrink-0 text-[#A98C8D] hover:text-[#722F37] p-1"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* SUBMIT BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#722F37] hover:bg-[#5D252D] text-[#F8F4E7] text-sm font-semibold py-3 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-[#722F37]/15"
                >
                  <UserPlus size={17} />

                  {loading ? "Creating Account..." : "Create Account"}
                </button>

              </form>

              {/* LOGIN LINK */}

              <div className="mt-5 text-center">
                <p className="text-xs sm:text-sm text-[#8D7472]">
                  Already have an account?{" "}
                  <Link
                    href="/auth/login"
                    className="font-bold text-[#722F37] hover:text-[#D07A81] transition"
                  >
                    Login
                  </Link>
                </p>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2">
                <div className="h-px w-8 bg-[#E8D9D3]" />
                <p className="text-[10px] text-[#A98C8D]">
                  Secure registration
                </p>
                <div className="h-px w-8 bg-[#E8D9D3]" />
              </div>

            </div>
          </section>

        </div>
      </main>
    </>
  );
}
