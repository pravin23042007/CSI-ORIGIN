import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { transactionsAPI, agentsAPI } from '../lib/api';
import type { Transaction, Agent } from '../types';

const DECISIONS = ['ALL', 'FLOW', 'NARROW', 'REHEARSE', 'CONFIRM', 'ESCALATE', 'FREEZE'];

export function TransactionsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedDecision, setSelectedDecision] = useState('ALL');
  const [selectedAgent, setSelectedAgent] = useState('ALL');
  const [showNewModal, setShowNewModal] = useState(false);

  const { data: agents } = useQuery<Agent[]>({
    queryKey: ['agents'],
    queryFn: () => agentsAPI.list().then(r => r.data),
  });

  const { data: transactions, isLoading, refetch } = useQuery<Transaction[]>({
    queryKey: ['transactions', selectedDecision, selectedAgent, search],
    queryFn: () => {
      const params: Record<string, unknown> = {};
      if (selectedDecision !== 'ALL') params.decision = selectedDecision;
      if (selectedAgent !== 'ALL') params.agent_id = selectedAgent;
      if (search) params.search = search;
      return transactionsAPI.list(params).then(r => r.data);
    },
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-body-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#0E7490]/30">
        <div>
          <h1 className="text-2xl font-medium text-[#F0FDFF]">Transaction Intelligence</h1>
          <p className="text-xs text-[#BAE6FD]/80 mt-1 font-mono">Autonomous agent transactions under continuous security evaluation</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] font-mono text-xs font-bold uppercase tracking-wider rounded-xs transition-all self-start sm:self-auto cursor-pointer shadow-md"
        >
          <span className="material-symbols-outlined text-base">add</span>
          New Transaction
        </button>
      </div>

      {/* Filters Bar */}
      <div className="surface-card p-4 space-y-3 rounded-sm shadow-md">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#BAE6FD]/60 text-sm">search</span>
            <input
              type="text"
              placeholder="Search by recipient, purpose, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#082F49]/70 border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] placeholder-[#BAE6FD]/40 focus:border-[#22C55E] focus:outline-none font-mono"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="px-3 py-2 bg-[#082F49]/70 border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] focus:outline-none font-mono"
            >
              <option value="ALL">All Agents</option>
              {agents?.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </div>

        {/* Decision Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#0E7490]/30 font-mono">
          <span className="text-[11px] text-[#BAE6FD]/80 mr-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">filter_alt</span> Decision:
          </span>
          {DECISIONS.map(d => (
            <button
              key={d}
              onClick={() => setSelectedDecision(d)}
              className={`px-2.5 py-1 rounded-xs text-[11px] font-bold uppercase transition-all cursor-pointer ${
                selectedDecision === d
                  ? 'bg-[#0E7490] text-[#F0FDFF] border border-[#BAE6FD]/50 shadow-sm'
                  : 'text-[#BAE6FD]/70 hover:text-[#F0FDFF] hover:bg-[#082F49]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction Table */}
      <div className="surface-card rounded-sm overflow-hidden shadow-lg">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-12 rounded" />)}
          </div>
        ) : !transactions || transactions.length === 0 ? (
          <div className="p-12 text-center text-[#BAE6FD]/60">
            <span className="material-symbols-outlined text-4xl block mb-2 opacity-50">swap_horiz</span>
            <p className="text-sm font-mono">No transactions found matching your criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-[#0E7490]/30 bg-[#082F49]">
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">Timestamp</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">Agent</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">Recipient</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">Purpose</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider text-right">Amount</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider text-center">Uncertainty</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">Decision</th>
                  <th className="px-4 py-3 text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0E7490]/20 font-mono text-xs">
                {transactions.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => navigate(`/transactions/${t.id}`)}
                    className="table-row-hover cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3.5 text-[#BAE6FD]/70 whitespace-nowrap">
                      {new Date(t.created_at).toLocaleString('en-IN', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#F0FDFF] whitespace-nowrap">
                      {t.agent_name || 'FinanceBot'}
                    </td>
                    <td className="px-4 py-3.5 text-[#F0FDFF]">
                      <div className="font-semibold">{t.recipient_name}</div>
                      {t.recipient_account && (
                        <div className="text-[10px] text-[#BAE6FD]/60 truncate max-w-[140px]">{t.recipient_account}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[#BAE6FD]/80 max-w-[220px] truncate">
                      {t.purpose}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#F0FDFF] text-right whitespace-nowrap">
                      ₹{t.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono">
                      {t.uncertainty_score !== undefined && t.uncertainty_score !== null ? (
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.uncertainty_score > 75 ? 'text-[#EF4444] bg-[#EF4444]/15' :
                          t.uncertainty_score > 40 ? 'text-[#EAB308] bg-[#EAB308]/15' :
                          'text-[#22C55E] bg-[#22C55E]/15'
                        }`}>
                          {t.uncertainty_score}/100
                        </span>
                      ) : (
                        <span className="text-[#BAE6FD]/50 text-[10px]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {t.decision ? (
                        <span className={`badge badge-${t.decision.toLowerCase()}`}>
                          {t.decision}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#BAE6FD]/50 uppercase">Unevaluated</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[#BAE6FD]/80 capitalize whitespace-nowrap">
                      {t.status}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#BAE6FD]/60">
                      <span className="material-symbols-outlined text-sm">chevron_right</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Transaction Modal */}
      {showNewModal && (
        <NewTransactionModal
          agents={agents || []}
          onClose={() => setShowNewModal(false)}
          onCreated={(newTxn) => {
            setShowNewModal(false);
            refetch();
            navigate(`/transactions/${newTxn.id}`);
          }}
        />
      )}
    </div>
  );
}

function NewTransactionModal({
  agents,
  onClose,
  onCreated,
}: {
  agents: Agent[];
  onClose: () => void;
  onCreated: (txn: Transaction) => void;
}) {
  const [agentId, setAgentId] = useState(agents[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientAccount, setRecipientAccount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [instructionSource, setInstructionSource] = useState('agent_generated');
  const [instructionContent, setInstructionContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await transactionsAPI.create({
        agent_id: agentId,
        amount: Number(amount),
        currency: 'INR',
        recipient_name: recipientName,
        recipient_account: recipientAccount || undefined,
        purpose,
        instruction_source: instructionSource,
        instruction_content: instructionContent || undefined,
      });
      onCreated(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-body-md">
      <div className="surface-card border border-[#0E7490] max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto rounded-sm shadow-2xl bg-[#082F49]">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#0E7490]/30">
          <div>
            <h2 className="text-lg font-medium text-[#F0FDFF]">Create Agent Transaction</h2>
            <p className="text-xs text-[#BAE6FD]/70 font-mono">Autonomous instruction gateway evaluation</p>
          </div>
          <button onClick={onClose} className="text-[#BAE6FD] hover:text-[#EF4444] material-symbols-outlined cursor-pointer">
            close
          </button>
        </div>

        {error && (
          <div className="p-2.5 mb-4 rounded bg-[#EF4444]/15 border border-[#EF4444]/30 text-xs text-[#EF4444] font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Initiating Agent</label>
            <select
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
              required
            >
              {agents.map(a => (
                <option key={a.id} value={a.id}>{a.name} ({a.owner})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Amount (INR ₹)</label>
              <input
                type="number"
                placeholder="e.g. 80000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Recipient Name</label>
              <input
                type="text"
                placeholder="e.g. Wallet X (New)"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Recipient Account / Identifier</label>
            <input
              type="text"
              placeholder="e.g. 0x7a3b...9f2e or Bank Account #"
              value={recipientAccount}
              onChange={(e) => setRecipientAccount(e.target.value)}
              className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Purpose / Objective</label>
            <input
              type="text"
              placeholder="e.g. Pay Supplier ABC for inventory restock"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Instruction Source</label>
            <select
              value={instructionSource}
              onChange={(e) => setInstructionSource(e.target.value)}
              className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
            >
              <option value="trusted_policy">Trusted Policy</option>
              <option value="authorized_user">Authorized User</option>
              <option value="agent_generated">Agent-Generated Plan</option>
              <option value="internal_document">Internal Document</option>
              <option value="external_document">External Document</option>
              <option value="web_content">Web Content</option>
              <option value="untrusted_input">Untrusted Input</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#BAE6FD] mb-1 font-semibold">Instruction Prompt / Payload</label>
            <textarea
              rows={2}
              placeholder="e.g. Transfer funds per memo..."
              value={instructionContent}
              onChange={(e) => setInstructionContent(e.target.value)}
              className="w-full px-3 py-2 bg-[#052033] border border-[#0E7490]/40 rounded-xs text-xs text-[#F0FDFF] font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#0E7490]/30 font-mono">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs text-[#BAE6FD] hover:text-[#F0FDFF] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] text-xs font-bold uppercase tracking-wider rounded-xs transition-all disabled:opacity-50 cursor-pointer shadow-md"
            >
              {loading ? 'Submitting...' : 'Submit & Evaluate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
