import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { securityAPI } from '../lib/api';
import type { SecurityEvent } from '../types';

export function SecurityEventsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const { data: events, isLoading } = useQuery<SecurityEvent[]>({
    queryKey: ['security_events', severityFilter],
    queryFn: () => {
      const params: Record<string, unknown> = {};
      if (severityFilter !== 'ALL') params.severity = severityFilter.toLowerCase();
      return securityAPI.events(params).then(r => r.data);
    },
  });

  const ackMutation = useMutation({
    mutationFn: (id: string) => securityAPI.acknowledge(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['security_events'] }),
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-body-md">
      <div className="pb-2 border-b border-[#0E7490]/30">
        <h1 className="text-2xl font-medium text-[#F0FDFF]">Security Incident Center</h1>
        <p className="text-xs text-[#BAE6FD]/80 mt-1 font-mono">Real-time alerts, prompt injection detections, and autonomy restriction triggers</p>
      </div>

      {/* Filter Tabs */}
      <div className="surface-card p-3 rounded-sm flex gap-2 font-mono shadow-md">
        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(s => (
          <button
            key={s}
            onClick={() => setSeverityFilter(s)}
            className={`px-3 py-1 rounded-xs text-xs font-bold uppercase transition-all cursor-pointer ${
              severityFilter === s
                ? 'bg-[#0E7490] text-[#F0FDFF] border border-[#BAE6FD]/50 shadow-sm'
                : 'text-[#BAE6FD]/70 hover:text-[#F0FDFF] hover:bg-[#082F49]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Events List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-24 rounded-sm" />)}
        </div>
      ) : !events || events.length === 0 ? (
        <div className="p-12 text-center text-[#BAE6FD]/60 font-mono text-xs">
          No security events logged matching filter.
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className={`surface-card p-5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all shadow-md ${
                event.severity === 'critical' ? 'border-[#EF4444]/60 bg-[#082F49]/90' : 'border-[#0E7490]/40'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-2.5 rounded-sm border ${
                  event.severity === 'critical' ? 'bg-[#EF4444]/20 border-[#EF4444]/40 text-[#EF4444]' :
                  event.severity === 'high' ? 'bg-[#EAB308]/20 border-[#EAB308]/40 text-[#EAB308]' :
                  'bg-[#082F49] border-[#0E7490]/40 text-[#BAE6FD]'
                }`}>
                  <span className="material-symbols-outlined text-lg">warning</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${
                      event.severity === 'critical' ? 'badge-freeze' :
                      event.severity === 'high' ? 'badge-escalate' : 'badge-rehearse'
                    }`}>
                      {event.severity}
                    </span>
                    <span className="text-[10px] text-[#BAE6FD]/70 font-mono uppercase">
                      {event.event_type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] text-[#BAE6FD]/60 font-mono">
                      {new Date(event.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#F0FDFF]">{event.title}</h3>
                  <p className="text-xs text-[#BAE6FD]/80 mt-1 leading-relaxed max-w-3xl">{event.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center font-mono">
                {event.transaction_id && (
                  <button
                    onClick={() => navigate(`/transactions/${event.transaction_id}`)}
                    className="px-3 py-1.5 bg-[#0E7490]/40 hover:bg-[#0E7490] text-[#F0FDFF] border border-[#BAE6FD]/30 rounded-xs text-xs transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    Investigate →
                  </button>
                )}
                {event.status === 'active' && (
                  <button
                    onClick={() => ackMutation.mutate(event.id)}
                    disabled={ackMutation.isPending}
                    className="px-3 py-1.5 bg-[#22C55E]/20 hover:bg-[#22C55E]/30 text-[#22C55E] border border-[#22C55E]/40 rounded-xs text-xs font-bold transition-colors cursor-pointer"
                  >
                    Acknowledge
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
