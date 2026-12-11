import { Camera } from "lucide-react";

export function PageLoader({
  label = "Loading Social Studio...",
  sublabel = "Please wait a moment",
}) {
  return (
    <main
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#f7f7fb] px-5 text-slate-900"
    >
      <div className="flex flex-col items-center rounded-3xl border border-slate-200/80 bg-white px-8 py-7 text-center shadow-xl shadow-slate-900/[0.04]">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-2xl border-2 border-violet-200 border-t-violet-600"
          />
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/25">
            <Camera size={20} />
          </span>
        </div>

        <p className="mt-4 text-sm font-semibold tracking-tight text-slate-900">
          {label}
        </p>
        <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
      </div>
    </main>
  );
}

export function TopRouteProgress({ routeKey }) {
  return (
    <div
      key={routeKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-transparent"
    >
      <div className="route-progress-bar h-full w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-rose-400" />
    </div>
  );
}
