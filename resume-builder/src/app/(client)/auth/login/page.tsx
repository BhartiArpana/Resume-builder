
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Eye, EyeOff, Mail, Lock, LogIn } from "lucide-react";

import { useAuth } from "@/features/authLayer/hook/useAuth";
import type { RootState } from "@/lib/store/app.store";

import LoadingUi from "@/components/loading/LoadingUi";
import ErrorMessage from "@/components/Error/ErrorMessage";

import { setError } from "@/features/authLayer/slice/auth.slice";

export default function LoginPage() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { handleLogin } = useAuth();

  const loading = useSelector(
    (state: RootState) => state.auth.loading
  );

  const error = useSelector(
    (state: RootState) => state.auth.error
  );

  const user = useSelector(
    (state: RootState) => state.auth.user
  );

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    await handleLogin({
      email: formData.email.trim(),
      password: formData.password,
    });
  };

  const inputClass = (field: string) =>
    `w-full min-w-0 bg-transparent outline-none text-[#722F37] placeholder:text-[#a98c8d] text-sm ${
      errors[field] ? "border-red-500" : ""
    }`;

  return (
    <>
      <LoadingUi show={loading} message="Logging in..." />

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
                  Welcome Back
                </p>

                <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
                  Your career
                  <br />
                  starts here.
                </h1>

                <p className="mt-5 text-[#F8F4E7]/75 text-sm leading-7 max-w-sm">
                  Continue building your professional resume with AI-powered
                  suggestions and take the next step in your career.
                </p>
              </div>
            </div>

            <div className="relative z-10">
              <div className="w-12 h-1 bg-[#D07A81] rounded-full mb-4" />

              <p className="text-xs text-[#F8F4E7]/70">
                Your next opportunity is waiting.
              </p>
            </div>

            <div className="absolute -bottom-32 -right-24 w-72 h-72 rounded-full border border-[#D07A81]/30" />
            <div className="absolute -bottom-20 -right-12 w-52 h-52 rounded-full border border-[#D07A81]/30" />

          </section>

          {/* RIGHT LOGIN SECTION */}

          <section className="flex items-center justify-center bg-[#F8F4E7] px-4 py-6 sm:px-7 lg:px-7 xl:px-9">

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

              <div className="mb-6">
                <p className="text-[#D07A81] text-xs font-semibold uppercase tracking-[3px] mb-2">
                  Welcome Back
                </p>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#722F37]">
                  Login
                </h2>

                <p className="mt-2 text-xs sm:text-sm text-[#8D7472]">
                  Login to continue building your AI-powered resume.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* EMAIL */}

                <div>
                  <label className="block text-xs font-semibold text-[#722F37] mb-1.5">
                    Email Address
                  </label>

                  <div className={`flex items-center gap-3 px-3.5 py-3 rounded-lg border bg-white transition ${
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

                {/* PASSWORD */}

                <div>
                  <label className="block text-xs font-semibold text-[#722F37] mb-1.5">
                    Password
                  </label>

                  <div className={`flex items-center gap-3 px-3.5 py-3 rounded-lg border bg-white transition ${
                    errors.password
                      ? "border-red-400"
                      : "border-[#E8D9D3] focus-within:border-[#722F37]"
                  }`}>
                    <Lock size={17} className="shrink-0 text-[#D07A81]" />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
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

                {/* LOGIN BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#722F37] hover:bg-[#5D252D] text-[#F8F4E7] text-sm font-semibold py-3.5 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-[#722F37]/15"
                >
                  <LogIn size={17} />

                  {loading ? "Logging in..." : "Login"}
                </button>

              </form>

              {/* REGISTER LINK */}

              <div className="mt-6 text-center">
                <p className="text-xs sm:text-sm text-[#8D7472]">
                  Don't have an account?{" "}
                  <Link
                    href="/auth/register"
                    className="font-bold text-[#722F37] hover:text-[#D07A81] transition"
                  >
                    Create Account
                  </Link>
                </p>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2">
                <div className="h-px w-8 bg-[#E8D9D3]" />
                <p className="text-[10px] text-[#A98C8D]">
                  Secure Login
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
