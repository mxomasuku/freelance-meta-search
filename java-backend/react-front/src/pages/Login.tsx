import React, { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../state/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Login(): React.JSX.Element {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [password, setPass] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [showPw, setShowPw] = useState<boolean>(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const u = await login(email.trim(), password);
      const appRole =
        (u.roles || []).map((r) => r.toUpperCase()).some((r) => r.includes("CLIENT"))
          ? "client"
          : (u.roles || []).map((r) => r.toUpperCase()).some((r) => r.includes("TALENT"))
          ? "talent"
          : "talent";
      nav(appRole === "client" ? "/client" : "/talent", { replace: true });
    } catch (error: any) {
      setErr(error?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-blue-50 to-blue-100 text-gray-900">
      {/* --- Blue gradient orbs --- */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-[32rem] w-[32rem] rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(closest-side, rgba(59,130,246,0.3), transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-16 -right-16 h-[32rem] w-[32rem] rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(closest-side, rgba(14,165,233,0.25), transparent 70%)",
        }}
      />

      {/* --- Card --- */}
      <div className="relative w-full max-w-md p-6 md:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-blue-700">
            Welcome <span className="text-sky-500">Back</span>
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to continue your meta-search journey.
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="rounded-2xl border border-blue-100 bg-white shadow-2xl p-6 md:p-7"
        >
          {/* top badge */}
          <div className="mb-5 flex items-center justify-between">
            <span className="text-xs px-2.5 py-1 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
              Secure sign-in
            </span>
            <span className="text-xs text-gray-500">Spring Boot + JWT</span>
          </div>

          {err && (
            <div
              className="mb-4 text-sm rounded-lg border border-red-300 bg-red-50 text-red-700 px-3 py-2"
              role="alert"
            >
              {err}
            </div>
          )}

          {/* Email */}
          <label htmlFor="email" className="block text-sm mb-1 text-gray-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className="w-full px-3 py-3 rounded-xl bg-gray-50 border border-gray-300
                       placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 mb-3"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!err}
          />

          {/* Password */}
          <label htmlFor="password" className="block text-sm mb-1 text-gray-700">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              required
              className="w-full px-3 py-3 pr-24 rounded-xl bg-gray-50 border border-gray-300
                         placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPass(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute inset-y-0 right-2 my-auto h-9 px-3 rounded-lg text-sm
                         bg-blue-50 border border-gray-200 text-blue-700 hover:text-blue-900
                         focus:outline-none focus:ring-2 focus:ring-sky-500"
              aria-label={showPw ? "Hide password" : "Show password"}
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full py-3 rounded-xl font-semibold transition
                       bg-gradient-to-r from-blue-500 via-sky-500 to-indigo-500
                       text-white shadow-md hover:opacity-95 active:opacity-90
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>

          {/* Footer */}
          <div className="mt-5 text-center text-sm text-gray-600">
            No account?{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:text-blue-800 underline underline-offset-4"
            >
              Register
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}