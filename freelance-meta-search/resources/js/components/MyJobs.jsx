import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'

export default function MyJobs() {
  const { token } = useAuth()
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    const run = async () => {
      setLoading(true); setError('')
      try {
        const data = await api('/jobs/my', { token })
        if (mounted) setRows(data || [])
      } catch (e) {
        setError(e.message || 'Failed to load jobs')
      } finally {
        setLoading(false)
      }
    }
    run()
    return () => { mounted = false }
  }, [token])

  return (
    <div className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">My jobs</h3>
        {loading && <span className="text-xs text-slate-400">Loading…</span>}
      </div>
      {error && <div className="mt-3 text-sm text-rose-200 bg-rose-900/20 border border-rose-500/30 px-3 py-2 rounded">{error}</div>}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map((it) => (
          <div key={it.id} className="rounded-xl p-4 bg-[#121214] border border-white/10">
            <div className="flex items-start justify-between">
              <h4 className="font-semibold">{it.title}</h4>
              <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
                {it.rate_type || 'unknown'}
              </span>
            </div>
            <div className="mt-1 text-sm text-slate-300 flex flex-wrap gap-2">
              {it.company && <span>{it.company}</span>}
              {it.location && <span>• {it.location}</span>}
              {it.posted_at && <span>• {new Date(it.posted_at).toLocaleDateString()}</span>}
            </div>
            {(it.skills_json?.length) ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {it.skills_json.slice(0, 6).map((t, i) => (
                  <span key={i} className="text-xs px-2 py-1 rounded bg-[#1E1E20] border border-white/10">{t}</span>
                ))}
              </div>
            ) : null}
          </div>
        ))}
        {!loading && rows.length === 0 && (
          <div className="text-sm text-slate-400">No jobs yet. Post one above.</div>
        )}
      </div>
    </div>
  )
}