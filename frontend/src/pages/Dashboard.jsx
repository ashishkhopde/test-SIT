
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Camera,
  Images,
  Users,
  RefreshCw,
  LogOut,
  ExternalLink,
} from "lucide-react";

import { useGetMeQuery, useLogoutMutation } from "../api/authApi";

import {
  useGetProfileQuery,
  useGetMediaQuery,
  useSyncInstagramMutation,
  useDisconnectInstagramMutation,
} from "../api/instagramApi";

const API_URL = "http://localhost:5000/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { data: userData, isLoading: userLoading } = useGetMeQuery();
  const { data: profileData, isLoading: profileLoading, isError } =
    useGetProfileQuery();

  const { data: mediaData } = useGetMediaQuery();

  const [sync, { isLoading: syncing }] = useSyncInstagramMutation();
  const [disconnect] = useDisconnectInstagramMutation();
  const [logout] = useLogoutMutation();

  const user = userData?.user || userData?.data?.user || userData?.data;
  const profile =
    profileData?.account || profileData?.data?.account || profileData?.data;
  const media = mediaData?.media || mediaData?.data?.media || [];

  useEffect(() => {
    const status = searchParams.get("instagram");

    if (status === "connected") {
      alert("Instagram connected successfully!");
    } else if (status === "failed" || status === "denied") {
      alert("Instagram connection failed!");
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

  if (userLoading || profileLoading) {
    return <div className="p-10 text-center">Loading dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-6 py-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            InstaFlow
          </h1>
          <p className="text-sm text-slate-500">
            Welcome, {user?.username || "User"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm"
        >
          <LogOut size={17} /> Logout
        </button>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">
        <div>
          <h2 className="text-2xl font-bold">Dashboard Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage your Instagram account and content.
          </p>
        </div>

        {profile && !isError ? (
          <section className="rounded-2xl border bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
                  <Camera className="text-purple-600" size={32} />
                </div>

                <div>
                  <h3 className="text-lg font-bold">
                    @{profile.username}
                  </h3>
                  <p className="text-sm text-green-600">Connected</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => window.location.href = `${API_URL}/instagram/connect`}
                  className="rounded-xl border px-4 py-2 text-sm"
                >
                  Change Account
                </button>

                <button
                  onClick={() => sync().unwrap().catch(() => alert("Sync failed"))}
                  disabled={syncing}
                  className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  <RefreshCw size={16} />
                  {syncing ? "Syncing..." : "Sync"}
                </button>

                <button
                  onClick={handleDisconnect}
                  className="rounded-xl border border-red-200 px-4 py-2 text-sm text-red-600"
                >
                  Disconnect
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border bg-white p-10 text-center">
            <Camera className="mx-auto mb-4 text-purple-600" size={45} />
            <h3 className="text-xl font-bold">Connect Instagram</h3>
            <p className="my-3 text-sm text-slate-500">
              Connect your professional Instagram account to get started.
            </p>

            <button
              onClick={() => window.location.href = `${API_URL}/instagram/connect`}
              className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white"
            >
              Connect Instagram
            </button>
          </section>
        )}

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Stat
            icon={<Users size={22} />}
            label="Followers"
            value={profile?.followersCount ?? "—"}
          />
          <Stat
            icon={<Images size={22} />}
            label="Total Media"
            value={profile?.mediaCount ?? media.length}
          />
          <Stat
            icon={<Camera size={22} />}
            label="Account Type"
            value={profile?.accountType || "Not connected"}
          />
        </section>

        <section>
          <h3 className="mb-4 text-xl font-bold">Recent Media</h3>

          {media.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
              No media available. Connect and sync Instagram first.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {media.slice(0, 8).map((item) => (
                <div
                  key={item.instagramMediaId || item._id}
                  className="overflow-hidden rounded-xl border bg-white"
                >
                  <img
                    src={item.thumbnailUrl || item.mediaUrl}
                    alt={item.caption || "Instagram post"}
                    className="aspect-square w-full object-cover"
                  />

                  <div className="flex items-center justify-between p-3">
                    <span className="text-xs text-slate-500">
                      {item.mediaType}
                    </span>

                    {item.permalink && (
                      <a
                        href={item.permalink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-purple-600"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="rounded-2xl border bg-white p-6">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
        {icon}
      </div>
      <p className="text-sm text-slate-500">{label}</p>
      <h3 className="mt-2 text-2xl font-bold">{value}</h3>
    </div>
  );
}
