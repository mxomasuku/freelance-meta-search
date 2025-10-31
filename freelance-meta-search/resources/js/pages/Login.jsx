import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPass] = useState('');
  const [err, setErr] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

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
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-gray-100 p-4">
      <form
        onSubmit={submit}
        className="bg-red-200 w-full max-w-md p-8 rounded-2xl shadow-xl border border-gray-700"
        noValidate
      >
        <h1 className="text-2xl font-semibold mb-6 text-center text-orange-500">
          Welcome Back
        </h1>

        {err && (
          <div
            className="mb-4 text-sm text-red-400 bg-red-900/30 border border-red-700 rounded p-2"
            role="alert"
          >
            {err}
          </div>
        )}

        <label htmlFor="email" className="block text-sm mb-1 text-gray-300">
          Email
        </label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          className="w-full bg-[#3A3A3C] border border-gray-600 text-gray-100 p-3 rounded-lg mb-4
                     focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!err}
        />

        <label htmlFor="password" className="block text-sm mb-1 text-gray-300">
          Password
        </label>
        <div className="relative mb-6">
          <input
            id="password"
            type={showPw ? 'text' : 'password'}
            autoComplete="current-password"
            required
            className="w-full bg-[#3A3A3C] border border-gray-600 text-gray-100 p-3 pr-12 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPass(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            className="absolute inset-y-0 right-2 my-auto h-9 px-3 rounded-md
                       text-gray-300 hover:text-white
                       focus:outline-none focus:ring-2 focus:ring-orange-500"
            aria-label={showPw ? 'Hide password' : 'Show password'}
          >
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold transition
                     bg-orange-500 hover:bg-orange-600 active:bg-orange-700
                     disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <div className="text-sm mt-6 text-center text-gray-400">
          No account?{' '}
          <a
            className="text-orange-400 hover:text-orange-500 underline transition"
            href="/register"
          >
            Register
          </a>
        </div>
      </form>
    </div>
  );
}