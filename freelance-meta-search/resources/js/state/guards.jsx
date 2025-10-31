// resources/js/state/guards.jsx
import React from 'react';
import { useAuth } from './AuthContext';

export function RequireAuth({ children, fallback = null }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return fallback;
  return children;
}

export function RequireRole({ role, children, fallback = null }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== role) return fallback;
  return children;
}