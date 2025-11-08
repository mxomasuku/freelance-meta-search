import React, { useState, useEffect } from "react";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

interface CreateJobModalProps {
  onClose?: () => void;
  onCreated?: () => void;
}

interface JobPayload {
  title: string;
  company: string;
  location: string;
  rate_type: string;
  rate_min: string;
  rate_max: string;
  skills: string;
  description: string;
  remote_ok: boolean;
}

export default function CreateJobModal({
  onClose,
  onCreated,
}: CreateJobModalProps): React.JSX.Element {
  const { token } = useAuth();

  const [payload, setPayload] = useState<JobPayload>({
    title: "",
    company: "",
    location: "",
    rate_type: "unknown",
    rate_min: "",
    rate_max: "",
    skills: "",
    description: "",
    remote_ok: true,
  });

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // ESC to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // helper setter
  const set = <K extends keyof JobPayload>(key: K, value: JobPayload[K]) =>
    setPayload((p) => ({ ...p, [key]: value }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const body = {
        title: payload.title.trim(),
        company: payload.company.trim() || undefined,
        location: payload.location.trim() || undefined,
        rate_type: payload.rate_type || "unknown",
        rate_min: payload.rate_min ? Number(payload.rate_min) : undefined,
        rate_max: payload.rate_max ? Number(payload.rate_max) : undefined,
        skills_json: payload.skills
          ? payload.skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        description: payload.description || "",
        remote_ok: !!payload.remote_ok,
      };

      await api.post("/jobs", body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      onCreated?.();
    } catch (e: any) {
      setErr(e?.message || "Failed to post job.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden
      />
      {/* Dialog */}
      <div className="relative z-[61] w-full max-w-2xl rounded-2xl bg-[#1E1E20] border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Create a new job</h3>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white px-2 py-1 rounded border border-white/10"
          >
            Close
          </button>
        </div>

        {err && (
          <div className="text-sm text-rose-200 bg-rose-900/20 border border-rose-500/30 px-3 py-2 rounded mb-3">
            {err}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3">
            <input
              className="px-3 py-2 rounded bg-[#121214] border border-white/10"
              placeholder="Job title *"
              value={payload.title}
              onChange={(e) => set("title", e.target.value)}
              required
            />
            <input
              className="px-3 py-2 rounded bg-[#121214] border border-white/10"
              placeholder="Company"
              value={payload.company}
              onChange={(e) => set("company", e.target.value)}
            />
            <input
              className="px-3 py-2 rounded bg-[#121214] border border-white/10"
              placeholder="Location (e.g. Remote, CET ±3, Harare)"
              value={payload.location}
              onChange={(e) => set("location", e.target.value)}
            />
            <select
              className="px-3 py-2 rounded bg-[#121214] border border-white/10"
              value={payload.rate_type}
              onChange={(e) => set("rate_type", e.target.value)}
            >
              <option value="unknown">Rate type (unknown)</option>
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="fixed">Fixed</option>
            </select>
            <input
              className="px-3 py-2 rounded bg-[#121214] border border-white/10"
              placeholder="Rate min"
              inputMode="decimal"
              value={payload.rate_min}
              onChange={(e) => set("rate_min", e.target.value)}
            />
            <input
              className="px-3 py-2 rounded bg-[#121214] border border-white/10"
              placeholder="Rate max"
              inputMode="decimal"
              value={payload.rate_max}
              onChange={(e) => set("rate_max", e.target.value)}
            />
          </div>

          <input
            className="px-3 py-2 rounded bg-[#121214] border border-white/10 w-full"
            placeholder="Skills (comma separated) e.g. react, node, aws"
            value={payload.skills}
            onChange={(e) => set("skills", e.target.value)}
          />

          <textarea
            className="px-3 py-2 rounded bg-[#121214] border border-white/10 min-h-[120px] w-full"
            placeholder="Short description"
            value={payload.description}
            onChange={(e) => set("description", e.target.value)}
          />

          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              className="accent-orange-500"
              checked={payload.remote_ok}
              onChange={(e) => set("remote_ok", e.target.checked)}
            />
            <span className="text-sm text-slate-300">Remote-friendly</span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-lg bg-[#111214] border border-white/10 hover:bg-[#17181b] transition"
            >
              Cancel
            </button>
            <button
              disabled={loading}
              className="px-4 py-2 rounded-xl font-semibold bg-orange-500 text-slate-900 hover:bg-orange-400 transition disabled:opacity-60"
            >
              {loading ? "Posting…" : "Post Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}