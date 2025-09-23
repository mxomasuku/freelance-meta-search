import React, { useEffect, useMemo, useState } from 'react'

const api = (path) =>
  fetch(path, { headers: { Accept: 'application/json' } })
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })

function SearchBar({ params, onChange, onSubmit, loading }) {
  return (
    <form
      className="grid grid-cols-1 md:grid-cols-5 gap-3"
      onSubmit={(e)=>{e.preventDefault(); onSubmit()}}
    >
      <input className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-900/60 border border-white/10
                        placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
        placeholder="Search (e.g. react, laravel, designer)"
        value={params.query}
        onChange={e=>onChange({...params, query: e.target.value})}
      />
      <input className="px-3 py-2 rounded-xl bg-slate-900/60 border border-white/10
                        placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
        placeholder="Location (optional)"
        value={params.location}
        onChange={e=>onChange({...params, location: e.target.value})}
      />
      <select className="px-3 py-2 rounded-xl bg-slate-900/60 border border-white/10
                         focus:outline-none focus:ring-2 focus:ring-sky-500"
        value={params.age}
        onChange={e=>onChange({...params, age: e.target.value})}
      >
        <option value="7">≤ 7 days</option>
        <option value="14">≤ 14 days</option>
        <option value="30">≤ 30 days</option>
        <option value="365">≤ 365 days</option>
      </select>
      <button className="px-4 py-2 rounded-xl font-semibold bg-gradient-to-r from-sky-500 to-pink-400
                         text-slate-900 hover:opacity-95 transition"
        disabled={loading}
      >
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  )
}

function ListingCard({ it }) {
  const tags = [...(it.skills_json || []), ...(it.tags_json || [])].slice(0, 6)
  const posted = it.posted_at ? new Date(it.posted_at).toLocaleDateString() : ''
  return (
    <div className="rounded-2xl p-4 bg-slate-900/60 border border-white/10 shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{it.title}</h3>
        <span className="text-xs px-2 py-1 rounded-full bg-sky-500/20 text-sky-100 border border-sky-500/30">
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
            <span key={i} className="text-xs px-2 py-1 rounded-full bg-slate-800 border border-white/10">
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="mt-4 flex items-center justify-between">
        <a className="text-sky-200 hover:text-sky-400 underline underline-offset-4"
           href={it.url} target="_blank" rel="noreferrer">
          Open original ↗
        </a>
        <span className="text-xs text-slate-400">
          Includes listings from Remotive (attribution)
        </span>
      </div>
    </div>
  )
}

export default function App() {
  const [params, setParams] = useState({ query: 'react', location: '', age: '30', rateType: '' })
  const [data, setData] = useState({ data: [], links: [], meta: null })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const qs = useMemo(() => {
    const u = new URLSearchParams()
    if (params.query) u.set('query', params.query)
    if (params.location) u.set('location', params.location)
    if (params.age) u.set('max_age_days', params.age)
    if (params.rateType) u.set('rate_type', params.rateType)
    return u.toString()
  }, [params])

  const fetchPage = async (url = `/api/listings?${qs}`) => {
    setLoading(true); setError('')
    try { setData(await api(url)) } catch(e) { setError(e.message || 'Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchPage() }, []) // initial load

  const next = data?.links?.find(l => l.label?.includes('Next'))?.url
  const prev = data?.links?.find(l => l.label?.includes('Previous'))?.url

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Freelance <span className="text-sky-400">Meta-Search</span>
          </h1>
          <div className="text-xs bg-white/10 border border-white/10 rounded-full px-3 py-1">
            Laravel + React + Tailwind
          </div>
        </header>

        <div className="mt-6">
          <SearchBar params={params} onChange={setParams} onSubmit={() => fetchPage()} loading={loading} />
        </div>

        {error && <div className="mt-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-100 px-4 py-3">{error}</div>}

        <section className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(data?.data || []).map(it => <ListingCard key={it.id} it={it} />)}
        </section>

        <nav className="mt-6 flex items-center justify-center gap-3">
          <button className="px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 disabled:opacity-40"
                  disabled={!prev || loading} onClick={()=>fetchPage(prev)}>Prev</button>
          <button className="px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 disabled:opacity-40"
                  disabled={!next || loading} onClick={()=>fetchPage(next)}>Next</button>
        </nav>
      </div>
    </div>
  )
}