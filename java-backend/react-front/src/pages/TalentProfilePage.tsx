import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

interface Profile {
  title?: string;
  location?: string;
  bio?: string;
}

interface Preferences {
  years?: number;
  remote_only?: boolean;
  skills?: string[];
}

interface TalentUser {
  id?: string;
  email: string;
  role?: string;
  profile?: Profile;
  preferences?: Preferences;
  profile_json?: Profile;
  preferences_json?: Preferences;
}

export default function TalentProfilePage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { token } = useAuth();

  const [user, setUser] = useState<TalentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      setLoading(true);
      setErr("");
      try {
        const res = await api.get(`/talent/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (alive) setUser(res.data);
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load profile.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id, token]);

  const prefs: Preferences =
    user?.preferences || user?.preferences_json || {};
  const prof: Profile = user?.profile || user?.profile_json || {};

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-slate-100">
      <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => nav(-1)}
            className="px-3 py-2 rounded-lg bg-[#1E1E20] border border-white/10 hover:border-orange-400/50 transition"
          >
            ← Back
          </button>
          <div className="text-xs px-3 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
            Talent Profile
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl p-6 bg-[#1E1E20] border border-white/10">
            Loading…
          </div>
        )}

        {err && !loading && (
          <div className="rounded-2xl p-6 bg-rose-900/20 border border-rose-500/30 text-rose-100">
            {err}
          </div>
        )}

        {!loading && !err && user && (
          <>
            {/* Header card */}
            <section className="rounded-2xl p-6 bg-[#1E1E20] border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">{user.email}</h1>
                  <p className="text-slate-400 mt-1">{prof.title || "—"}</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
                  {user.role || "Talent"}
                </span>
              </div>
              <div className="mt-4 grid sm:grid-cols-3 gap-3 text-sm text-slate-300">
                <div>
                  <span className="text-slate-400">Location:</span>{" "}
                  {prof.location || "—"}
                </div>
                <div>
                  <span className="text-slate-400">Experience:</span>{" "}
                  {prefs.years ?? "—"} yrs
                </div>
                <div>
                  <span className="text-slate-400">Remote:</span>{" "}
                  {String(prefs.remote_only ?? true)}
                </div>
              </div>
            </section>

            {/* Skills & preferences */}
            <section className="grid lg:grid-cols-2 gap-6">
              <div className="rounded-2xl p-6 bg-[#1E1E20] border border-white/10">
                <h2 className="text-lg font-semibold">Skills</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {prefs.skills && prefs.skills.length > 0 ? (
                    prefs.skills.map((s, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-1 rounded bg-[#121214] border border-white/10"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 text-sm">
                      No skills listed.
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl p-6 bg-[#1E1E20] border border-white/10">
                <h2 className="text-lg font-semibold">About</h2>
                <p className="mt-3 text-sm text-slate-300 whitespace-pre-wrap">
                  {prof.bio || "—"}
                </p>
              </div>
            </section>

            {/* Actions */}
            <section className="rounded-2xl p-6 bg-[#1E1E20] border border-white/10">
              <h2 className="text-lg font-semibold">Actions</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`mailto:${user.email}`}
                  className="px-4 py-2 rounded-xl font-semibold bg-[#121214] border border-white/10 hover:border-orange-400/50 transition"
                >
                  Message
                </a>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}