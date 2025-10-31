import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPass] = useState('');
  const [role, setRole] = useState('talent'); // default
  const [company, setCompany] = useState('');
  const [skills, setSkills] = useState('');   // comma separated for demo
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      email, password, role,
      profile: role === 'client' ? { company } : undefined,
      preferences: role === 'talent' ? { skills: skills.split(',').map(s=>s.trim()).filter(Boolean) } : undefined,
    };
    try { const u = await register(payload); nav(u.role === 'client' ? '/client' : '/talent'); }
    catch (e) { setErr(e.message); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form onSubmit={submit} className="bg-white w-full max-w-md p-6 rounded-2xl shadow space-y-3">
        <h1 className="text-xl font-semibold">Create account</h1>
        {err && <div className="text-sm text-red-600">{err}</div>}

        <label className="block text-sm">Role</label>
        <select className="w-full border p-2 rounded" value={role} onChange={e=>setRole(e.target.value)}>
          <option value="talent">Talent</option>
          <option value="client">Client</option>
        </select>

        <input className="w-full border p-2 rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full border p-2 rounded" placeholder="Password" type="password" value={password} onChange={e=>setPass(e.target.value)} />

        {role === 'client' && (
          <input className="w-full border p-2 rounded" placeholder="Company (optional)" value={company} onChange={e=>setCompany(e.target.value)} />
        )}
        {role === 'talent' && (
          <input className="w-full border p-2 rounded" placeholder="Skills: react,php,aws" value={skills} onChange={e=>setSkills(e.target.value)} />
        )}

        <button className="w-full py-2 rounded bg-black text-white">Register</button>
        <div className="text-sm">
          Already have an account? <a className="underline" href="/login">Login</a>
        </div>
      </form>
    </div>
  );
}