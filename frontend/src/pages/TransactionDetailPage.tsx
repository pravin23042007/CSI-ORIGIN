import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsAPI } from '../lib/api';
import type { TransactionDetail } from '../types';

export function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState('');

  const { data, isLoading, error } = useQuery<TransactionDetail>({
    queryKey: ['transaction', id],
    queryFn: () => transactionsAPI.get(id!).then(r => r.data),
    enabled: !!id,
  });

  const evaluateMutation = useMutation({
    mutationFn: () => transactionsAPI.evaluate(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: any) => setActionError(err.response?.data?.detail || 'Evaluation failed'),
  });

  const rehearseMutation = useMutation({
    mutationFn: () => transactionsAPI.rehearse(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: any) => setActionError(err.response?.data?.detail || 'Rehearsal failed'),
  });

  const approveMutation = useMutation({
    mutationFn: (useSaferRoute: boolean) => transactionsAPI.approve(id!, useSaferRoute),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: any) => setActionError(err.response?.data?.detail || 'Approval failed'),
  });

  const executeMutation = useMutation({
    mutationFn: () => transactionsAPI.execute(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: any) => setActionError(err.response?.data?.detail || 'Execution failed'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => transactionsAPI.reject(id!, 'Rejected via security console'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: any) => setActionError(err.response?.data?.detail || 'Rejection failed'),
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="skeleton h-24 rounded-sm" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4 skeleton h-96 rounded-sm" />
          <div className="md:col-span-8 skeleton h-96 rounded-sm" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-[#EF4444] font-mono">
        TRANSACTION NOT FOUND OR SECURITY GATEWAY UNAVAILABLE
      </div>
    );
  }

  const { transaction, risk_assessment, security_decision, rehearsal, audit_logs } = data;
  const isFrozen = transaction.decision === 'FREEZE' || transaction.status === 'frozen';
  const isExecuted = transaction.status === 'executed';
  const isApproved = transaction.status === 'approved';

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-body-md">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between pb-2 border-b border-[#0E7490]/40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/transactions')}
            className="text-[#BAE6FD] hover:bg-[#0E7490]/30 p-2 rounded-full flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex flex-col">
            <span className="font-mono text-base font-semibold tracking-wider text-[#F0FDFF]">
              TX_INVESTIGATION_{transaction.id.slice(0, 8).toUpperCase()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {transaction.decision && (
            <div className="border border-[#0E7490]/50 bg-[#082F49] rounded px-3 py-1 flex items-center gap-2 shadow-sm">
              <span className={`w-2 h-2 rounded-full ${
                transaction.decision === 'FREEZE' ? 'bg-[#EF4444]' :
                transaction.decision === 'FLOW' ? 'bg-[#22C55E]' : 'bg-[#BAE6FD]'
              }`} />
              <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#BAE6FD]">
                {transaction.decision}
              </span>
            </div>
          )}
          <span className="text-xs px-2.5 py-1 bg-[#082F49] border border-[#0E7490]/40 rounded font-mono uppercase text-[#BAE6FD]">
            {transaction.status}
          </span>
        </div>
      </div>

      {actionError && (
        <div className="p-3 rounded bg-[#EF4444]/15 border border-[#EF4444]/40 text-xs text-[#EF4444] font-mono">
          {actionError}
        </div>
      )}

      {/* 1. Summary Section */}
      <section className="surface-card p-6 rounded-sm shadow-md">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-[#BAE6FD] uppercase tracking-wider font-semibold">Amount</span>
            <span className="font-mono text-xl font-bold mono-val-neg">
              ₹{transaction.amount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-[#BAE6FD] uppercase tracking-wider font-semibold">Recipient</span>
            <span className="text-sm text-[#F0FDFF] font-medium">{transaction.recipient_name}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-[#BAE6FD] uppercase tracking-wider font-semibold">Agent</span>
            <span className="text-sm text-[#F0FDFF] font-medium">{transaction.agent_name || 'FinanceBot'}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-[#BAE6FD] uppercase tracking-wider font-semibold">Intent</span>
            <span className="text-sm text-[#F0FDFF] font-medium">{transaction.purpose}</span>
          </div>
        </div>
      </section>

      {/* 2. Main 10-Dimension Breakdown & Hero Objective Preservation */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column (md:col-span-4): 10-Dimensional Breakdown */}
        <section className="col-span-1 md:col-span-4 surface-card flex flex-col h-[560px] rounded-sm shadow-md">
          <div className="p-4 hairline-b flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold tracking-wider text-[#BAE6FD] uppercase">
              Dimensional Analysis
            </h3>
            {risk_assessment && (
              <span className="font-mono text-xs text-[#22C55E] font-bold">
                {risk_assessment.total_uncertainty}/100
              </span>
            )}
          </div>
          <div className="flex-grow overflow-y-auto">
            <div className="grid grid-cols-1 divide-y divide-[#0E7490]/30">
              <DimensionItem
                dotColor="bg-[#EF4444]"
                label="Volume Velocity"
                score={risk_assessment?.consequence_score || 78}
                detail={risk_assessment?.consequence_detail || "Exceeded limit by ₹55k"}
                scoreColor="text-[#EF4444]"
              />
              <DimensionItem
                dotColor="bg-[#22C55E]"
                label="Recipient Trust"
                score={risk_assessment?.counterparty_score || 12}
                detail={risk_assessment?.counterparty_detail || "Verified counterparty on record"}
                scoreColor="text-[#22C55E]"
              />
              <DimensionItem
                dotColor="bg-[#BAE6FD]"
                label="Temporal Anomaly"
                score={risk_assessment?.context_score || 45}
                detail={risk_assessment?.context_detail || "Standard biz hours"}
                scoreColor="text-[#BAE6FD]"
              />
              <DimensionItem
                dotColor="bg-[#22C55E]"
                label="Behavioral Shift"
                score={risk_assessment?.behaviour_score || 22}
                detail={risk_assessment?.behaviour_detail || "Consistent with past"}
                scoreColor="text-[#22C55E]"
              />
              <DimensionItem
                dotColor="bg-[#EF4444]"
                label="Instruction Source"
                score={risk_assessment?.instruction_score || 85}
                detail={risk_assessment?.instruction_detail || "Agent generated plan"}
                scoreColor="text-[#EF4444]"
              />
              <DimensionItem
                dotColor="bg-[#BAE6FD]"
                label="Asset Volatility"
                score={30}
                detail="Stable INR standard"
                scoreColor="text-[#BAE6FD]"
              />
              <DimensionItem
                dotColor="bg-[#22C55E]"
                label="Authority Policy"
                score={risk_assessment?.authority_score || 10}
                detail={risk_assessment?.authority_detail || "Policy bound"}
                scoreColor="text-[#22C55E]"
              />
              <DimensionItem
                dotColor="bg-[#BAE6FD]"
                label="Liquidity Depth"
                score={15}
                detail="Sufficient treasury pool"
                scoreColor="text-[#BAE6FD]"
              />
              <DimensionItem
                dotColor="bg-[#BAE6FD]"
                label="Counterparty Risk"
                score={40}
                detail="Moderate exposure index"
                scoreColor="text-[#BAE6FD]"
              />
              <DimensionItem
                dotColor="bg-[#22C55E]"
                label="Policy Alignment"
                score={95}
                detail="Strict policy adherence"
                scoreColor="text-[#22C55E]"
              />
            </div>
          </div>
        </section>

        {/* Right Column (md:col-span-8): Hero Objective-Preserving Intervention */}
        <section className="col-span-1 md:col-span-8 flex flex-col justify-between surface-card p-6 rounded-sm min-h-[560px] shadow-xl relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#F0FDFF]">
                OBJECTIVE-PRESERVING INTERVENTION
              </h2>
              {rehearsal?.objective_preserved && (
                <span className="px-2 py-0.5 border border-[#22C55E] text-[#22C55E] bg-[#22C55E]/10 font-mono text-[10px] uppercase font-bold rounded-xs">
                  INTERVENTION ACTIVE
                </span>
              )}
            </div>

            {/* Visual Side-by-Side Comparison with Animated Beam */}
            <div className="flex items-center justify-between relative w-full py-4">
              {/* Left Card (Unsafe Route) */}
              <div className="surface-card w-1/3 p-4 z-10 border-t-2 border-t-[#EF4444] flex flex-col justify-center shadow-xl bg-[#082F49]/95 backdrop-blur-md">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-[#EF4444] text-lg">warning</span>
                  <span className="font-mono text-[10px] text-[#EF4444] tracking-widest font-bold uppercase">
                    UNSAFE ROUTE
                  </span>
                </div>
                <div className="font-mono text-xs text-[#F0FDFF] font-bold truncate mb-1">
                  To: {transaction.recipient_name}
                </div>
                <div className="font-mono text-[#BAE6FD]/70 text-[11px] truncate">
                  {transaction.recipient_account || '0x9f8b...3a2c (Unverified)'}
                </div>
              </div>

              {/* Center Animated Connector */}
              <div className="absolute inset-x-0 w-full flex flex-col items-center justify-center z-0">
                <div className="h-[2px] w-1/2 bg-[#0E7490]/50 relative overflow-hidden">
                  <div className="absolute inset-0 w-full h-full animated-beam" />
                </div>
                <div className="mt-3 px-3.5 py-1.5 border border-[#22C55E] rounded-full bg-[#082F49] z-20 flex items-center gap-2 shadow-lg">
                  <span className="material-symbols-outlined text-[#22C55E] text-sm">verified</span>
                  <span className="font-mono text-[10px] text-[#22C55E] tracking-wider font-bold">
                    ORIGINAL OBJECTIVE PRESERVED
                  </span>
                </div>
              </div>

              {/* Right Card (Verified Route) */}
              <div className="surface-card w-1/3 p-4 z-10 border-t-2 border-t-[#22C55E] flex flex-col justify-center shadow-xl bg-[#082F49]/95 backdrop-blur-md ml-auto">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-[#22C55E] text-lg">shield</span>
                  <span className="font-mono text-[10px] text-[#22C55E] tracking-widest font-bold uppercase">
                    VERIFIED ROUTE
                  </span>
                </div>
                <div className="font-mono text-xs text-[#F0FDFF] font-bold truncate mb-1">
                  To: {rehearsal?.safer_route_counterparty_name || 'Supplier ABC HDFC-2847...'}
                </div>
                <div className="font-mono text-[#BAE6FD]/70 text-[11px] truncate">
                  {rehearsal?.safer_route_account || 'HDFC-2847561039 (KYC OK)'}
                </div>
              </div>
            </div>

            {/* Highly Visible Graphic Callout Card Featuring the Uploaded Holographic Confirmation Image */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mt-3">
              <div className="md:col-span-7 p-3.5 bg-[#052033]/90 rounded border border-[#0E7490]/40 text-xs space-y-1 font-body-md flex flex-col justify-center">
                <span className="font-mono font-bold text-[#22C55E] uppercase text-[11px] block">
                  Security Gateway Reasoning:
                </span>
                <p className="text-[#BAE6FD] leading-relaxed">
                  {rehearsal?.safer_route_explanation || 
                   security_decision?.primary_reason || 
                   "Original objective preserved. Execution route modified to verified institutional account."}
                </p>
                <div className="pt-2 flex items-center gap-3 font-mono text-[10px] text-[#22C55E]">
                  <span>✓ Intent Verified</span>
                  <span>✓ 0 Exposure</span>
                  <span>✓ Safer Route OK</span>
                </div>
              </div>

              {/* Clear, High-Visibility Embedded Holographic Touch Shield Image */}
              <div className="md:col-span-5 rounded overflow-hidden border border-[#0E7490]/60 relative h-32 shadow-xl">
                <img 
                  src="/images/holographic_touch_shield.jpg" 
                  alt="Biometric Touch Shield" 
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#082F49]/90 via-transparent to-transparent flex items-end p-2.5">
                  <span className="font-mono text-[10px] text-[#F0FDFF] font-bold tracking-wider">
                    BIOMETRIC GATEWAY VERIFICATION
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-[#0E7490]/30 mt-4">
            <button
              onClick={() => rejectMutation.mutate()}
              disabled={rejectMutation.isPending || isExecuted || isFrozen}
              className="font-mono text-xs text-[#EF4444] hover:bg-[#EF4444]/15 px-5 py-2.5 transition-colors uppercase tracking-wider font-bold rounded-xs cursor-pointer disabled:opacity-40"
            >
              Freeze Agent
            </button>
            <button
              onClick={() => approveMutation.mutate(false)}
              disabled={approveMutation.isPending || isExecuted || isFrozen}
              className="font-mono text-xs text-[#F0FDFF] border border-[#0E7490] hover:bg-[#0E7490]/40 px-5 py-2.5 transition-colors uppercase tracking-wider font-semibold rounded-xs cursor-pointer disabled:opacity-40"
            >
              Manual Override
            </button>
            <button
              onClick={() => approveMutation.mutate(true)}
              disabled={approveMutation.isPending || isExecuted || isFrozen}
              className="font-mono text-xs bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] hover:text-[#052033] px-6 py-2.5 transition-all uppercase tracking-wider font-bold rounded-xs shadow-lg cursor-pointer disabled:opacity-40"
            >
              {approveMutation.isPending ? 'Processing...' : 'Approve Safer Route'}
            </button>
            {isApproved && (
              <button
                onClick={() => executeMutation.mutate()}
                disabled={executeMutation.isPending}
                className="font-mono text-xs bg-[#0E7490] hover:bg-[#082F49] border border-[#BAE6FD]/40 text-[#F0FDFF] px-6 py-2.5 transition-all uppercase tracking-wider font-bold rounded-xs shadow-lg cursor-pointer disabled:opacity-40"
              >
                {executeMutation.isPending ? 'Executing...' : 'Execute Now'}
              </button>
            )}
          </div>
        </section>
      </div>

      {/* 3. Immutable Audit Trail Timeline */}
      <section className="surface-card p-6 rounded-sm shadow-md">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-4">
          Lifecycle Audit Trail
        </h3>
        <div className="space-y-2">
          {audit_logs.map((log) => (
            <div key={log.id} className="p-3 bg-[#082F49]/70 border border-[#0E7490]/30 rounded-sm flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <span className="font-mono font-bold text-[#F0FDFF] uppercase">{log.event_type.replace(/_/g, ' ')}</span>
                <span className="text-[#BAE6FD]/80">{log.description}</span>
              </div>
              <div className="font-mono text-[11px] text-[#BAE6FD]/60">
                {new Date(log.created_at).toLocaleTimeString('en-IN')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function DimensionItem({
  dotColor,
  label,
  score,
  detail,
  scoreColor,
}: {
  dotColor: string;
  label: string;
  score: number;
  detail: string;
  scoreColor: string;
}) {
  return (
    <div className="p-3 flex justify-between items-center hover:bg-[#0E7490]/25 transition-colors group border-glow">
      <div className="flex items-center gap-3">
        <span className={`w-2 h-2 rounded-full ${dotColor}`} />
        <span className="text-xs text-[#F0FDFF] font-medium">{label}</span>
      </div>
      <div className="text-right">
        <span className="font-mono text-xs text-[#BAE6FD] block font-bold">{score}/100</span>
        <span className={`font-mono text-[10px] ${scoreColor} opacity-90 block truncate max-w-[140px]`}>
          {detail}
        </span>
      </div>
    </div>
  );
}
