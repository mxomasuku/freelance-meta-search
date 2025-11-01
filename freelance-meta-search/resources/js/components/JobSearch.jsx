// resources/js/components/JobSearch.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'

function SearchBar({ params, onChange, onSubmit, loading }) {
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      className="grid grid-cols-1 md:grid-cols-6 gap-3"
    >
      <input
        className="md:col-span-2 px-3 py-2 rounded-xl bg-[#1E1E20] border border-white/10
                   placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
        placeholder="Search (e.g. react, laravel, designer)"
        value={params.query}
        onChange={e => onChange({ ...params, query: e.target.value })}
      />
      <input
        className="px-3 py-2 rounded-xl bg-[#1E1E20] border border-white/10
                   placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
        placeholder="Location (optional)"
        value={params.location}
        onChange={e => onChange({ ...params, location: e.target.value })}
      />
      <select
        className="px-3 py-2 rounded-xl bg-[#1E1E20] border border-white/10
                   focus:outline-none focus:ring-2 focus:ring-orange-500"
        value={params.age}
        onChange={e => onChange({ ...params, age: e.target.value })}
      >
        <option value="7">≤ 7 days</option>
        <option value="14">≤ 14 days</option>
        <option value="30">≤ 30 days</option>
        <option value="365">≤ 365 days</option>
      </select>

      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1E1E20] border border-white/10">
        <input
          type="checkbox"
          className="accent-orange-500"
          checked={params.refresh}
          onChange={e => onChange({ ...params, refresh: e.target.checked })}
        />
        <span className="text-sm text-slate-300">Force live fetch</span>
      </label>

      <button
        className="px-4 py-2 rounded-xl font-semibold bg-orange-500 text-slate-900
                   hover:bg-orange-400 transition disabled:opacity-60"
        disabled={loading}
      >
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  )
}

function JobCard({ it }) {
  const tags = [...(it.skills_json || []), ...(it.tags_json || [])].slice(0, 6)
  const posted = it.posted_at ? new Date(it.posted_at).toLocaleDateString() : ''
  return (
    <div className="rounded-2xl p-4 bg-[#1E1E20] border border-white/10 shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{it.title}</h3>
        <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
          {it.source?.name || 'Remotive'}
        </span>
      </div>
      <div className="mt-1 text-sm text-slate-300 flex flex-wrap gap-2">
        <span>{it.company || 'Unknown company'}</span>
        {it.location && <span>• {it.location}</span>}
        {posted && <span>• {posted}</span>}
      </div>
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((t, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded-full bg-slate-900 border border-white/10">
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="mt-4 flex items-center justify-between">
        <a
          className="text-orange-300 hover:text-orange-200 underline underline-offset-4"
          href={it.url}
          target="_blank"
          rel="noreferrer"
        >
          Open original ↗
        </a>
        <span className="text-xs text-slate-400">Meta-search source attribution</span>
      </div>
    </div>
  )
}

export default function JobSearch({ className = '' }) {
  const [params, setParams] = useState({ query: 'react', location: '', age: '30', rateType: '', refresh: false })
  const [data, setData] = useState({ data: [], links: [], meta: null })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const qs = useMemo(() => {
    const u = new URLSearchParams()
    if (params.query) u.set('query', params.query)
    if (params.location) u.set('location', params.location)
    if (params.age) u.set('max_age_days', params.age)
    if (params.rateType) u.set('rate_type', params.rateType)
    if (params.refresh) u.set('refresh', '1')
    return u.toString()
  }, [params])

  const fetchPage = async (url = `/listings?${qs}`) => {
    setLoading(true); setError('')
    try {
      // de-dupe /api handled in api() helper
      setData(await api(url))
    } catch (e) {
      setError(e.message || 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPage() }, []) // initial load

  const next = data?.links?.find(l => String(l.label).includes('Next'))?.url
  const prev = data?.links?.find(l => String(l.label).includes('Previous'))?.url

  return (
    <section className={`space-y-4 ${className}`}>
      <SearchBar params={params} onChange={setParams} onSubmit={() => fetchPage()} loading={loading} />

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-100 px-4 py-3">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {(data?.data || []).map(it => <JobCard key={it.id} it={it} />)}
      </div>

      <nav className="flex items-center justify-center gap-3">
        <button
          className="px-3 py-2 rounded-lg bg-[#1E1E20] border border-white/10 disabled:opacity-40"
          disabled={!prev || loading}
          onClick={() => fetchPage(prev)}
        >
          Prev
        </button>
        <button
          className="px-3 py-2 rounded-lg bg-[#1E1E20] border border-white/10 disabled:opacity-40"
          disabled={!next || loading}
          onClick={() => fetchPage(next)}
        >
          Next
        </button>
      </nav>
    </section>
  )
}