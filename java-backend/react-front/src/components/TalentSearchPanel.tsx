import React, { useMemo, useState } from "react";
import api from "../lib/api";

type JobHit = {
  title: string;
  company?: string | null;
  url: string;
  location?: string | null;
  rateType?: string | null;   // hourly | daily | monthly | yearly | fixed | unknown
  rateMin?: number | null;
  rateMax?: number | null;
  skills?: string[];          // tags/skills from source
  tags?: string[];
  postedAt?: string | null;   // ISO date
  source?: string;            // e.g. "remotive"
  sourceName?: string;        // e.g. "Remotive Jobs"
  baseUrl?: string | null;
};

export default function TalentSearchPanel(): React.JSX.Element {
  const [query, setQuery] = useState<string>("react developer");
  const [limit, setLimit] = useState<number>(20);
  const [rows, setRows] = useState<JobHit[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<string>("");

  const qs = useMemo(() => {
    const u = new URLSearchParams();
    if (query.trim()) u.set("query", query.trim());
    if (limit) u.set("limit", String(limit));
    return u.toString();
  }, [query, limit]);

  const search = async () => {
    setErr("");
    setLoading(true);
    try {
      const { data } = await api.get<JobHit[]>(`/jobs/search?${qs}`);
      // backend returns an array; normalize defensively
      setRows(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setErr(e?.response?.data?.error || e?.message || "Search failed.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    void search();
  };

  const prettyRate = (j: JobHit) => {
    const t = j.rateType && j.rateType !== "unknown" ? j.rateType : null;
    const min = j.rateMin ?? undefined;
    const max = j.rateMax ?? undefined;
    if (!t && min == null && max == null) return "—";
    const head = t ? t.toUpperCase() : "RATE";
    if (min != null && max != null) return `${head}: ${min} – ${max}`;
    if (min != null) return `${head}: from ${min}`;
    if (max != null) return `${head}: up to ${max}`;
    return head;
  };

  return (
    <section className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Find remote jobs</h3>
        {loading && <span className="text-xs text-slate-400">Searching…</span>}
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-3">
        <input
          className="md:col-span-4 px-3 py-2 rounded bg-[#121214] border border-white/10 placeholder:text-slate-400"
          placeholder="Search keywords (e.g. react, node, devops)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="px-3 py-2 rounded bg-[#121214] border border-white/10"
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value) || 20)}
        >
          {[10, 20, 30, 50].map((n) => (
            <option key={n} value={n}>
              Limit: {n}
            </option>
          ))}
        </select>
        <button
          className="px-4 py-2 rounded-xl font-semibold bg-orange-500 text-slate-900 hover:bg-orange-400 transition"
          type="submit"
          disabled={loading}
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {err && (
        <div className="text-sm text-rose-200 bg-rose-900/20 border border-rose-500/30 px-3 py-2 rounded">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map((j, idx) => {
          const date = j.postedAt ? new Date(j.postedAt) : null;
          const when = date ? date.toLocaleDateString() : "—";
          const skills = (j.skills || []).slice(0, 8);

          return (
            <article
              key={`${j.url}-${idx}`}
              className="rounded-xl p-4 bg-[#121214] border border-white/10 hover:border-orange-400/50 hover:bg-[#171719] transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold leading-snug">{j.title || "Untitled"}</div>
                  <div className="text-sm text-slate-400">
                    {(j.company || "—")}
                    {j.location ? ` • ${j.location}` : ""}
                  </div>
                </div>
                <span className="text-[10px] px-2 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30 whitespace-nowrap">
                  {j.sourceName || j.source || "Remote"}
                </span>
              </div>

              <div className="mt-3 text-xs text-slate-300">{prettyRate(j)}</div>

              {skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 rounded bg-[#1E1E20] border border-white/10"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>Posted {when}</span>
                <a
                  href={j.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-orange-300 hover:text-orange-200 underline underline-offset-4"
                >
                  View & Apply →
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {!loading && rows.length === 0 && !err && (
        <div className="text-sm text-slate-400">No results. Try another query.</div>
      )}
    </section>
  );
}