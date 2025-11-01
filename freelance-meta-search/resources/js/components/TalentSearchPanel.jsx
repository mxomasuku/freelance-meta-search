// resources/js/components/TalentSearchPanel.jsx (your current file)
import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function TalentSearchPanel() {
  const nav = useNavigate()
  const { token } = useAuth()
  const [params, setParams] = useState({ query: '', location: '', min_experience: '' })
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const qs = useMemo(() => {
    const u = new URLSearchParams()
    if (params.query) u.set('query', params.query)
    if (params.location) u.set('location', params.location)
    if (params.min_experience) u.set('min_experience', params.min_experience)
    return u.toString()
  }, [params])

  const fetchTalent = async () => {
    setLoading(true); setErr('')
    try {
      const data = await api(`/talent/search?${qs}`, { token })
      setRows(Array.isArray(data) ? data : (data?.data || []))
    } catch (e) {
      setErr(e.message || 'Talent search not available yet.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {}, [])

  return (
    <section className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Search talent</h3>
        {loading && <span className="text-xs text-slate-400">Searching…</span>}
      </div>

      <form onSubmit={(e)=>{e.preventDefault(); fetchTalent()}} className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <input className="px-3 py-2 rounded bg-[#121214] border border-white/10 placeholder:text-slate-400"
               placeholder="Skills / keywords (e.g. react, node, aws)"
               value={params.query} onChange={e=>setParams(p=>({...p, query: e.target.value}))} />
        <input className="px-3 py-2 rounded bg-[#121214] border border-white/10 placeholder:text-slate-400"
               placeholder="Location (optional)"
               value={params.location} onChange={e=>setParams(p=>({...p, location: e.target.value}))} />
        <input className="px-3 py-2 rounded bg-[#121214] border border-white/10"
               placeholder="Min years exp (optional)" inputMode="numeric"
               value={params.min_experience} onChange={e=>setParams(p=>({...p, min_experience: e.target.value}))} />
        <div />
        <button className="px-4 py-2 rounded-xl font-semibold bg-orange-500 text-slate-900 hover:bg-orange-400 transition">
          Search
        </button>
      </form>

      {err && <div className="text-sm text-rose-200 bg-rose-900/20 border border-rose-500/30 px-3 py-2 rounded">{err}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map((u) => {
          const prefs = u.preferences_json || {}
          const prof  = u.profile_json || {}
          const skills = (prefs.skills || []).slice(0, 8)
          return (
            <button
              key={u.id}
              onClick={() => nav(`/client/talent/${u.id}`)}
              className="text-left rounded-xl p-4 bg-[#121214] border border-white/10 hover:border-orange-400/50 hover:bg-[#171719] transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold">{u.email}</div>
                  <div className="text-sm text-slate-400">{prof.company ? `Ex: ${prof.company}` : '—'}</div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
                  {u.role}
                </span>
              </div>
              {skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <span key={i} className="text-xs px-2 py-1 rounded bg-[#1E1E20] border border-white/10">{s}</span>
                  ))}
                </div>
              )}
              <div className="mt-3 text-xs text-slate-500">
                Joined {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
              </div>
            </button>
          )
        })}
        {!loading && rows.length === 0 && !err && (
          <div className="text-sm text-slate-400">No results. Try another query.</div>
        )}
      </div>
    </section>
  )
}