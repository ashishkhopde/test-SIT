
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
  UserRound,
} from "lucide-react";
import { useRegisterMutation } from "../api/authApi";

export default function Register() {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      }).unwrap();
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(
        error?.data?.message || "Registration failed. Please try again."
      );
    }
  };

  const fields = [
    {
      name: "username",
      label: "Username",
      type: "text",
      autoComplete: "username",
      placeholder: "Choose a username",
      Icon: UserRound,
    },
    {
      name: "email",
      label: "Email address",
      type: "email",
      autoComplete: "email",
      placeholder: "you@example.com",
      Icon: Mail,
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      autoComplete: "new-password",
      placeholder: "Create a password",
      Icon: LockKeyhole,
    },
    {
      name: "confirmPassword",
      label: "Confirm password",
      type: "password",
      autoComplete: "new-password",
      placeholder: "Enter your password again",
      Icon: LockKeyhole,
    },
  ];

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
            Start with a clearer view
          </p>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Bring your Instagram workspace together.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-white/75">
            Create an account to connect your profile and explore your recent
            media in one simple dashboard.
          </p>
          <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <span className="rounded-xl bg-white/15 p-3">
              <Camera size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold">Your social workspace starts here</p>
              <p className="mt-1 text-xs text-white/65">
                One account for your profile and media dashboard
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/55">
          Simple access. A more focused workspace.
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
            <div className="mb-7">
              <p className="text-sm font-semibold text-violet-700">Get started</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                Create your account
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                A few details and you’ll be ready to set up your workspace.
              </p>
            </div>

            <div className="space-y-4">
              {fields.map((field) => {
                const FieldIcon = field.Icon;
                const isPassword = field.type === "password";

                return (
                  <div key={field.name}>
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      {field.label}
                    </label>
                    <div className="relative">
                      <FieldIcon
                        aria-hidden="true"
                        size={18}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id={field.name}
                        type={isPassword && showPassword ? "text" : field.type}
                        required
                        autoComplete={field.autoComplete}
                        placeholder={field.placeholder}
                        className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 ${
                          isPassword ? "pr-12" : "pr-4"
                        } text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10`}
                        value={form[field.name]}
                        onChange={(e) => {
                          setErrorMessage("");
                          setForm({ ...form, [field.name]: e.target.value });
                        }}
                      />
                      {isPassword && (
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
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
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-700 transition hover:text-fuchsia-700"
              >
                Sign in
              </Link>
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Your details are used to create your dashboard account.
          </p>
        </div>
      </section>
    </main>
  );
}
