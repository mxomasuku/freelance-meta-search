// resources/js/components/PreferencesPanelModal.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../state/AuthContext';

export default function PreferencesPanelModal({ initial = null, className = '' }) {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  // simple demo prefs
  const [roles, setRoles] = useState('react, node');
  const [locations, setLocations] = useState('remote');
  const [skills, setSkills] = useState('react,node,aws');
  const [rateType, setRateType] = useState('unknown');
  const [minRate, setMinRate] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(true);

  useEffect(() => {
    if (!open) return;
    // Optionally fetch current prefs here (GET /api/preferences)
    // and prefill state. Example:
    // (async () => {
    //   try {
    //     const p = await api('/preferences', { token });
    //     setRoles((p?.roles || []).join(', '));
    //     setLocations((p?.locations || []).join(', '));
    //     setSkills((p?.skills || []).join(','));
    //     setRateType(p?.rate_type || 'unknown');
    //     setMinRate(p?.min_rate ? String(p.min_rate) : '');
    //     setRemoteOnly(!!p?.remote_only);
    //   } catch {}
    // })();
  }, [open, token]);

  const close = () => {
    setOpen(false);
    setErr('');
    setOk('');
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    setOk('');
    try {
      const body = {
        roles: roles.split(',').map(s => s.trim()).filter(Boolean),
        locations: locations.split(',').map(s => s.trim()).filter(Boolean),
        skills: skills.split(',').map(s => s.trim()).filter(Boolean),
        rate_type: rateType || 'unknown',
        min_rate: minRate ? Number(minRate) : null,
        remote_only: !!remoteOnly,
      };
      // Wire your TalentController@updatePreferences to accept this shape
      await api('/preferences', { method: 'POST', token, body });
      setOk('Preferences saved.');
      // tiny delay then close
      setTimeout(() => close(), 500);
    } catch (e) {
      setErr(e.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={className}>
      <button
        onClick={() => setOpen(true)}
        className="w-full px-3 py-2 rounded-lg bg-orange-500 text-slate-900 font-semibold hover:bg-orange-400"
      >
        Edit preferences
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={close}
          />

          {/* Modal */}
          <form
            onSubmit={onSave}
            className="relative z-[101] w-full max-w-xl rounded-2xl bg-[#1E1E20] border border-white/10 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold">Preferences</h3>
              <button
                type="button"
                onClick={close}
                className="text-slate-300 hover:text-white px-2 py-1 rounded border border-white/10"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {err && (
              <div className="mt-3 text-sm text-rose-200 bg-rose-900/20 border border-rose-500/30 px-3 py-2 rounded">
                {err}
              </div>
            )}
            {ok && (
              <div className="mt-3 text-sm text-emerald-200 bg-emerald-900/20 border border-emerald-500/30 px-3 py-2 rounded">
                {ok}
              </div>
            )}

            <div className="mt-4 grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Preferred roles</label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#121214] border border-white/10"
                  placeholder="react, node"
                  value={roles}
                  onChange={e => setRoles(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Locations</label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#121214] border border-white/10"
                  placeholder="remote, CET±3, Harare"
                  value={locations}
                  onChange={e => setLocations(e.target.value)}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Skills (comma separated)</label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#121214] border border-white/10"
                  placeholder="react,node,aws"
                  value={skills}
                  onChange={e => setSkills(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Rate type</label>
                <select
                  className="w-full px-3 py-2 rounded bg-[#121214] border border-white/10"
                  value={rateType}
                  onChange={e => setRateType(e.target.value)}
                >
                  <option value="unknown">Unknown</option>
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Min rate</label>
                <input
                  inputMode="decimal"
                  className="w-full px-3 py-2 rounded bg-[#121214] border border-white/10"
                  placeholder="e.g. 30"
                  value={minRate}
                  onChange={e => setMinRate(e.target.value)}
                />
              </div>

              <label className="md:col-span-2 inline-flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  className="accent-orange-500"
                  checked={remoteOnly}
                  onChange={e => setRemoteOnly(e.target.checked)}
                />
                <span className="text-sm text-slate-300">Remote only</span>
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={close}
                className="px-3 py-2 rounded bg-[#121214] border border-white/10 text-slate-200"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="px-4 py-2 rounded-xl font-semibold bg-orange-500 text-slate-900 hover:bg-orange-400 disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save preferences'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}