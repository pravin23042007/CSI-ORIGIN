import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { policiesAPI } from '../lib/api';
import type { Policy } from '../types';

export function PoliciesPage() {
  const queryClient = useQueryClient();
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [newValue, setNewValue] = useState('');

  const { data: policies, isLoading } = useQuery<Policy[]>({
    queryKey: ['policies'],
    queryFn: () => policiesAPI.list().then(r => r.data),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      policiesAPI.update(id, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['policies'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, param_value }: { id: string; param_value: string }) =>
      policiesAPI.update(id, { param_value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      setEditingPolicy(null);
    },
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-body-md">
      {/* 1. Interactive Chief Security Officer & Policy Engine Advisor Banner */}
      <section className="surface-card p-6 rounded-sm border border-[#0E7490]/60 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-ping" />
            <span className="font-mono text-[10px] text-[#22C55E] uppercase tracking-widest font-bold">
              POLICY ADVISORY & COMPLIANCE CONTROLLER
            </span>
          </div>
          <h1 className="text-2xl font-medium text-[#F0FDFF]">
            Autonomous Security Policy Engine
          </h1>
          <p className="text-xs text-[#BAE6FD]/90 mt-1.5 leading-relaxed font-mono">
            Every transaction is strictly evaluated against these active thresholds. Policy violations trigger immediate automated risk mitigation without bypassing human authority.
          </p>
          <div className="flex flex-wrap gap-2 mt-4 font-mono text-[11px]">
            <span className="px-2.5 py-1 bg-[#082F49] border border-[#22C55E]/50 text-[#22C55E] rounded-xs font-bold">
              ✓ Non-Bypassable Hard Freeze
            </span>
            <span className="px-2.5 py-1 bg-[#082F49] border border-[#BAE6FD]/40 text-[#BAE6FD] rounded-xs font-bold">
              ✓ Dynamic Autonomy Limits
            </span>
            <span className="px-2.5 py-1 bg-[#082F49] border border-[#0E7490] text-[#F0FDFF] rounded-xs font-bold">
              ✓ Prompt Injection Shield
            </span>
          </div>
        </div>

        {/* Security Officer Advisor Image */}
        <div className="w-full md:w-56 h-48 rounded-sm overflow-hidden border-2 border-[#0E7490]/60 relative flex-shrink-0 shadow-2xl group-hover:border-[#BAE6FD] transition-all">
          <img 
            src="/images/security_officer_advisor.jpg" 
            alt="Chief Security Officer Policy Advisor" 
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/90 via-transparent to-transparent flex items-end p-2.5">
            <span className="font-mono text-[10px] text-[#F0FDFF] font-bold tracking-wider uppercase">
              Security Officer Oversight
            </span>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-28 rounded-sm" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies?.map((policy) => (
            <div
              key={policy.id}
              className={`surface-card p-5 rounded-sm shadow-md transition-all ${
                policy.is_active ? 'border-[#0E7490]/40' : 'opacity-60 border-[#0E7490]/20'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-xs bg-[#082F49] text-[#BAE6FD] font-mono border border-[#0E7490]/40">
                      PRIORITY {policy.priority}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#BAE6FD]/80 font-mono">
                      {policy.category.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#F0FDFF] mt-1.5">{policy.name}</h3>
                </div>
                <button
                  onClick={() => toggleMutation.mutate({ id: policy.id, is_active: !policy.is_active })}
                  className={`text-xs px-2.5 py-1 rounded-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                    policy.is_active
                      ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40'
                      : 'bg-[#082F49] text-[#BAE6FD]/50 border border-[#0E7490]/30'
                  }`}
                >
                  {policy.is_active ? 'ACTIVE' : 'DISABLED'}
                </button>
              </div>

              <p className="text-xs text-[#BAE6FD]/80 mb-4 leading-relaxed">{policy.description}</p>

              <div className="bg-[#082F49]/70 p-3 rounded-xs border border-[#0E7490]/30 flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[10px] text-[#BAE6FD]/60 uppercase block">Parameter ({policy.param_type})</span>
                  {editingPolicy?.id === policy.id ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        className="px-2 py-1 bg-[#052033] border border-[#0E7490] rounded-xs text-xs text-[#F0FDFF] font-mono w-28"
                        autoFocus
                      />
                      <button
                        onClick={() => updateMutation.mutate({ id: policy.id, param_value: newValue })}
                        className="px-2 py-1 bg-[#22C55E] text-[#082F49] font-bold rounded-xs text-[10px] cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingPolicy(null)}
                        className="px-2 py-1 bg-[#0E7490] text-[#F0FDFF] rounded-xs text-[10px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span className="text-[#F0FDFF] font-mono font-bold">
                      {policy.param_unit === 'INR' ? `₹${Number(policy.param_value).toLocaleString('en-IN')}` : policy.param_value}
                    </span>
                  )}
                </div>

                {editingPolicy?.id !== policy.id && (
                  <button
                    onClick={() => {
                      setEditingPolicy(policy);
                      setNewValue(policy.param_value);
                    }}
                    className="text-xs text-[#BAE6FD] hover:text-[#F0FDFF] hover:underline transition-colors cursor-pointer"
                  >
                    Edit Param
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
