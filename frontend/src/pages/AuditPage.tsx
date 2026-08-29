import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditAPI } from '../lib/api';
import type { AuditLog } from '../types';

export function AuditPage() {
  const [filterMode, setFilterMode] = useState<string>('ALL');

  const { data: logs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ['audit', filterMode],
    queryFn: () => {
      const params: Record<string, unknown> = {};
      if (filterMode !== 'ALL') params.event_type = filterMode;
      return auditAPI.list(params).then(r => r.data);
    },
  });

  return (
    <div className="max-w-7xl mx-auto font-body-md">
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4 pb-2">
        <div>
          <h1 className="font-mono text-2xl text-[#e4e2e3] mb-1 font-bold tracking-tight">
            AUDIT_LEDGER
          </h1>
          <p className="font-mono text-xs text-[#8f9096] opacity-80">
            Immutable transaction and decision log.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2">
          {['ALL', 'TRANSACTIONS', 'DECISIONS', 'REHEARSALS'].map((f) => (
            <button
              key={f}
              onClick={() => setFilterMode(f === 'ALL' ? 'ALL' : f === 'TRANSACTIONS' ? 'transaction_created' : f === 'DECISIONS' ? 'decision_made' : 'rehearsal_performed')}
              className={`px-4 py-1.5 border rounded-sm font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                (filterMode === 'ALL' && f === 'ALL') || (filterMode === 'transaction_created' && f === 'TRANSACTIONS') || (filterMode === 'decision_made' && f === 'DECISIONS') || (filterMode === 'rehearsal_performed' && f === 'REHEARSALS')
                  ? 'bg-[#151D2B] border-[#4A7FBF] text-[#86d6b5]'
                  : 'bg-[#0B1220] border-[#1E293B] text-[#8f9096] hover:bg-[#1A2436] hover:border-[#28354A]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table Container */}
      <div className="bg-[#151D2B] rounded-sm border border-[#1E293B] overflow-hidden shadow-lg">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-10 rounded" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#1E293B] bg-[#0B1220]">
                  <th className="py-3 px-4 font-mono text-xs text-[#c5c6cc] font-semibold tracking-wider uppercase">
                    TIME (UTC)
                  </th>
                  <th className="py-3 px-4 font-mono text-xs text-[#c5c6cc] font-semibold tracking-wider uppercase">
                    EVENT ID / TYPE
                  </th>
                  <th className="py-3 px-4 font-mono text-xs text-[#c5c6cc] font-semibold tracking-wider uppercase">
                    ACTOR
                  </th>
                  <th className="py-3 px-4 font-mono text-xs text-[#c5c6cc] font-semibold tracking-wider uppercase">
                    DECISION / STATUS
                  </th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs text-[#e4e2e3] divide-y divide-[#1E293B]">
                {logs?.map((log) => (
                  <tr
                    key={log.id}
                    className="table-row-hover transition-colors border-l-2 border-transparent"
                  >
                    <td className="py-3 px-4 text-[#5D6880] whitespace-nowrap">
                      {new Date(log.created_at).toISOString().replace('.000', '')}
                    </td>
                    <td className="py-3 px-4 text-[#e4e2e3] font-medium">
                      <div>{log.id.slice(0, 14).toUpperCase()}</div>
                      <div className="text-[10px] text-[#8f9096] uppercase">{log.event_type.replace(/_/g, ' ')}</div>
                    </td>
                    <td className="py-3 px-4 text-[#8f9096]">
                      {log.actor_type === 'user' ? 'Operator' : log.actor_type === 'agent' ? 'FinanceBot' : 'System_Daemon'}
                    </td>
                    <td className="py-3 px-4">
                      {log.decision ? (
                        <span className={`inline-block px-2 py-0.5 border rounded-sm text-[10px] uppercase font-bold ${
                          log.decision === 'FREEZE' ? 'border-[#A95757] text-[#A95757]' :
                          log.decision === 'FLOW' ? 'border-[#3F8F72] text-[#3F8F72]' :
                          'border-[#86d6b5] text-[#86d6b5]'
                        }`}>
                          {log.decision}
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 border border-[#86d6b5] text-[#86d6b5] rounded-sm text-[10px] uppercase font-bold">
                          EXECUTED
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="bg-[#0B1220] border-t border-[#1E293B] py-3 px-4 flex justify-between items-center text-xs font-mono">
          <span className="text-[#8f9096] text-[11px]">
            ROWS 1-{logs?.length || 0} OF {logs?.length || 0} LOGGED
          </span>
          <div className="flex gap-2 text-[#8f9096]">
            <button className="material-symbols-outlined text-lg hover:text-[#e4e2e3] cursor-pointer">
              chevron_left
            </button>
            <button className="material-symbols-outlined text-lg hover:text-[#e4e2e3] cursor-pointer">
              chevron_right
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
