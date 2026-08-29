import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { agentsAPI } from '../lib/api';
import { AutonomySphere } from '../components/three/AutonomySphere';

export function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['agent', id],
    queryFn: () => agentsAPI.get(id!).then(r => r.data),
    enabled: !!id,
  });

  if (isLoading) return <div className="p-8"><div className="skeleton h-96 rounded-lg" /></div>;
  if (!data) return <div className="p-8 text-[#EF4444] font-mono">AGENT NOT FOUND</div>;

  const { agent, autonomy, recent_transactions } = data;

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-body-md">
      <button 
        onClick={() => navigate('/agents')} 
        className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#BAE6FD] hover:text-[#F0FDFF] transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Fleet Directory
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#0E7490]/40">
        <div>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-2xl text-[#22C55E]">robot_2</span>
            <h1 className="text-2xl font-medium text-[#F0FDFF]">{agent.name}</h1>
          </div>
          <p className="text-xs text-[#BAE6FD]/80 mt-1">{agent.description}</p>
          <div className="flex items-center gap-3 mt-3">
            <span className={`badge badge-${agent.status === 'active' ? 'active' : agent.status}`}>{agent.status}</span>
            <span className={`badge badge-${agent.risk_state}`}>{agent.risk_state}</span>
            <span className="text-[11px] font-mono text-[#BAE6FD]/70">AGENT_ID: {agent.id}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. 3D Quantum Autonomy Cyber Core */}
        <div className="surface-card p-5 flex flex-col justify-between rounded-sm shadow-md">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-2 font-mono flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#22C55E]">security</span>
              Quantum Autonomy State
            </h2>
            <div className="my-2">
              <AutonomySphere autonomyScore={autonomy.current} riskState={autonomy.risk_state} size="md" />
            </div>
            <p className="text-xs text-[#BAE6FD]/90 leading-relaxed mt-2">{autonomy.description}</p>
          </div>
          <div className="mt-4 pt-4 border-t border-[#0E7490]/30 space-y-2 font-mono text-xs">
            <div className="flex justify-between"><span className="text-[#BAE6FD]/70">Stability Index</span><span className="text-[#F0FDFF] font-bold">{autonomy.level}</span></div>
            <div className="flex justify-between"><span className="text-[#BAE6FD]/70">Risk State</span><span className={`badge badge-${autonomy.risk_state}`}>{autonomy.risk_state}</span></div>
          </div>
        </div>

        {/* 2. Authority Limits */}
        <div className="surface-card p-5 rounded-sm shadow-md flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-4 font-mono flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#BAE6FD]">shield</span>
              Authority Constraints
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-mono uppercase text-[#BAE6FD]/70 mb-1">Single Transaction Limit</p>
                <p className="text-lg text-[#F0FDFF] font-mono font-bold">₹{agent.max_single_transaction.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase text-[#BAE6FD]/70 mb-1">Daily Cumulative Limit</p>
                <p className="text-lg text-[#F0FDFF] font-mono font-bold">₹{agent.max_daily_transaction.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase text-[#BAE6FD]/70 mb-1">Daily Allocated Used</p>
                <p className="text-lg text-[#22C55E] font-mono font-bold">₹{agent.daily_used.toLocaleString('en-IN')}</p>
                <div className="h-1.5 bg-[#052033] rounded-full overflow-hidden mt-1.5">
                  <div className="h-full bg-[#22C55E] rounded-full" style={{ width: `${(agent.daily_used / agent.max_daily_transaction * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>
          {agent.behaviour && (
            <div className="mt-4 pt-4 border-t border-[#0E7490]/30 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between"><span className="text-[#BAE6FD]/70">Avg Ticket Size</span><span className="text-[#F0FDFF]">₹{agent.behaviour.avg_transaction_amount.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-[#BAE6FD]/70">Evaluated Count</span><span className="text-[#F0FDFF]">{agent.behaviour.total_evaluated_transactions}</span></div>
            </div>
          )}
        </div>

        {/* 3. Permissions */}
        <div className="surface-card p-5 rounded-sm shadow-md flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-4 font-mono flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#BAE6FD]">verified_user</span>
              Active Agent Permissions
            </h2>
            <div className="space-y-2">
              {agent.permissions?.map((p: any) => (
                <div key={p.id} className="p-2.5 bg-[#082F49]/70 rounded border border-[#0E7490]/40">
                  <p className="text-xs text-[#F0FDFF] font-semibold">{p.description || p.value}</p>
                  <p className="text-[10px] text-[#BAE6FD]/70 font-mono mt-0.5 uppercase">{p.permission_type}: {p.value}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-[#BAE6FD]/60 mt-4 italic font-mono">
            Policy boundaries are strictly enforced and cannot be overridden by agent authority alone.
          </p>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="surface-card p-5 rounded-sm shadow-md">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-3 font-mono flex items-center gap-2">
          <span className="material-symbols-outlined text-base text-[#22C55E]">history</span>
          Agent Transaction History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#0E7490]/30 font-mono text-xs text-[#BAE6FD]">
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Recipient</th>
                <th className="py-2.5 px-3">Purpose</th>
                <th className="py-2.5 px-3">Decision</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0E7490]/20 font-mono text-xs">
              {recent_transactions?.map((t: any) => (
                <tr 
                  key={t.id} 
                  onClick={() => navigate(`/transactions/${t.id}`)} 
                  className="table-row-hover transition-colors cursor-pointer"
                >
                  <td className="py-3 px-3 text-[#F0FDFF] font-bold">₹{t.amount?.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-[#F0FDFF]">{t.recipient_name}</td>
                  <td className="py-3 px-3 text-[#BAE6FD]/80 max-w-[220px] truncate">{t.purpose}</td>
                  <td className="py-3 px-3">
                    {t.decision && <span className={`badge badge-${t.decision.toLowerCase()}`}>{t.decision}</span>}
                  </td>
                  <td className="py-3 px-3 text-[#BAE6FD]/80 uppercase">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
