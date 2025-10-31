import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext';

export default function TalentDashboard() {
  const { user, logout } = useAuth();
  const [viewAs, setViewAs] = useState('talent'); // UI-only switch

  return (
    <div className="p-4 space-y-3">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Talent Dashboard</h1>
          <div className="text-sm text-gray-500">Signed in as: {user?.email} ({user?.role})</div>
        </div>
        <div className="flex items-center gap-2">
          <select className="border p-2 rounded" value={viewAs} onChange={e=>setViewAs(e.target.value)}>
            <option value="talent">View as Talent</option>
            <option value="client">View as Client</option>
          </select>
          <button onClick={logout} className="px-3 py-2 bg-gray-900 text-white rounded">Logout</button>
        </div>
      </header>

      {viewAs === 'talent' ? (
        <div className="p-4 border rounded">Your saved searches/preferences here.</div>
      ) : (
        <div className="p-4 border rounded">🔒 Client view (read-only preview). Disable talent-only actions.</div>
      )}
    </div>
  );
}