import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  ExternalLink,
  Film,
  Image,
  Images,
  Layers,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";

import { useGetMeQuery, useLogoutMutation } from "../api/authApi";
import { PageLoader } from "../components/PageLoader";
import { ConfirmPopup, FeedbackPopup } from "../components/PopupModal";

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

  const { data: mediaData, isLoading: mediaLoading } = useGetMediaQuery();

  const [getConnectUrl, { isFetching: connectingInstagram }] =
    useLazyGetConnectUrlQuery();
  const [sync, { isLoading: syncing }] = useSyncInstagramMutation();
  const [disconnect, { isLoading: disconnecting }] =
    useDisconnectInstagramMutation();
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();
  const [mediaFilter, setMediaFilter] = useState("ALL");
  const [popup, setPopup] = useState(null);
  const [disconnectConfirmOpen, setDisconnectConfirmOpen] = useState(false);

  const user = userData?.user || userData?.data?.user || userData?.data;
  const profile =
    profileData?.account || profileData?.data?.account || profileData?.data;
  const media = useMemo(
    () => mediaData?.media || mediaData?.data?.media || [],
    [mediaData]
  );

  const filteredMedia = useMemo(() => {
    if (mediaFilter === "ALL") return media;
    if (mediaFilter === "IMAGE") {
      return media.filter(
        (item) =>
          item.mediaType === "IMAGE" || item.mediaType === "CAROUSEL_ALBUM"
      );
    }
    return media.filter((item) => item.mediaType === mediaFilter);
  }, [media, mediaFilter]);

  useEffect(() => {
    const status = searchParams.get("instagram");
    const reason = searchParams.get("reason");

    if (status === "connected") {
      setPopup({
        variant: "success",
        title: "Instagram connected",
        message: "Your Instagram profile and posts are now linked to your workspace.",
      });
    } else if (status === "failed" || status === "denied") {
      setPopup({
        variant: "error",
        title: "Instagram connection failed",
        message:
          reason ||
          (status === "denied"
            ? "Authorization was cancelled before completing."
            : "Please check your Instagram permissions and try again."),
      });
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
      setPopup({
        variant: "error",
        title: "Sign out failed",
        message: "Unable to end your session right now. Please try again.",
      });
    }
  };

  const handleSync = async () => {
    try {
      const res = await sync().unwrap();
      const count = res?.data?.mediaSynced;
      setPopup({
        variant: "success",
        title: "Instagram synced",
        message:
          typeof count === "number"
            ? `Synced ${count} ${count === 1 ? "post" : "posts"} from your Instagram account.`
            : "Your profile and posts are up to date.",
      });
    } catch (error) {
      setPopup({
        variant: "error",
        title: "Sync failed",
        message:
          error?.data?.message ||
          "Unable to sync Instagram media right now. Please try again.",
      });
    }
  };

  const confirmDisconnect = async () => {
    try {
      await disconnect().unwrap();
      setDisconnectConfirmOpen(false);
      setPopup({
        variant: "success",
        title: "Instagram disconnected",
        message: "Your Instagram account has been removed from this workspace.",
      });
    } catch {
      setDisconnectConfirmOpen(false);
      setPopup({
        variant: "error",
        title: "Unable to disconnect",
        message: "Could not disconnect your Instagram account. Please try again.",
      });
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
      setPopup({
        variant: "error",
        title: "Unable to connect Instagram",
        message:
          error?.data?.message ||
          "Could not start Instagram authorization. Please try again.",
      });
    }
  };

  if (userLoading || profileLoading) {
    return (
      <PageLoader
        label="Loading your workspace..."
        sublabel="Fetching your profile and Instagram account"
      />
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
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">
                {loggingOut ? "Signing out..." : "Sign out"}
              </span>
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
              onClick={handleSync}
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
                  disabled={connectingInstagram}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {connectingInstagram ? "Connecting..." : "Change account"}
                </button>
                <button
                  onClick={() => setDisconnectConfirmOpen(true)}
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
                disabled={connectingInstagram}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-800 shadow-lg transition hover:bg-violet-50 focus:outline-none focus:ring-4 focus:ring-white/30 disabled:cursor-not-allowed disabled:opacity-75"
              >
                {connectingInstagram ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    Connect Instagram
                    <ArrowUpRight size={17} />
                  </>
                )}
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
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-violet-700">Your content</p>
              <div className="mt-1 flex items-center gap-3">
                <h2 className="text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                  Recent media
                </h2>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500">
                  {filteredMedia.length}{" "}
                  {filteredMedia.length === 1 ? "item" : "items"}
                </span>
              </div>
            </div>

            {media.length > 0 && (
              <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-sm">
                {[
                  { key: "ALL", label: "All" },
                  { key: "IMAGE", label: "Photos" },
                  { key: "VIDEO", label: "Reels & Video" },
                ].map((tab) => {
                  const active = mediaFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMediaFilter(tab.key)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {mediaLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
                >
                  <div className="aspect-[4/5] animate-pulse bg-slate-200/80" />
                  <div className="space-y-3 p-4">
                    <div className="h-3.5 w-4/5 animate-pulse rounded bg-slate-200/80" />
                    <div className="h-3.5 w-3/5 animate-pulse rounded bg-slate-200/80" />
                    <div className="flex justify-between border-t border-slate-100 pt-3">
                      <div className="h-3 w-20 animate-pulse rounded bg-slate-200/80" />
                      <div className="h-3 w-16 animate-pulse rounded bg-slate-200/80" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : media.length === 0 ? (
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
                  onClick={handleSync}
                  disabled={syncing}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 focus:outline-none focus:ring-4 focus:ring-violet-500/15 disabled:opacity-60"
                >
                  <RefreshCw size={15} className={syncing ? "animate-spin" : ""} />
                  {syncing ? "Syncing..." : "Sync your media"}
                </button>
              )}
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                No posts match this filter yet.
              </p>
              <button
                type="button"
                onClick={() => setMediaFilter("ALL")}
                className="mt-3 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
              >
                Show all posts
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredMedia.map((item) => (
                <MediaCard key={item.instagramMediaId || item._id} item={item} />
              ))}
            </div>
          )}
        </section>
      </main>

      <FeedbackPopup popup={popup} onClose={() => setPopup(null)} />
      <ConfirmPopup
        open={disconnectConfirmOpen}
        title="Disconnect Instagram?"
        message="This will unlink your Instagram profile and remove synced posts from your workspace. You can reconnect anytime."
        confirmLabel={disconnecting ? "Disconnecting..." : "Yes, disconnect"}
        loading={disconnecting}
        onConfirm={confirmDisconnect}
        onCancel={() => setDisconnectConfirmOpen(false)}
      />
    </div>
  );
}

function MediaCard({ item }) {
  const [previewFailed, setPreviewFailed] = useState(false);

  const previewSrc = item.thumbnailUrl || item.mediaUrl;
  const isVideoOnly =
    item.mediaType === "VIDEO" && !item.thumbnailUrl && Boolean(item.mediaUrl);

  const typeMeta =
    item.mediaType === "VIDEO"
      ? { label: "Reel / Video", Icon: Film }
      : item.mediaType === "CAROUSEL_ALBUM"
      ? { label: "Photo", Icon: Layers }
      : { label: "Photo", Icon: Image };

  const TypeIcon = typeMeta.Icon;

  const formattedDate = item.timestamp
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date(item.timestamp))
    : "Recent";

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] transition duration-200 hover:-translate-y-1 hover:border-violet-200/80 hover:shadow-xl hover:shadow-violet-950/[0.08]">
      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        {!previewFailed && isVideoOnly ? (
          <video
            src={item.mediaUrl}
            muted
            playsInline
            preload="metadata"
            onError={() => setPreviewFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : !previewFailed && previewSrc ? (
          <img
            src={previewSrc}
            alt={item.caption || "Instagram post"}
            loading="lazy"
            onError={() => setPreviewFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-violet-50 to-fuchsia-50 px-4 text-center text-violet-700">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-violet-100">
              <TypeIcon size={22} />
            </span>
            <span className="text-xs font-medium text-slate-600">
              Preview unavailable
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/45 via-slate-950/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
        />

        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <TypeIcon size={12} />
          {typeMeta.label}
        </span>

        {item.permalink && (
          <a
            href={item.permalink}
            target="_blank"
            rel="noreferrer"
            aria-label="Open Instagram post"
            className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-slate-700 shadow-md backdrop-blur transition hover:bg-white hover:text-violet-700 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-violet-500 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ExternalLink size={15} />
          </a>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <p
          className={`line-clamp-2 text-sm leading-5 ${
            item.caption ? "text-slate-700" : "italic text-slate-400"
          }`}
        >
          {item.caption || "No caption provided"}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <Calendar size={13} className="text-slate-400" />
            {formattedDate}
          </span>

          {item.permalink && (
            <a
              href={item.permalink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-violet-700 transition hover:text-fuchsia-700"
            >
              View post
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </article>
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
