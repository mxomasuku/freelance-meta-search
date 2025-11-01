// resources/js/App.jsx
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import ClientDashboard from './pages/ClientDashboard'
import TalentDashboard from './pages/TalentDashboard'
import TalentProfilePage from './pages/TalentProfilePage'
import { RequireAuth, RequireRole } from './state/guards'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/client" element={
        <RequireAuth>
          <RequireRole role="client">
            <ClientDashboard />
          </RequireRole>
        </RequireAuth>
      }/>

      <Route path="/client/talent/:id" element={
        <RequireAuth>
          <RequireRole role="client">
            <TalentProfilePage                                                                   />
          </RequireRole>
        </RequireAuth>
      }/>

      <Route path="/talent" element={
        <RequireAuth>
          <RequireRole role="talent">
            <TalentDashboard />
          </RequireRole>
        </RequireAuth>
      }/>
    </Routes>
  )
}