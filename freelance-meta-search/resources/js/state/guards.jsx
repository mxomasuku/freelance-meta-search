// resources/js/state/guards.jsx
import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth({ children }) {
  const { user, token } = useAuth()
  const loc = useLocation()
  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: loc }} />
  }
  return children
}

export function RequireRole({ role, children }) {
  const { user } = useAuth()
  if (!user) return null
  if (user.role !== role) {
    return <Navigate to={user.role === 'client' ? '/client' : '/talent'} replace />
  }
  return children
}