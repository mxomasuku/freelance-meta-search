import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext';

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const [viewAs, setViewAs] = useState('client'); // switch role GUARD (UI only)

  return (
    <div className="p-4 space-y-3">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Client Dashboard</h1>
          <div className="text-sm text-gray-500">Signed in as: {user?.email} ({user?.role})</div>
        </div>
        <div className="flex items-center gap-2">
          <select className="border p-2 rounded" value={viewAs} onChange={e=>setViewAs(e.target.value)}>
            <option value="client">View as Client</option>
            <option value="talent">View as Talent</option>
          </select>
          <button onClick={logout} className="px-3 py-2 bg-gray-900 text-white rounded">Logout</button>
        </div>
      </header>

      {viewAs === 'client' ? (
        <div className="p-4 border rounded">Your job posts go here (create/list/manage).</div>
      ) : (
        <div className="p-4 border rounded">🔒 Talent view (read-only preview). Hide client-only actions.</div>
      )}
    </div>
  );
}