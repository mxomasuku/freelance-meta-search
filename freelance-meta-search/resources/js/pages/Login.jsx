// resources/js/pages/Login.jsx
import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPass] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const u = await login(email.trim(), password);
      nav(u?.role === 'client' ? '/client' : '/talent');
    } catch (e) {
      setErr(e?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden text-slate-100">
      {/* background gradient + orbs */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b0b0c] via-[#111115] to-[#0b0b0c]" />
      <div className="pointer-events-none absolute -top-24 -left-24 h-[38rem] w-[38rem] rounded-full blur-3xl opacity-30"
           style={{ background: 'radial-gradient(closest-side, rgba(249,115,22,.35), transparent 70%)' }}/>
      <div className="pointer-events-none absolute -bottom-16 -right-16 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-25"
           style={{ background: 'radial-gradient(closest-side, rgba(56,189,248,.30), transparent 70%)' }}/>

      <div className="relative w-full max-w-md p-6 md:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome <span className="text-orange-400">Back</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to continue your meta-search journey.
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="rounded-2xl border border-white/10 bg-[#1E1E20]/70 backdrop-blur-xl shadow-2xl p-6 md:p-7"
        >
          {/* badge */}
          <div className="mb-5 flex items-center justify-between">
            <span className="text-xs px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
              Secure sign-in
            </span>
            <span className="text-xs text-slate-400">Laravel + Sanctum</span>
          </div>

          {err && (
            <div
              className="mb-4 text-sm rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 px-3 py-2"
              role="alert"
            >
              {err}
            </div>
          )}

          <label htmlFor="email" className="block text-sm mb-1 text-slate-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className="w-full px-3 py-3 rounded-xl bg-[#2C2C2E] border border-white/10
                       placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/70"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!err}
          />

          <label htmlFor="password" className="block text-sm mb-1 mt-4 text-slate-300">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              required
              className="w-full px-3 py-3 pr-24 rounded-xl bg-[#2C2C2E] border border-white/10
                         placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/70"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPass(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute inset-y-0 right-2 my-auto h-9 px-3 rounded-lg text-sm
                         bg-slate-900/60 border border-white/10 text-slate-200 hover:text-white
                         focus:outline-none focus:ring-2 focus:ring-orange-500/70"
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full py-3 rounded-xl font-semibold transition
                       bg-gradient-to-r from-orange-500 via-pink-500 to-sky-500
                       text-slate-900 shadow-md hover:opacity-95 active:opacity-90
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>

          <div className="mt-5 text-center text-sm text-slate-400">
            No account?{' '}
            <a className="text-orange-300 hover:text-orange-200 underline underline-offset-4" href="/register">
              Register
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}