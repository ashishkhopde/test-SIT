import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Camera,
  Check,
  ExternalLink,
  Image,
  Images,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";

import { useGetMeQuery, useLogoutMutation } from "../api/authApi";

import {
  useLazyGetConnectUrlQuery,
  useGetProfileQuery,
  useGetMediaQuery,
  useSyncInstagramMutation,
  useDisconnectInstagramMutation,
} from "../api/instagramApi";

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { data: userData, isLoading: userLoading } = useGetMeQuery();
  const { data: profileData, isLoading: profileLoading, isError } =
    useGetProfileQuery();

  const { data: mediaData } = useGetMediaQuery();

  const [getConnectUrl] = useLazyGetConnectUrlQuery();
  const [sync, { isLoading: syncing }] = useSyncInstagramMutation();
  const [disconnect] = useDisconnectInstagramMutation();
  const [logout] = useLogoutMutation();

  const user = userData?.user || userData?.data?.user || userData?.data;
  const profile =
    profileData?.account || profileData?.data?.account || profileData?.data;
  const media = mediaData?.media || mediaData?.data?.media || [];

  useEffect(() => {
    const status = searchParams.get("instagram");
    const reason = searchParams.get("reason");

    if (status === "connected") {
      alert("Instagram connected successfully!");
    } else if (status === "failed" || status === "denied") {
      alert(
        reason
          ? `Instagram connection failed: ${reason}`
          : "Instagram connection failed!"
      );
    }

    if (status) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      navigate("/login");
    } catch {
      alert("Logout failed");
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm("Disconnect Instagram?")) return;

    try {
      await disconnect().unwrap();
    } catch {
      alert("Unable to disconnect Instagram");
    }
  };

  const connectInstagram = async () => {
    try {
      const { url } = await getConnectUrl().unwrap();
      if (!url) {
        throw new Error("Instagram URL missing");
      }
      window.location.href = url;
    } catch (error) {
      alert(error?.data?.message || "Unable to connect Instagram");
    }
  };

  if (userLoading || profileLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 shadow-sm">
          <RefreshCw size={18} className="animate-spin text-violet-600" />
          Loading your workspace...
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7fb] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a href="/dashboard" className="flex items-center gap-3">
            <span className="rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-2.5 text-white shadow-lg shadow-violet-500/20">
              <Camera size={21} />
            </span>
            <span>
              <span className="block text-base font-semibold tracking-tight text-slate-950">
                Social Studio
              </span>
              <span className="hidden text-xs text-slate-500 sm:block">
                Instagram workspace
              </span>
            </span>
          </a>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.username || "User"}
              </p>
              <p className="text-xs text-slate-500">Creator dashboard</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
              {(user?.username || "U").slice(0, 1).toUpperCase()}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-violet-500/15"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 sm:py-10">
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-violet-700">
              Your workspace
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Good to see you, {user?.username || "creator"}.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Keep an eye on your Instagram profile and the content you’ve
              shared.
            </p>
          </div>
          {profile && !isError && (
            <button
              onClick={() => sync().unwrap().catch(() => alert("Sync failed"))}
              disabled={syncing}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:from-violet-800 hover:to-fuchsia-700 focus:outline-none focus:ring-4 focus:ring-violet-500/25 disabled:cursor-not-allowed disabled:opacity-65 sm:self-auto"
            >
              <RefreshCw size={16} className={syncing ? "animate-spin" : ""} />
              {syncing ? "Syncing..." : "Sync account"}
            </button>
          )}
        </section>

        {profile && !isError ? (
          <section className="overflow-hidden rounded-3xl border border-violet-200/70 bg-white shadow-sm shadow-violet-950/[0.03]">
            <div className="h-1.5 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-rose-400" />
            <div className="flex flex-col justify-between gap-6 p-5 sm:flex-row sm:items-center sm:p-7">
              <div className="flex items-center gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-700 ring-1 ring-violet-200/70 sm:h-[72px] sm:w-[72px]">
                  <Camera size={29} />
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                    <Check size={13} strokeWidth={3} />
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-semibold tracking-tight text-slate-950 sm:text-xl">
                      @{profile.username}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    Your Instagram account is ready to go.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={connectInstagram}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-500/15"
                >
                  Change account
                </button>
                <button
                  onClick={handleDisconnect}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 focus:outline-none focus:ring-4 focus:ring-rose-500/15"
                >
                  Disconnect
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-800 via-violet-700 to-fuchsia-700 p-7 text-white shadow-xl shadow-violet-900/10 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-28 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-300/20 blur-3xl"
            />
            <div className="relative max-w-2xl">
              <span className="mb-5 inline-flex rounded-2xl border border-white/15 bg-white/10 p-3.5">
                <Camera size={25} />
              </span>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-200">
                One quick step
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Bring your Instagram into focus.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/75 sm:text-base">
                Connect your professional account to see your profile details
                and recent media right here.
              </p>
              <button
                onClick={connectInstagram}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-800 shadow-lg transition hover:bg-violet-50 focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                Connect Instagram
                <ArrowUpRight size={17} />
              </button>
            </div>
          </section>
        )}

        <section aria-label="Instagram account statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat
            icon={<Users size={20} />}
            label="Followers"
            value={profile?.followersCount ?? "—"}
            detail={profile ? "Instagram audience" : "Connect an account to view"}
          />
          <Stat
            icon={<Images size={20} />}
            label="Total media"
            value={profile?.mediaCount ?? media.length}
            detail={profile ? "Posts and content" : "Your synced media"}
          />
          <Stat
            icon={<Camera size={20} />}
            label="Account type"
            value={profile?.accountType || "Not connected"}
            detail={profile ? "Profile category" : "Professional profile"}
          />
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-violet-700">Your content</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                Recent media
              </h2>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
              {media.length} {media.length === 1 ? "item" : "items"}
            </span>
          </div>

          {media.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <Image size={25} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Nothing here just yet
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {profile
                  ? "Sync your account to bring your latest Instagram media into your workspace."
                  : "Connect Instagram to see your latest posts in this space."}
              </p>
              {profile && (
                <button
                  onClick={() => sync().unwrap().catch(() => alert("Sync failed"))}
                  disabled={syncing}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 focus:outline-none focus:ring-4 focus:ring-violet-500/15 disabled:opacity-60"
                >
                  <RefreshCw size={15} className={syncing ? "animate-spin" : ""} />
                  {syncing ? "Syncing..." : "Sync your media"}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {media.slice(0, 8).map((item) => (
                <article
                  key={item.instagramMediaId || item._id}
                  className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/[0.07]"
                >
                  <div className="relative aspect-square overflow-hidden bg-slate-100">
                    <img
                      src={item.thumbnailUrl || item.mediaUrl}
                      alt={item.caption || "Instagram post"}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    {item.permalink && (
                      <a
                        href={item.permalink}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open Instagram post"
                        className="absolute right-3 top-3 rounded-lg bg-white/90 p-2 text-slate-700 opacity-0 shadow-sm backdrop-blur transition hover:bg-white group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-violet-500"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                    <p className="truncate text-xs font-medium text-slate-700">
                      {item.mediaType || "Instagram media"}
                    </p>
                    {item.permalink && (
                      <a
                        href={item.permalink}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="View Instagram post"
                        className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 sm:hidden"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Stat({ icon, label, value, detail }) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-100">
          {icon}
        </span>
        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Instagram
        </span>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 truncate text-2xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </article>
  );
}
