// resources/js/pages/TalentDashboard.jsx
import React, { useState } from 'react'
import { useAuth } from '../state/AuthContext'
import JobSearch from '../components/JobSearch'

function PreferencesPanel() {
  return (
    <aside className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10 lg:sticky lg:top-8 h-fit">
      <h3 className="text-lg font-semibold mb-3">Your preferences</h3>
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Preferred roles</span>
          <span className="px-2 py-1 text-xs rounded bg-slate-900 border border-white/10">react, node</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Locations</span>
          <span className="px-2 py-1 text-xs rounded bg-slate-900 border border-white/10">remote</span>
        </div>
        <button className="w-full mt-2 px-3 py-2 rounded-lg bg-orange-500 text-slate-900 font-semibold hover:bg-orange-400">
          Edit preferences
        </button>
        <p className="text-xs text-slate-500">Wire this to <code>/api/preferences</code> later.</p>
      </div>
    </aside>
  )
}

export default function TalentDashboard() {
  const { user, logout } = useAuth()
  const [viewAs, setViewAs] = useState('talent')

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-slate-100">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Talent <span className="text-orange-400">Dashboard</span>
            </h1>
            <div className="text-sm text-slate-400 mt-1">
              Signed in as: {user?.email} ({user?.role})
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              className="border border-white/10 bg-[#1E1E20] text-slate-200 p-2 rounded"
              value={viewAs}
              onChange={(e) => setViewAs(e.target.value)}
            >
              <option value="talent">View as Talent</option>
              <option value="client">View as Client</option>
            </select>
            <button
              onClick={logout}
              className="px-3 py-2 rounded bg-orange-500 text-slate-900 font-semibold hover:bg-orange-400"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="mt-8">
          {viewAs === 'talent' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEFT: search (2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">Find your next remote gig</h2>
                      <p className="text-slate-400">Search across multiple sources. Use “Force live fetch” for fresh pulls.</p>
                    </div>
                    <div className="text-xs px-3 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
                      Meta-search enabled
                    </div>
                  </div>
                </div>

                <JobSearch />
              </div>

              {/* RIGHT: preferences (1 col) */}
              <PreferencesPanel />
            </div>
          ) : (
            <div className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10">
              <h3 className="text-lg font-semibold mb-2">🔒 Client view (read-only preview)</h3>
              <p className="text-sm text-slate-400">Display what clients would see, but disable talent-only actions.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}