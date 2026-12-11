
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { useLoginMutation } from "../api/authApi";

export default function Login() {
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await login({ ...form, email: form.email.trim() }).unwrap();
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(error?.data?.message || "Login failed. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-violet-800 via-purple-800 to-fuchsia-700 px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          aria-hidden="true"
          className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-fuchsia-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <span className="rounded-2xl border border-white/20 bg-white/10 p-3">
            <Camera size={24} />
          </span>
          <span className="text-lg font-semibold tracking-wide">Social Studio</span>
        </div>

        <div className="relative max-w-xl py-14">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-fuchsia-200">
            Your Instagram workspace
          </p>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Your account, all in focus.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-white/75">
            Sign in to manage your connected profile and keep up with your
            latest media.
          </p>
          <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <span className="rounded-xl bg-white/15 p-3">
              <Camera size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold">A clearer view of your account</p>
              <p className="mt-1 text-xs text-white/65">
                Profile and recent media in one place
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/55">
          Sign in securely to continue to your dashboard.
        </p>
      </aside>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <span className="rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-2.5 text-white shadow-lg shadow-violet-500/20">
              <Camera size={21} />
            </span>
            <span className="text-lg font-semibold text-slate-900">Social Studio</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/[0.04] sm:p-9"
          >
            <div className="mb-8">
              <p className="text-sm font-semibold text-violet-700">Welcome back</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                Sign in to your account
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Enter your details to open your Instagram dashboard.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    value={form.email}
                    onChange={(e) => {
                      setErrorMessage("");
                      setForm({ ...form, email: e.target.value });
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    aria-hidden="true"
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    value={form.password}
                    onChange={(e) => {
                      setErrorMessage("");
                      setForm({ ...form, password: e.target.value });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:from-violet-800 hover:to-fuchsia-700 focus:outline-none focus:ring-4 focus:ring-violet-500/25 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isLoading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="mt-7 text-center text-sm text-slate-500">
              New to Social Studio?{" "}
              <Link
                to="/register"
                className="font-semibold text-violet-700 transition hover:text-fuchsia-700"
              >
                Create an account
              </Link>
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Your session is protected with secure, http-only cookies.
          </p>
        </div>
      </section>
    </main>
  );
}
