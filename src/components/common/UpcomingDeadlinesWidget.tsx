import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { workflowService } from '../../services/index.ts';

interface DeadlineItem {
  id: string;
  title: string;
  module: string;
  dueDate: string | Date;
  graceDate?: string | Date;
  status: 'OPEN' | 'UPCOMING' | 'GRACE_PERIOD' | 'DUE_SOON' | 'OVERDUE' | 'LOCKED';
  link?: string;
}

export const UpcomingDeadlinesWidget: React.FC<{ limit?: number }> = ({ limit = 4 }) => {
  const navigate = useNavigate();
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    workflowService
      .getDeadlines()
      .then((data) => {
        if (isMounted) {
          setDeadlines(data || []);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch deadlines:', err);
        if (isMounted) setDeadlines([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OVERDUE':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-[#bb0112] border border-red-200 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#bb0112]"></span>
            <span>Overdue</span>
          </span>
        );
      case 'GRACE_PERIOD':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
            <span>Grace Period (Day 8–10)</span>
          </span>
        );
      case 'LOCKED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 border border-gray-200">
            Locked
          </span>
        );
      case 'UPCOMING':
      case 'OPEN':
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Active / Open
          </span>
        );
    }
  };

  const displayed = deadlines.slice(0, limit);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#e5eeff] p-5 md:p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#eff4ff]">
        <div>
          <h3 className="font-bold text-sm md:text-base text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#1d4ed8] text-xl">event_upcoming</span>
            <span>Upcoming Institutional Deadlines</span>
          </h3>
          <p className="text-[11px] text-[#747686]">
            Cycle cutoff milestones, quarterly review windows, and scheduled ECM defense dates
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#eff4ff] text-[#1d4ed8] text-xs font-bold">
          {deadlines.length} Active
        </span>
      </div>

      {isLoading ? (
        <div className="py-6 flex items-center justify-center text-xs text-[#747686] gap-2">
          <span className="material-symbols-outlined text-base animate-spin text-[#1d4ed8]">sync</span>
          <span>Loading deadline schedules…</span>
        </div>
      ) : displayed.length === 0 ? (
        <div className="p-6 text-center text-xs text-[#747686] bg-[#f8f9ff] rounded-xl border border-dashed border-[#dce9ff]">
          No imminent deadlines recorded for the current active cycle.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayed.map((d) => (
            <div
              key={d.id}
              onClick={() => d.link && navigate(d.link)}
              className={`p-3.5 rounded-xl border transition-all ${
                d.link ? 'cursor-pointer hover:border-[#1d4ed8] hover:shadow-sm' : ''
              } bg-[#f8f9ff] border-[#e5eeff] flex flex-col justify-between gap-2`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold text-[#1d4ed8] uppercase tracking-wider">
                    {d.module}
                  </span>
                  {getStatusBadge(d.status)}
                </div>
                <h4 className="text-xs font-bold text-[#0b1c30] mt-1">{d.title}</h4>
              </div>

              <div className="pt-2 border-t border-[#e5eeff] flex items-center justify-between text-[11px] text-[#747686]">
                <span className="flex items-center gap-1 font-mono">
                  <span className="material-symbols-outlined text-xs">calendar_today</span>
                  <span>{new Date(d.dueDate).toLocaleDateString()}</span>
                </span>
                {d.link && (
                  <span className="text-[#1d4ed8] font-bold text-[10px] flex items-center gap-0.5">
                    <span>Open</span>
                    <span className="material-symbols-outlined text-xs">arrow_forward</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
