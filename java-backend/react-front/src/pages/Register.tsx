import React, { useState } from "react";
import { useAuth } from "../state/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import type { RegisterPayload, Role } from "../Interfaces";

export default function Register(): React.JSX.Element {
  const { register } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [password, setPass] = useState<string>("");
  const [role, setRole] = useState<Role>("talent");
  const [company, setCompany] = useState<string>("");
  const [skills, setSkills] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    const payload: RegisterPayload = {
      email: email.trim(),
      password,
      role,
      profile: role === "client" ? { company: company.trim() } : undefined,
      preferences:
        role === "talent"
          ? {
              skills: skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : undefined,
    };

    try {
      const user = await register(payload); // backend returns { email, displayName, roles }
      const isClient =
        role === "client" ||
        (Array.isArray(user.roles) &&
          user.roles.some((r) => r.toUpperCase().includes("CLIENT")));
      nav(isClient ? "/client" : "/talent");
    } catch (e: any) {
      setErr(e?.message ?? "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden text-slate-100">
      {/* background gradient + floating color orbs */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b0b0c] via-[#111115] to-[#0b0b0c]" />
      <div
        className="pointer-events-none absolute -top-32 -left-20 h-[38rem] w-[38rem] rounded-full blur-3xl opacity-30"
        style={{
          background:
            "radial-gradient(closest-side, rgba(249,115,22,.35), transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-16 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-25"
        style={{
          background:
            "radial-gradient(closest-side, rgba(56,189,248,.30), transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-md p-6 md:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Create <span className="text-orange-400">Account</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Join the meta-search network — clients post, talents discover.
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="rounded-2xl border border-white/10 bg-[#1E1E20]/70 backdrop-blur-xl shadow-2xl p-6 md:p-7"
        >
          {/* top badge */}
          <div className="mb-5 flex items-center justify-between">
            <span className="text-xs px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
              New user
            </span>
            <span className="text-xs text-slate-400">Spring + JWT</span>
          </div>

          {err && (
            <div
              className="mb-4 text-sm rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 px-3 py-2"
              role="alert"
            >
              {err}
            </div>
          )}

          {/* Role select */}
          <label className="block text-sm text-slate-300 mb-1">
            Account type
          </label>
          <select
            className="w-full px-3 py-3 rounded-xl bg-[#2C2C2E] border border-white/10 text-slate-100
                       focus:outline-none focus:ring-2 focus:ring-orange-500/70 mb-4"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            <option value="talent">Talent (Find work)</option>
            <option value="client">Client (Post jobs)</option>
          </select>

          {/* Email */}
          <label className="block text-sm text-slate-300 mb-1">Email</label>
          <input
            className="w-full px-3 py-3 rounded-xl bg-[#2C2C2E] border border-white/10 placeholder:text-slate-400
                       focus:outline-none focus:ring-2 focus:ring-orange-500/70 mb-4"
            placeholder="you@example.com"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {/* Password */}
          <label className="block text-sm text-slate-300 mb-1">Password</label>
          <input
            type="password"
            className="w-full px-3 py-3 rounded-xl bg-[#2C2C2E] border border-white/10 placeholder:text-slate-400
                       focus:outline-none focus:ring-2 focus:ring-orange-500/70 mb-4"
            placeholder="••••••••"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPass(e.target.value)}
            required
          />

          {/* Conditional fields */}
          {role === "client" && (
            <>
              <label className="block text-sm text-slate-300 mb-1">
                Company
              </label>
              <input
                className="w-full px-3 py-3 rounded-xl bg-[#2C2C2E] border border-white/10 placeholder:text-slate-400
                           focus:outline-none focus:ring-2 focus:ring-orange-500/70 mb-4"
                placeholder="Company (optional)"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </>
          )}

          {role === "talent" && (
            <>
              <label className="block text-sm text-slate-300 mb-1">
                Skills
              </label>
              <input
                className="w-full px-3 py-3 rounded-xl bg-[#2C2C2E] border border-white/10 placeholder:text-slate-400
                           focus:outline-none focus:ring-2 focus:ring-orange-500/70 mb-4"
                placeholder="e.g. react, php, aws"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 py-3 rounded-xl font-semibold transition
                       bg-gradient-to-r from-orange-500 via-pink-500 to-sky-500
                       text-slate-900 shadow-md hover:opacity-95 active:opacity-90
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account…" : "Register"}
          </button>

          {/* Footer */}
          <div className="mt-5 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              className="text-orange-300 hover:text-orange-200 underline underline-offset-4"
              to="/login"
            >
              Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}