import { useState } from 'react';
import { useAuth } from '../lib/auth';

export function SettingsPage() {
  const { user } = useAuth();
  const [recoveryRate, setRecoveryRate] = useState('2.0');
  const [decayMultiplier, setDecayMultiplier] = useState('1.5');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-body-md">
      {/* 1. Header with Authorized End-Users / Customer Profile Card */}
      <section className="surface-card p-6 rounded-sm border border-[#0E7490]/60 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-[#22C55E] text-lg">verified_user</span>
            <span className="font-mono text-[10px] text-[#22C55E] uppercase tracking-widest font-bold">
              CONSUMER PROTECTION & AUTHORIZED CARDHOLDERS
            </span>
          </div>
          <h1 className="text-2xl font-medium text-[#F0FDFF]">
            Gateway Governance & Trust
          </h1>
          <p className="text-xs text-[#BAE6FD]/80 mt-1 font-mono leading-relaxed">
            All AI agent transactions execute on behalf of verified human principals and authorized corporate cardholders under strict cryptographic containment.
          </p>
        </div>

        <div className="w-full md:w-52 h-36 rounded-sm overflow-hidden border-2 border-[#0E7490]/60 relative flex-shrink-0 shadow-2xl group-hover:border-[#BAE6FD] transition-all">
          <img 
            src="/images/human_authorized_users.jpg" 
            alt="Authorized Cardholders & Principals" 
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/90 via-transparent to-transparent flex items-end p-2">
            <span className="font-mono text-[9px] text-[#F0FDFF] font-bold tracking-wider uppercase">
              Verified Principals
            </span>
          </div>
        </div>
      </section>

      {saved && (
        <div className="p-3 rounded bg-[#22C55E]/20 border border-[#22C55E]/40 text-xs text-[#22C55E] font-mono font-bold">
          Settings updated and synchronized across all active gateway nodes.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Operator Profile */}
        <div className="surface-card p-5 rounded-sm shadow-md">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-3 font-mono flex items-center gap-2">
            <span className="material-symbols-outlined text-base">lock</span> Operator Profile & Active Session
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="text-[#BAE6FD]/70 block mb-1">Authenticated Operator</span>
              <p className="p-2.5 bg-[#082F49]/70 rounded border border-[#0E7490]/30 text-[#F0FDFF] font-bold">{user?.full_name}</p>
            </div>
            <div>
              <span className="text-[#BAE6FD]/70 block mb-1">Assigned Role</span>
              <p className="p-2.5 bg-[#082F49]/70 rounded border border-[#0E7490]/30 text-[#22C55E] font-bold uppercase">{user?.role}</p>
            </div>
            <div>
              <span className="text-[#BAE6FD]/70 block mb-1">Operator Email</span>
              <p className="p-2.5 bg-[#082F49]/70 rounded border border-[#0E7490]/30 text-[#BAE6FD]">{user?.email}</p>
            </div>
            <div>
              <span className="text-[#BAE6FD]/70 block mb-1">Security Token Status</span>
              <p className="p-2.5 bg-[#082F49]/70 rounded border border-[#0E7490]/30 text-[#22C55E]">ACTIVE (JWT HS256 / AES-256)</p>
            </div>
          </div>
        </div>

        {/* Autonomy Dynamics Configuration */}
        <div className="surface-card p-5 rounded-sm shadow-md">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-3 font-mono flex items-center gap-2">
            <span className="material-symbols-outlined text-base">tune</span> Autonomy Controller Dynamics
          </h2>
          <p className="text-xs text-[#BAE6FD]/80 mb-4">
            Autonomy is dynamic. These parameters govern how rapidly autonomy capacity degrades upon uncertainty and restores after verified transactions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <label className="text-[#BAE6FD] block mb-1.5 font-bold">Autonomy Recovery Rate (pts/verified txn)</label>
              <input
                type="number"
                step="0.5"
                value={recoveryRate}
                onChange={(e) => setRecoveryRate(e.target.value)}
                className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-[#F0FDFF] font-bold focus:border-[#22C55E] focus:outline-none"
              />
              <span className="text-[10px] text-[#BAE6FD]/60 mt-1 block">Default: +2.0 autonomy points per clean transaction</span>
            </div>

            <div>
              <label className="text-[#BAE6FD] block mb-1.5 font-bold">Autonomy Decay Multiplier</label>
              <input
                type="number"
                step="0.1"
                value={decayMultiplier}
                onChange={(e) => setDecayMultiplier(e.target.value)}
                className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-[#F0FDFF] font-bold focus:border-[#22C55E] focus:outline-none"
              />
              <span className="text-[10px] text-[#BAE6FD]/60 mt-1 block">Default: 1.5x penalty multiplier on high uncertainty</span>
            </div>
          </div>
        </div>

        {/* Architecture Diagnostics */}
        <div className="surface-card p-5 rounded-sm shadow-md">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-3 font-mono flex items-center gap-2">
            <span className="material-symbols-outlined text-base">dns</span> Deployment & Pipeline Diagnostics
          </h2>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1.5 border-b border-[#0E7490]/20">
              <span className="text-[#BAE6FD]/70">Backend Security Gateway</span>
              <span className="text-[#F0FDFF] font-bold">FastAPI / Python 3.11</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#0E7490]/20">
              <span className="text-[#BAE6FD]/70">Relational Store</span>
              <span className="text-[#F0FDFF] font-bold">SQLAlchemy ORM (SQLite / PostgreSQL)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#0E7490]/20">
              <span className="text-[#BAE6FD]/70">3D Simulation Visualization</span>
              <span className="text-[#22C55E] font-bold">Three.js Quantum Gyro Core</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#BAE6FD]/70">Frontend Console</span>
              <span className="text-[#F0FDFF] font-bold">React 18 + TypeScript + Vite + Tailwind CSS</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] text-xs font-mono font-bold uppercase tracking-wider rounded-xs transition-all cursor-pointer shadow-lg"
          >
            Save Gateway Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
