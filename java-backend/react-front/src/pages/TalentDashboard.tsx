import React, { useState } from "react";
import { useAuth } from "../state/AuthContext";
import RemoteJobsPanel from "../components/RemoteJobsPanel";

export default function TalentDashboard(): React.JSX.Element {
  const { user, logout } = useAuth();
  const [showRemote, setShowRemote] = useState<boolean>(true); // default ON for talent

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-100 text-gray-900">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-blue-700">
              Talent <span className="text-sky-500">Dashboard</span>
            </h1>
            <div className="text-sm text-gray-600 mt-1">
              Signed in as: <span className="font-medium">{user?.email}</span> (Talent)
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowRemote((s) => !s)}
              className="px-3 py-2 rounded-lg bg-white border border-blue-200 text-blue-700 
                         hover:bg-blue-50 transition font-medium shadow-sm"
            >
              {showRemote ? "Hide Remote Jobs" : "Find Remote Jobs"}
            </button>

            <button
              onClick={logout}
              className="px-3 py-2 rounded-lg bg-gradient-to-r from-blue-500 via-sky-500 to-indigo-500 
                         text-white font-semibold shadow-md hover:opacity-90 transition"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Remote Jobs search for talent */}
        {showRemote && (
          <div className="mt-8">
            <RemoteJobsPanel />
          </div>
        )}

        {/* Future talent-specific widgets */}
        {/* <YourApplications /> */}
        {/* <SavedJobs /> */}
      </div>
    </div>
  );
}