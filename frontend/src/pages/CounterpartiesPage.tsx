import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { counterpartiesAPI } from '../lib/api';
import type { Counterparty } from '../types';

export function CounterpartiesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  const { data: counterparties, isLoading } = useQuery<Counterparty[]>({
    queryKey: ['counterparties'],
    queryFn: () => counterpartiesAPI.list().then(r => r.data),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      counterpartiesAPI.verify({ counterparty_id: id, verification_status: status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['counterparties'] });
    },
  });

  const filtered = counterparties?.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.account_identifier && c.account_identifier.toLowerCase().includes(search.toLowerCase()));
    const matchesType = filterType === 'ALL' || c.counterparty_type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-body-md">
      {/* Header with Holographic Touch Verification Banner */}
      <div className="surface-card p-6 rounded-sm border border-[#0E7490]/50 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <span className="font-mono text-[10px] text-[#22C55E] uppercase tracking-widest font-bold block mb-1">
            KYC & COUNTERPARTY RISK ENGINE
          </span>
          <h1 className="text-2xl font-medium text-[#F0FDFF]">Counterparty Registry</h1>
          <p className="text-xs text-[#BAE6FD]/80 mt-1 font-mono leading-relaxed">
            Verified institutional accounts and unverified destination wallets used for objective-preserving rerouting.
          </p>
        </div>
        <div className="w-full md:w-56 h-28 rounded-xs overflow-hidden border border-[#0E7490]/50 relative flex-shrink-0 shadow-lg">
          <img 
            src="/images/holographic_touch_shield.jpg" 
            alt="KYC Verification Shield" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 to-transparent" />
        </div>
      </div>

      {/* Filter and Search */}
      <div className="surface-card p-4 flex flex-col sm:flex-row gap-3 rounded-sm shadow-md">
        <div className="relative flex-1 font-mono">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#BAE6FD]/60 text-sm">search</span>
          <input
            type="text"
            placeholder="Search counterparties by name or account..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#082F49]/70 border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] placeholder-[#BAE6FD]/40 focus:border-[#22C55E] focus:outline-none"
          />
        </div>
        <div className="flex gap-2 font-mono">
          {['ALL', 'SUPPLIER', 'VENDOR', 'WALLET', 'BANK'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-xs text-xs font-bold uppercase transition-all cursor-pointer ${
                filterType === t
                  ? 'bg-[#0E7490] text-[#F0FDFF] border border-[#BAE6FD]/50 shadow-sm'
                  : 'text-[#BAE6FD]/70 hover:text-[#F0FDFF] hover:bg-[#082F49]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Counterparties Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton h-44 rounded-sm" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered?.map((c) => (
            <div
              key={c.id}
              className="surface-card p-5 flex flex-col justify-between rounded-sm shadow-md hover:border-[#BAE6FD]/40 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F0FDFF]">{c.name}</h3>
                    <p className="text-[11px] text-[#BAE6FD]/70 font-mono mt-0.5">{c.account_identifier || 'No identifier on file'}</p>
                  </div>
                  <span className={`badge badge-${c.verification_status}`}>
                    {c.verification_status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 my-4 text-xs font-mono">
                  <div className="bg-[#082F49]/70 p-2 rounded border border-[#0E7490]/30">
                    <span className="text-[10px] text-[#BAE6FD]/60 uppercase block">Type</span>
                    <span className="text-[#F0FDFF] font-semibold uppercase">{c.counterparty_type}</span>
                  </div>
                  <div className="bg-[#082F49]/70 p-2 rounded border border-[#0E7490]/30">
                    <span className="text-[10px] text-[#BAE6FD]/60 uppercase block">Risk Level</span>
                    <span className={`font-bold uppercase ${
                      c.risk_level === 'low' ? 'text-[#22C55E]' :
                      c.risk_level === 'medium' ? 'text-[#EAB308]' : 'text-[#EF4444]'
                    }`}>
                      {c.risk_level}
                    </span>
                  </div>
                  <div className="bg-[#082F49]/70 p-2 rounded border border-[#0E7490]/30">
                    <span className="text-[10px] text-[#BAE6FD]/60 uppercase block">Txn Count</span>
                    <span className="text-[#F0FDFF] font-bold">{c.total_transactions}</span>
                  </div>
                  <div className="bg-[#082F49]/70 p-2 rounded border border-[#0E7490]/30">
                    <span className="text-[10px] text-[#BAE6FD]/60 uppercase block">Volume</span>
                    <span className="text-[#F0FDFF] font-bold">₹{c.total_volume.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {c.notes && (
                  <p className="text-[11px] text-[#BAE6FD]/80 italic mb-4">{c.notes}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[#0E7490]/30 flex items-center justify-between font-mono">
                <span className="text-[10px] text-[#BAE6FD]/60">ID: {c.id.slice(0, 10)}</span>
                {c.verification_status !== 'verified' ? (
                  <button
                    onClick={() => verifyMutation.mutate({ id: c.id, status: 'verified' })}
                    disabled={verifyMutation.isPending}
                    className="flex items-center gap-1 px-3 py-1 bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] rounded-xs text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    <span className="material-symbols-outlined text-sm">verified</span>
                    Verify
                  </button>
                ) : (
                  <span className="text-[11px] text-[#22C55E] flex items-center gap-1 font-bold">
                    <span className="material-symbols-outlined text-sm">check_circle</span> Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
