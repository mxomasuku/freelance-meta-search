import React, { useState } from "react";
import { useAuth } from "../state/AuthContext";
import CreateJobModal from "../components/CreateJobModel";
import TalentSearchPanel from "../components/TalentSearchPanel";
import JobsBoard from "../components/JobsBoard";

export default function ClientDashboard(): React.JSX.Element {
  const { user, logout } = useAuth();
  const [showCreate, setShowCreate] = useState<boolean>(false);
  const [showTalent, setShowTalent] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0); 

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-slate-100">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Client <span className="text-orange-400">Dashboard</span>
            </h1>
            <div className="text-sm text-slate-400 mt-1">
              Signed in as: {user?.email} ({user?.roles?.[0] || "client"})
            </div>
          </div>

          <button
            onClick={logout}
            className="px-3 py-2 rounded bg-orange-500 text-slate-900 font-semibold hover:bg-orange-400"
          >
            Logout
          </button>
        </header>

        {/* Banner + primary actions */}
        <section className="mt-6 rounded-2xl p-5 bg-[#1E1E20] border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                Post roles & find talent fast
              </h2>
              <p className="text-slate-400">
                Keep it simple: create a job or search the talent pool when you
                need it.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowTalent((s) => !s)}
                className="px-3 py-2 rounded-lg bg-[#111214] border border-white/10 hover:bg-[#17181b] transition"
              >
                {showTalent ? "Hide Talent Search" : "Search Talent"}
              </button>
              <button
                onClick={() => setShowCreate(true)}
                className="px-3 py-2 rounded-lg bg-orange-500 text-slate-900 font-semibold hover:bg-orange-400"
              >
                Create Job
              </button>
            </div>
          </div>
        </section>

        {/* Collapsible: Talent Search */}
        {showTalent && (
          <div className="mt-6">
            <TalentSearchPanel />
          </div>
        )}

        {/* Jobs board: Active / Posted / Completed */}
        <div className="mt-6">
          <JobsBoard key={refreshKey} />
        </div>

        {/* Modal: Create Job */}
        {showCreate && (
          <CreateJobModal
            onClose={() => setShowCreate(false)}
            onCreated={() => {
              setShowCreate(false);
              setRefreshKey((k) => k + 1);
            }}
          />
        )}
      </div>
    </div>
  );
}