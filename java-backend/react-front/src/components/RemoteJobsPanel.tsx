import React, { useMemo, useState } from "react";
import api from "../lib/api";

type RemoteJob = {
  title: string;
  company?: string | null;
  url: string;
  location?: string | null;
  rateType?: string | null;
  rateMin?: number | null;
  rateMax?: number | null;
  skills?: string[] | null;
  tags?: string[] | null;
  postedAt?: string | null;
  source?: string | null;
};

export default function RemoteJobsPanel(): React.JSX.Element {
  const [query, setQuery] = useState<string>("");
  const [limit, setLimit] = useState<number>(20);
  const [rows, setRows] = useState<RemoteJob[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<string>("");

  const canSearch = useMemo(() => query.trim().length > 1, [query]);

  const search = async () => {
    if (!canSearch) return;
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.get("/jobs/search", {
        params: { query: query.trim(), limit },
      });

      const list: RemoteJob[] = Array.isArray(data) ? data : data?.data ?? [];
      setRows(list);
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? e?.message ?? "Search failed.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl p-5 bg-white border border-blue-100 shadow-md space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-blue-700">Remote Jobs (Remotive)</h3>
        {loading && <span className="text-xs text-blue-500">Searching…</span>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
        className="grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <input
          className="px-3 py-2 rounded border border-blue-200 bg-blue-50 placeholder:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Keywords (e.g. react, node, aws)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <input
          className="px-3 py-2 rounded border border-blue-200 bg-blue-50 placeholder:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Limit (1–200)"
          inputMode="numeric"
          value={limit}
          onChange={(e) =>
            setLimit(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
          }
        />
        <div className="md:col-span-3" />
        <button
          disabled={!canSearch || loading}
          className="px-4 py-2 rounded-xl font-semibold bg-gradient-to-r from-blue-500 via-sky-500 to-indigo-500 text-white shadow hover:opacity-90 transition disabled:opacity-60"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {err && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded">
          {err}
        </div>
      )}

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map((j, i) => (
          <a
            key={`${j.url}-${i}`}
            href={j.url}
            target="_blank"
            rel="noreferrer"
            className="block rounded-xl p-4 bg-white border border-blue-100 hover:border-blue-400 hover:shadow-lg transition"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-gray-800">{j.title}</div>
                <div className="text-sm text-gray-500">
                  {j.company || "—"}
                  {j.location ? ` • ${j.location}` : ""}
                </div>
              </div>
              {j.tags?.length ? (
                <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                  {j.tags[0]}
                </span>
              ) : null}
            </div>

            {j.skills?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {j.skills.slice(0, 6).map((s, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-1 rounded bg-blue-50 border border-blue-100 text-blue-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-3 text-xs text-gray-500">
              {j.postedAt
                ? `Posted ${new Date(j.postedAt).toLocaleDateString()}`
                : "—"}{" "}
              • {j.source ?? "remotive"}
            </div>
          </a>
        ))}

        {!loading && rows.length === 0 && !err && (
          <div className="text-sm text-gray-500">
            No results. Try another query.
          </div>
        )}
      </div>
    </section>
  );
}