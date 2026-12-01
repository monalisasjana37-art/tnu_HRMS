import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { approvalService, kraService } from '../../services/index.ts';

interface ReportingAuthorityDashboardProps {
  onNavigate: (path: string) => void;
}

export const ReportingAuthorityDashboard: React.FC<ReportingAuthorityDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<any[]>([]);
  const [kras, setKras] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [apprList, kraList] = await Promise.all([
          approvalService.getMyApprovals(),
          kraService.getKRAs(),
        ]);
        setApprovals(apprList || []);
        setKras(kraList || []);
      } catch (err) {
        console.error('Failed to load supervisor data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#1e40af] to-[#3b82f6] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          Reporting Authority / Supervisor Workspace
        </span>
        <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
        <p className="text-xs text-blue-100 max-w-xl">
          Supervisory oversight for direct reports: goal calibrations, quarterly target evaluations, and staff performance scoring.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Approvals</span>
            <span className="material-symbols-outlined text-lg text-amber-500">pending_actions</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{approvals.length}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Direct reports awaiting your sign-off</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Direct Subordinates</span>
            <span className="material-symbols-outlined text-lg text-blue-600">groups</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">6</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">All in active appraisal cycle</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Review Turnaround</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">timer</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">1.8 Days</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Well within 7-day institutional SLA</p>
        </div>
      </div>

      {/* Action Queue */}
      <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">Direct Report Review Queue</h3>
          <button onClick={() => onNavigate('my-approvals')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">
            View All Pending Actions
          </button>
        </div>
        <div className="divide-y divide-[#e5eeff]">
          {approvals.map((a) => (
            <div key={a.id} className="py-3 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#0b1c30]">{a.title}</p>
                <p className="text-[11px] text-[#747686]">
                  Candidate: {a.candidateName} ({a.candidateCode}) • Stage: {a.stage}
                </p>
              </div>
              <button
                onClick={() => onNavigate('my-approvals')}
                className="px-3 py-1 bg-[#1d4ed8] text-white text-xs font-semibold rounded hover:bg-[#0037b0] transition-colors"
              >
                Review
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReportingAuthorityDashboard;
