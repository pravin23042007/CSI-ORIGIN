import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../lib/api';
import type { DashboardSummary } from '../types';

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery<DashboardSummary>({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.summary().then(r => r.data),
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="skeleton h-72 rounded-sm" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="skeleton h-48 rounded-sm" />
          <div className="skeleton h-48 rounded-sm" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-[#EF4444] font-mono">
        SECURITY GATEWAY TEMPORARILY UNAVAILABLE
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* 1. Hero Photorealistic 3D Security Core Banner */}
      <section className="surface-card relative overflow-hidden flex flex-col justify-between min-h-[340px] rounded-sm shadow-2xl border border-[#0E7490]/60 group">
        {/* Photorealistic 3D Security Core Image Background */}
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
          style={{ backgroundImage: `url('/images/realistic_security_core.jpg')` }}
        />

        {/* Dynamic Dark Gradient & Color Palette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#082F49]/95 via-[#082F49]/60 to-[#082F49]/80 backdrop-blur-[2px]" />

        {/* Hero Content Overlay */}
        <div className="relative z-10 p-6 md:p-8 flex flex-col justify-between h-full min-h-[340px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-ping" />
                <span className="font-mono text-xs font-bold tracking-widest text-[#BAE6FD] uppercase">
                  AUTONOMOUS FLEET TELEMETRY
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-medium text-[#F0FDFF]">
                Fleet Security Capacity
              </h2>
              <p className="text-xs text-[#BAE6FD]/90 max-w-xl mt-1 leading-relaxed">
                Continuous 10-dimension uncertainty evaluation active across all autonomous agent payment corridors.
              </p>
            </div>

            <div className="surface-card px-5 py-3 rounded-sm border border-[#22C55E]/60 bg-[#082F49]/90 backdrop-blur-md shadow-xl self-start sm:self-auto">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#BAE6FD] block font-semibold">
                GATEWAY STABILITY
              </span>
              <div className="font-mono text-2xl font-bold text-[#22C55E] mt-0.5">
                {data.aggregate_autonomy}% OPTIMAL
              </div>
            </div>
          </div>

          {/* Telemetry Status Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#0E7490]/40 font-mono text-xs mt-auto">
            <div className="bg-[#082F49]/90 p-2.5 rounded-xs border border-[#0E7490]/40 backdrop-blur-md">
              <span className="text-[10px] text-[#BAE6FD]/70 uppercase block font-semibold">Core Cipher</span>
              <span className="text-[#F0FDFF] font-bold">AES-256 / GCM</span>
            </div>
            <div className="bg-[#082F49]/90 p-2.5 rounded-xs border border-[#0E7490]/40 backdrop-blur-md">
              <span className="text-[10px] text-[#BAE6FD]/70 uppercase block font-semibold">Injection Shield</span>
              <span className="text-[#22C55E] font-bold">ACTIVE (0 Latency)</span>
            </div>
            <div className="bg-[#082F49]/90 p-2.5 rounded-xs border border-[#0E7490]/40 backdrop-blur-md">
              <span className="text-[10px] text-[#BAE6FD]/70 uppercase block font-semibold">Rehearsal Sandbox</span>
              <span className="text-[#BAE6FD] font-bold">Zero-Exposure</span>
            </div>
            <div className="bg-[#082F49]/90 p-2.5 rounded-xs border border-[#0E7490]/40 backdrop-blur-md">
              <span className="text-[10px] text-[#BAE6FD]/70 uppercase block font-semibold">Objective Preserver</span>
              <span className="text-[#22C55E] font-bold">READY</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Visual Interactive Showcase Grid (Featuring All 4 Realistic Assets) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Futuristic 3D Smart Cards Platform */}
        <div 
          onClick={() => navigate('/transactions')}
          className="surface-card p-4 rounded-sm shadow-xl flex flex-col justify-between cursor-pointer group hover:border-[#BAE6FD] transition-all"
        >
          <div className="w-full h-32 rounded-xs overflow-hidden border border-[#0E7490]/50 relative mb-3">
            <img 
              src="/images/cyber_smart_cards.jpg" 
              alt="Autonomous Smart Cards" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 to-transparent" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#22C55E] font-bold uppercase mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span>
              PAYMENT TELEMETRY
            </div>
            <h3 className="text-sm font-semibold text-[#F0FDFF]">
              Autonomous Smart Rails
            </h3>
            <p className="text-xs text-[#BAE6FD]/80 mt-1 leading-relaxed">
              Multi-token settlement corridors with continuous limit verification & balance rehearsal simulation.
            </p>
          </div>
        </div>

        {/* Card 2: Biometric Touch Holographic Verification Shield */}
        <div 
          onClick={() => navigate('/transactions')}
          className="surface-card p-4 rounded-sm shadow-xl flex flex-col justify-between cursor-pointer group hover:border-[#BAE6FD] transition-all"
        >
          <div className="w-full h-32 rounded-xs overflow-hidden border border-[#0E7490]/50 relative mb-3">
            <img 
              src="/images/holographic_touch_shield.jpg" 
              alt="Holographic Touch Verification" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 to-transparent" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#BAE6FD] font-bold uppercase mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#BAE6FD]"></span>
              INTERVENTION CONTROL
            </div>
            <h3 className="text-sm font-semibold text-[#F0FDFF]">
              Objective Preservation
            </h3>
            <p className="text-xs text-[#BAE6FD]/80 mt-1 leading-relaxed">
              Seamlessly approves safer alternative routes while fulfilling original intent with zero exposure.
            </p>
          </div>
        </div>

        {/* Card 3: Security Officer Policy Advisory Spotlight */}
        <div 
          onClick={() => navigate('/policies')}
          className="surface-card p-4 rounded-sm shadow-xl flex flex-col justify-between cursor-pointer group hover:border-[#BAE6FD] transition-all"
        >
          <div className="w-full h-32 rounded-xs overflow-hidden border border-[#0E7490]/50 relative mb-3">
            <img 
              src="/images/security_officer_advisor.jpg" 
              alt="Security Officer Advisory" 
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 to-transparent" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#22C55E] font-bold uppercase mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span>
              OFFICER OVERSIGHT
            </div>
            <h3 className="text-sm font-semibold text-[#F0FDFF]">
              Active Policy Directives
            </h3>
            <p className="text-xs text-[#BAE6FD]/80 mt-1 leading-relaxed">
              Dynamic threshold controls & hard freeze guards calibrated for enterprise compliance.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Metrics Grid & Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Metrics Grid */}
        <section className="col-span-1 md:col-span-6 grid grid-cols-2 gap-3">
          <div className="surface-card p-4 flex flex-col justify-between h-24 rounded-sm shadow-sm">
            <span className="text-[11px] font-semibold text-[#BAE6FD] uppercase tracking-wider font-mono">Active Agents</span>
            <div className="font-mono text-2xl text-[#F0FDFF] font-bold">{data.active_agents}/{data.total_agents}</div>
          </div>
          <div className="surface-card p-4 flex flex-col justify-between h-24 rounded-sm shadow-sm">
            <span className="text-[11px] font-semibold text-[#BAE6FD] uppercase tracking-wider font-mono">24H Tx Volume</span>
            <div className="font-mono text-2xl text-[#F0FDFF] font-bold">{data.transactions_today}</div>
          </div>
          <div className="surface-card p-4 flex flex-col justify-between h-24 border-l-2 border-l-[#EF4444] rounded-sm shadow-sm">
            <span className="text-[11px] font-semibold text-[#BAE6FD] uppercase tracking-wider font-mono">Active Interventions</span>
            <div className="font-mono text-2xl text-[#EF4444] font-bold">{data.transactions_restricted}</div>
          </div>
          <div className="surface-card p-4 flex flex-col justify-between h-24 border-l-2 border-l-[#22C55E] rounded-sm shadow-sm">
            <span className="text-[11px] font-semibold text-[#BAE6FD] uppercase tracking-wider font-mono">Fleet Autonomy</span>
            <div className="font-mono text-2xl text-[#22C55E] font-bold">{data.aggregate_autonomy}%</div>
          </div>
        </section>

        {/* Autonomy Distribution Bar & Agents */}
        <section className="col-span-1 md:col-span-6 flex flex-col gap-4">
          {/* Distribution Bar */}
          <div className="surface-card p-4 flex flex-col gap-2 rounded-sm shadow-sm">
            <h3 className="text-[11px] font-semibold text-[#BAE6FD] uppercase tracking-wider font-mono">
              Autonomy Distribution
            </h3>
            <div className="w-full h-2 flex rounded-none overflow-hidden bg-[#052033]">
              <div className="bg-[#22C55E] transition-all" style={{ width: `${data.decision_distribution_pct?.FLOW || 45}%` }} title="FLOW" />
              <div className="bg-[#0E7490] transition-all" style={{ width: `${data.decision_distribution_pct?.NARROW || 20}%` }} title="NARROW" />
              <div className="bg-[#BAE6FD] transition-all" style={{ width: `${data.decision_distribution_pct?.REHEARSE || 15}%` }} title="REHEARSE" />
              <div className="bg-[#EAB308] transition-all" style={{ width: `${data.decision_distribution_pct?.CONFIRM || 10}%` }} title="CONFIRM" />
              <div className="bg-[#F87171] transition-all" style={{ width: `${data.decision_distribution_pct?.ESCALATE || 7}%` }} title="ESCALATE" />
              <div className="bg-[#EF4444] transition-all" style={{ width: `${data.decision_distribution_pct?.FREEZE || 3}%` }} title="FREEZE" />
            </div>
            <div className="flex justify-between font-mono text-[9px] text-[#BAE6FD] mt-1 uppercase tracking-widest">
              <span className="text-[#22C55E] font-bold">FLOW ({data.decision_distribution_pct?.FLOW || 0}%)</span>
              <span>NARROW</span>
              <span>REHEARSE</span>
              <span>CONFIRM</span>
              <span>ESCALATE</span>
              <span className="text-[#EF4444] font-bold">FREEZE</span>
            </div>
          </div>

          {/* Quick Agent Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              onClick={() => navigate('/agents/agent-finbot-001')}
              className="surface-card p-3.5 flex flex-col gap-2 border-t-2 border-t-[#22C55E] hover:bg-[#0E7490]/30 transition-colors cursor-pointer rounded-sm"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#22C55E] text-lg">robot_2</span>
                  <span className="text-xs font-semibold text-[#F0FDFF]">FinanceBot_Alpha</span>
                </div>
                <div className="px-1.5 py-0.5 border border-[#22C55E] text-[#22C55E] font-mono text-[10px] uppercase font-bold bg-[#22C55E]/10">
                  Optimal
                </div>
              </div>
              <div className="w-full h-1.5 bg-[#052033] overflow-hidden">
                <div className="bg-[#22C55E] h-full" style={{ width: '74%' }} />
              </div>
            </div>

            <div
              onClick={() => navigate('/agents/agent-treas-001')}
              className="surface-card p-3.5 flex flex-col gap-2 border-t-2 border-t-[#EF4444] hover:bg-[#0E7490]/30 transition-colors cursor-pointer rounded-sm"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#EF4444] text-lg">account_balance</span>
                  <span className="text-xs font-semibold text-[#F0FDFF]">TreasuryAgent_02</span>
                </div>
                <div className="px-1.5 py-0.5 border border-[#EF4444] text-[#EF4444] font-mono text-[10px] uppercase font-bold bg-[#EF4444]/10">
                  Intervention
                </div>
              </div>
              <div className="w-full h-1.5 bg-[#052033] overflow-hidden">
                <div className="bg-[#EF4444] h-full" style={{ width: '58%' }} />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Recent Activity & Events */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Recent Transactions */}
        <div className="surface-card p-5 rounded-sm shadow-md">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#0E7490]/30">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#BAE6FD] font-mono">
              Live Transaction Stream
            </h3>
            <button
              onClick={() => navigate('/transactions')}
              className="text-[11px] font-mono text-[#22C55E] hover:underline font-bold cursor-pointer"
            >
              VIEW ALL →
            </button>
          </div>
          <div className="space-y-2">
            {data.recent_transactions?.slice(0, 5).map((t: any) => (
              <div
                key={t.id}
                onClick={() => navigate(`/transactions/${t.id}`)}
                className="p-2.5 bg-[#082F49]/70 hover:bg-[#0E7490]/30 border border-[#0E7490]/40 rounded-sm flex items-center justify-between cursor-pointer transition-colors"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <div className="text-xs text-[#F0FDFF] font-medium truncate">
                    {t.agent_name || 'Agent'} → {t.recipient_name}
                  </div>
                  <div className="text-[10px] text-[#BAE6FD]/80 truncate font-mono mt-0.5">
                    {t.purpose}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-mono text-xs text-[#F0FDFF] font-bold">₹{t.amount?.toLocaleString('en-IN')}</div>
                  {t.decision && (
                    <span className={`badge badge-${t.decision.toLowerCase()} mt-1`}>
                      {t.decision}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security Alerts */}
        <div className="surface-card p-5 rounded-sm shadow-md">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#0E7490]/30">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#BAE6FD] font-mono">
              Security Incident Alerts
            </h3>
            <button
              onClick={() => navigate('/security')}
              className="text-[11px] font-mono text-[#22C55E] hover:underline font-bold cursor-pointer"
            >
              INVESTIGATE →
            </button>
          </div>
          <div className="space-y-2">
            {data.recent_security_events?.slice(0, 4).map((e: any) => (
              <div
                key={e.id}
                className={`p-2.5 bg-[#082F49]/70 border rounded-sm flex items-start gap-3 ${
                  e.severity === 'critical' ? 'border-[#EF4444]/60 bg-[#EF4444]/10' : 'border-[#0E7490]/40'
                }`}
              >
                <span className="material-symbols-outlined text-sm text-[#EF4444] mt-0.5">
                  warning
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#F0FDFF] truncate">{e.title}</span>
                    <span className="text-[10px] font-mono text-[#EF4444] uppercase font-bold">{e.severity}</span>
                  </div>
                  <p className="text-[11px] text-[#BAE6FD]/80 mt-0.5 line-clamp-1">{e.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
