import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

type Job = {
  id: string;
  title: string;
  company?: string;
  location?: string;
  status?: "open" | "active" | "completed" | string;
  skills_json?: string[];
  created_at?: string | Date;
  started_at?: string | Date | null;
  completed_at?: string | Date | null;
};

type SectionProps = {
  title: string;
  items: Job[];
  emptyText: string;
};

function Section({ title, items, emptyText }: SectionProps): React.JSX.Element {
  return (
    <section className="rounded-2xl p-5 bg-[#1E1E20] border border-white/10">
      <h3 className="text-lg font-semibold mb-3">{title}</h3>
      {items.length === 0 ? (
        <div className="text-sm text-slate-400">{emptyText}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((j) => (
            <div
              key={j.id}
              className="rounded-xl p-4 bg-[#121214] border border-white/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{j.title}</div>
                  <div className="text-sm text-slate-400">
                    {j.company || "—"}
                    {j.location ? ` • ${j.location}` : ""}
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
                  {j.status || "open"}
                </span>
              </div>

              {Array.isArray(j.skills_json) && j.skills_json.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {j.skills_json.slice(0, 6).map((s, i) => (
                    <span
                      key={`${j.id}-skill-${i}`}
                      className="text-xs px-2 py-1 rounded bg-[#1E1E20] border border-white/10"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 text-xs text-slate-500">
                Posted{" "}
                {j.created_at
                  ? new Date(j.created_at).toLocaleDateString()
                  : "—"}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Calls GET /jobs/my (expects array<Job>).
 * Groups jobs by inferred status if explicit `status` not present.
 */
export default function JobsBoard(): React.JSX.Element {
  const { token } = useAuth();
  const [rows, setRows] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const { data } = await api.get<Job[] | { data: Job[] }>("/jobs/my", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const list: Job[] = Array.isArray(data) ? data : data?.data ?? [];
        setRows(list);
      } catch (e: any) {
        setErr(e?.message ?? "Failed to load jobs.");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  // Grouping
  const completed = rows.filter((j) => j.status === "completed" || j.completed_at);
  const active = rows.filter(
    (j) => j.status === "active" || (j.started_at && !j.completed_at)
  );
  const posted = rows.filter(
    (j) =>
      !(j.status === "completed" || j.completed_at) &&
      !(j.status === "active" || (j.started_at && !j.completed_at))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Your jobs</h2>
        {loading && <span className="text-xs text-slate-400">Loading…</span>}
      </div>

      {err && (
        <div className="text-sm text-rose-200 bg-rose-900/20 border border-rose-500/30 px-3 py-2 rounded">
          {err}
        </div>
      )}

      <Section title="Active" items={active} emptyText="No active jobs." />
      <Section title="Posted" items={posted} emptyText="No open jobs yet. Create one." />
      <Section title="Completed" items={completed} emptyText="No completed jobs." />
    </div>
  );
}