import React, { useEffect, useState } from 'react';
import { workflowService } from '../../services/index.ts';

interface ApprovalHistoryProps {
  module: string;
  recordId?: string;
  title?: string;
}

export const ApprovalHistory: React.FC<ApprovalHistoryProps> = ({
  module,
  recordId,
  title = 'Approval & Workflow History',
}) => {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!recordId) {
      setItems([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    workflowService
      .getHistory(module, recordId)
      .then((data) => {
        if (isMounted) {
          setItems(data || []);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.warn('Failed to load workflow history:', err);
          setError('Unable to load workflow history.');
          setItems([]);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [module, recordId]);

  if (!recordId) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#e5eeff] p-5 md:p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#eff4ff]">
        <div>
          <h3 className="font-bold text-sm md:text-base text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#1d4ed8] text-xl">history</span>
            <span>{title}</span>
          </h3>
          <p className="text-[11px] text-[#747686]">
            Immutable, cryptographically timestamped audit trail of institutional state transitions
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#eff4ff] text-[#1d4ed8] text-[10px] font-bold uppercase tracking-wider">
          {module}
        </span>
      </div>

      {isLoading ? (
        <div className="py-6 flex items-center justify-center text-xs text-[#747686] gap-2">
          <span className="material-symbols-outlined text-base animate-spin text-[#1d4ed8]">sync</span>
          <span>Loading workflow history…</span>
        </div>
      ) : error ? (
        <p className="text-xs text-amber-700 py-2">{error}</p>
      ) : items.length === 0 ? (
        <div className="p-6 text-center text-xs text-[#747686] bg-[#f8f9ff] rounded-xl border border-dashed border-[#dce9ff]">
          No workflow transition records found for this dossier.
        </div>
      ) : (
        <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#e5eeff]">
          {items.map((x, idx) => {
            const actorName = x.actor?.employee?.name || x.actor?.email || 'System / Auto-Transition';
            const actorRole = x.actorRole || x.actor?.role || 'SYSTEM';
            const actorCode = x.actor?.employee?.employeeId;

            return (
              <div key={x.id || idx} className="relative pl-7 group">
                <div className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#1d4ed8] group-hover:scale-110 transition-transform"></div>
                <div className="bg-[#f8f9ff] hover:bg-[#eff4ff]/60 border border-[#e5eeff] rounded-xl p-3.5 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#0b1c30]">{x.action}</span>
                      <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-[#dce9ff] text-[#1d4ed8]">
                        {actorRole}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#747686] font-mono">
                      {new Date(x.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-xs text-[#434655]">
                    <span className="px-1.5 py-0.5 rounded bg-white border border-[#c4c5d7]/50 font-semibold text-[11px]">
                      {x.fromState || x.previousState || '—'}
                    </span>
                    <span className="material-symbols-outlined text-xs text-[#747686]">arrow_forward</span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-[#1d4ed8]/40 text-[#1d4ed8] font-bold text-[11px]">
                      {x.toState || x.newState || '—'}
                    </span>
                  </div>

                  {actorName && (
                    <p className="text-[11px] text-[#747686] mt-1.5 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">person</span>
                      <span>
                        {actorName} {actorCode ? `(${actorCode})` : ''}
                      </span>
                    </p>
                  )}

                  {x.remarks && (
                    <div className="mt-2 text-xs bg-white rounded-lg p-2.5 border border-[#e5eeff] text-[#0b1c30]">
                      <span className="text-[10px] font-bold uppercase text-[#747686] block">Remarks / Reason:</span>
                      <p className="mt-0.5 italic">{x.remarks}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
