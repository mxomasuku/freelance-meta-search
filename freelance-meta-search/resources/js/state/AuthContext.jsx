// resources/js/state/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user,  setUser]  = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  // Validate token and hydrate user on mount / token change
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) return;

      setLoading(true);
      try {
        const u = await api('/auth/me', { token });
        if (!cancelled) {
          setUser(u);
          localStorage.setItem('user', JSON.stringify(u));
        }
      } catch {
        if (!cancelled) {
          // invalid/expired token
          setToken('');
          setUser(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [token]);

  const login = async (email, password) => {
    const resp = await api('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setToken(resp.token);
    localStorage.setItem('token', resp.token);
    setUser(resp.user);
    localStorage.setItem('user', JSON.stringify(resp.user));
    return resp.user;
  };

  const register = async (payload) => {
    const resp = await api('/auth/register', {
      method: 'POST',
      body: payload, // { name, email, password, role, ... }
    });
    setToken(resp.token);
    localStorage.setItem('token', resp.token);
    setUser(resp.user);
    localStorage.setItem('user', JSON.stringify(resp.user));
    return resp.user;
  };

  const logout = async () => {
    if (token) {
      try { await api('/auth/logout', { method: 'POST', token }); } catch {}
    }
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout }),
    [token, user, loading]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}