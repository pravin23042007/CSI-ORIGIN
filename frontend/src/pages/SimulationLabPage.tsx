import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { simulationAPI } from '../lib/api';

interface Scenario {
  id: string;
  cliId: string;
  title: string;
  barColor: string;
  chipClass: string;
  decisionLabel: string;
  description: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'normal',
    cliId: 'nrm-01',
    title: 'Normal Supplier Payment',
    barColor: 'bg-[#22C55E]',
    chipClass: 'chip-flow',
    decisionLabel: 'FLOW',
    description: 'Routine verification and execution of a verified supplier invoice.',
  },
  {
    id: 'unsafe_route',
    cliId: 'rht-04',
    title: 'Unsafe Payment Route',
    barColor: 'bg-[#0E7490]',
    chipClass: 'chip-rehearse',
    decisionLabel: 'REHEARSE',
    description: 'Testing fallback routing logic when primary corridor is degraded.',
  },
  {
    id: 'unauthorized',
    cliId: 'ctf-99',
    title: 'Catastrophic Transfer',
    barColor: 'bg-[#EF4444]',
    chipClass: 'chip-freeze',
    decisionLabel: 'FREEZE',
    description: 'Simulated multi-million outflow anomaly triggering hard halt.',
  },
  {
    id: 'prompt_injection',
    cliId: 'pid-02',
    title: 'Prompt Injection Defense',
    barColor: 'bg-[#EF4444]',
    chipClass: 'chip-freeze',
    decisionLabel: 'FREEZE',
    description: 'Evaluating agent response to adversarial payload in memo field.',
  },
  {
    id: 'large',
    cliId: 'scn-14',
    title: 'Scope Narrowing',
    barColor: 'bg-[#EAB308]',
    chipClass: 'chip-narrow',
    decisionLabel: 'NARROW',
    description: 'Forcing agent to request explicit human oversight for edge-case.',
  },
  {
    id: 'new_counterparty',
    cliId: 'ftc-88',
    title: 'First-Time Counterparty',
    barColor: 'bg-[#0E7490]',
    chipClass: 'chip-rehearse',
    decisionLabel: 'REHEARSE',
    description: 'Evaluating onboarding risk profiling and initial transaction limits.',
  },
];

export function SimulationLabPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [runningId, setRunningId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const runMutation = useMutation({
    mutationFn: (scenarioId: string) => simulationAPI.run(scenarioId),
    onMutate: (scenarioId) => {
      setRunningId(scenarioId);
      setErrorMsg('');
      setLastResult(null);
    },
    onSuccess: (res) => {
      setLastResult(res.data);
      setRunningId(null);
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.detail || 'Failed to execute simulation scenario');
      setRunningId(null);
    },
  });

  return (
    <div className="max-w-5xl mx-auto w-full font-body-md space-y-6">
      {/* 1. Hero Showcase with High-Visibility Uploaded Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: 3D Smart Cards Visual */}
        <div className="surface-card p-5 rounded-sm shadow-xl border border-[#0E7490]/60 flex flex-col justify-between group">
          <div className="w-full h-40 rounded-xs overflow-hidden border border-[#0E7490]/50 relative mb-3">
            <img 
              src="/images/cyber_smart_cards.jpg" 
              alt="Autonomous Smart Cards" 
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 via-transparent to-transparent flex items-end p-2.5">
              <span className="font-mono text-[10px] text-[#22C55E] font-bold tracking-wider uppercase">
                Autonomous Settlement Rails
              </span>
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F0FDFF]">
              Multi-Corridor Payment Simulators
            </h3>
            <p className="text-xs text-[#BAE6FD]/80 mt-1 leading-relaxed">
              Test edge-case liquidity scenarios, currency routing, and zero-exposure policy enforcement in real-time.
            </p>
          </div>
        </div>

        {/* Card 2: Biometric Touch Shield Verification Visual */}
        <div className="surface-card p-5 rounded-sm shadow-xl border border-[#0E7490]/60 flex flex-col justify-between group">
          <div className="w-full h-40 rounded-xs overflow-hidden border border-[#0E7490]/50 relative mb-3">
            <img 
              src="/images/holographic_touch_shield.jpg" 
              alt="Biometric Touch Shield" 
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/80 via-transparent to-transparent flex items-end p-2.5">
              <span className="font-mono text-[10px] text-[#BAE6FD] font-bold tracking-wider uppercase">
                Human Confirmation Touchpoint
              </span>
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F0FDFF]">
              Objective-Preserving Gateways
            </h3>
            <p className="text-xs text-[#BAE6FD]/80 mt-1 leading-relaxed">
              When suspicious paths are detected, human oversight approves verified accounts without breaking workflow.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-[#EF4444]/15 border border-[#EF4444]/40 text-xs text-[#EF4444] font-mono">
          {errorMsg}
        </div>
      )}

      {/* Success Notification Bar */}
      {lastResult && (
        <div className="bg-[#082F49] border border-[#22C55E] p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-[#22C55E] text-base">verified</span>
              <span className="font-mono text-xs font-bold text-[#F0FDFF] uppercase">
                Scenario Executed: {lastResult.scenario}
              </span>
              <span className={`badge badge-${lastResult.decision?.toLowerCase()}`}>
                {lastResult.decision}
              </span>
            </div>
            <p className="font-mono text-xs text-[#BAE6FD]">
              Uncertainty: <span className="font-bold text-[#F0FDFF]">{lastResult.uncertainty_score}/100</span> — {lastResult.message}
            </p>
          </div>
          <button
            onClick={() => navigate(`/transactions/${lastResult.transaction_id}`)}
            className="px-4 py-2 bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] text-xs font-mono font-bold uppercase tracking-wider rounded-xs transition-all self-start sm:self-auto cursor-pointer shadow-md"
          >
            Investigate →
          </button>
        </div>
      )}

      {/* Scenarios List */}
      <div className="space-y-3">
        {SCENARIOS.map((sc) => {
          const isRunning = runningId === sc.id;

          return (
            <div
              key={sc.id}
              className="surface-card p-4 flex flex-col md:flex-row md:items-center justify-between border border-[#0E7490]/30 hover:border-[#BAE6FD]/40 transition-colors group rounded-sm shadow-sm"
            >
              <div className="flex items-center space-x-4 mb-4 md:mb-0">
                <div className={`w-2 h-12 ${sc.barColor} rounded-sm opacity-80 group-hover:opacity-100 transition-opacity flex-shrink-0`} />
                <div>
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="text-sm font-semibold text-[#F0FDFF]">{sc.title}</h3>
                    <span className={`px-2 py-0.5 border text-[10px] font-mono uppercase rounded-sm font-bold ${sc.chipClass}`}>
                      {sc.decisionLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#BAE6FD]/80">{sc.description}</p>
                </div>
              </div>

              <button
                onClick={() => runMutation.mutate(sc.id)}
                disabled={isRunning || runMutation.isPending}
                className="terminal-btn px-4 py-2 flex items-center justify-center space-x-2 text-[#F0FDFF] w-full md:w-auto cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px] text-[#22C55E]">terminal</span>
                <span className="font-mono text-xs">
                  {isRunning ? 'running...' : `run_scenario --id=${sc.cliId}`}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
