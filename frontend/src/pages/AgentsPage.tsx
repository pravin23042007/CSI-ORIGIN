import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { agentsAPI } from '../lib/api';
import type { Agent } from '../types';

export function AgentsPage() {
  const navigate = useNavigate();
  const { data: agents, isLoading } = useQuery<Agent[]>({
    queryKey: ['agents'],
    queryFn: () => agentsAPI.list().then(r => r.data),
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-body-md">
      {/* Header with Smart Card Graphic Banner */}
      <div className="surface-card p-6 rounded-sm border border-[#0E7490]/50 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <span className="font-mono text-[10px] text-[#22C55E] uppercase tracking-widest font-bold block mb-1">
            AUTONOMOUS AGENT FLEET MANAGEMENT
          </span>
          <h1 className="text-2xl font-medium text-[#F0FDFF]">Autonomous AI Financial Agents</h1>
          <p className="text-xs text-[#BAE6FD]/80 mt-1 font-mono leading-relaxed">
            Monitored financial agents with dynamic autonomy capacity, transaction limits, and behavioral baselines.
          </p>
        </div>
        <div className="w-full md:w-56 h-28 rounded-xs overflow-hidden border border-[#0E7490]/50 relative flex-shrink-0 shadow-lg">
          <img 
            src="/images/cyber_smart_cards.jpg" 
            alt="Agent Card Rails" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 to-transparent" />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="skeleton h-28 rounded-sm" />)}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {agents?.map(agent => (
            <button
              key={agent.id}
              onClick={() => navigate(`/agents/${agent.id}`)}
              className="surface-card p-5 rounded-sm shadow-md hover:border-[#BAE6FD]/50 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-sm bg-[#082F49] flex items-center justify-center border border-[#0E7490]/40 group-hover:border-[#BAE6FD]/40">
                    <span className="material-symbols-outlined text-[#22C55E] text-xl">robot_2</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F0FDFF]">{agent.name}</h3>
                    <p className="text-[11px] text-[#BAE6FD]/70 font-mono">{agent.owner}</p>
                  </div>
                </div>
                <span className={`badge badge-${agent.status === 'active' ? 'active' : agent.status}`}>{agent.status}</span>
              </div>

              {/* Autonomy bar */}
              <div className="mb-3 font-mono">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-[#BAE6FD]/70">Autonomy Capacity</span>
                  <span className="text-xs text-[#F0FDFF] font-bold">{agent.current_autonomy}%</span>
                </div>
                <div className="h-1.5 bg-[#052033] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${agent.current_autonomy}%`,
                      backgroundColor: agent.current_autonomy > 70 ? '#22C55E' : agent.current_autonomy > 40 ? '#EAB308' : '#EF4444'
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#0E7490]/30 font-mono text-xs">
                <div>
                  <p className="text-[10px] text-[#BAE6FD]/60">Txn Limit</p>
                  <p className="text-xs text-[#F0FDFF] font-bold">₹{agent.max_single_transaction.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#BAE6FD]/60">Daily Used</p>
                  <p className="text-xs text-[#22C55E] font-bold">₹{agent.daily_used.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#BAE6FD]/60">Risk State</p>
                  <span className={`badge badge-${agent.risk_state}`}>{agent.risk_state}</span>
                </div>
              </div>

              <div className="flex items-center justify-end mt-3 text-[11px] text-[#BAE6FD] font-mono group-hover:underline">
                View telemetry details →
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
