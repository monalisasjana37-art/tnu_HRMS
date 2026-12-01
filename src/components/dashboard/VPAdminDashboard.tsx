import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { approvalService, groupDService } from '../../services/index.ts';

interface VPAdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const VPAdminDashboard: React.FC<VPAdminDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<any[]>([]);
  const [groupD, setGroupD] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [apprList, gdList] = await Promise.all([
          approvalService.getMyApprovals(),
          groupDService.getAppraisals(),
        ]);
        setApprovals(apprList || []);
        setGroupD(gdList || []);
      } catch (err) {
        console.error('Failed to load VP dashboard:', err);
      }
    }
    loadData();
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#831843] via-[#9d174d] to-[#be185d] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          Office of the Vice President (Administration)
        </span>
        <h2 className="text-2xl font-bold">VP Administration & Campus Operations Portal</h2>
        <p className="text-xs text-pink-100 max-w-xl">
          Executive oversight for non-teaching, operational, estate maintenance, and technical laboratory support cadres.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Awaiting VP Endorsement</span>
            <span className="material-symbols-outlined text-lg text-amber-500">pending_actions</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{approvals.length}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Group-D monthly evaluations</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Operational Staff Total</span>
            <span className="material-symbols-outlined text-lg text-blue-600">engineering</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">64</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Across Maintenance, Security & Labs</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Discipline & Attendance Avg</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">verified</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">91.4%</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Swachh Campus SOPs met</p>
        </div>
      </div>

      {/* Approvals Table */}
      <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">Group-D Staff Monthly Endorsement Queue</h3>
          <button onClick={() => onNavigate('group-d-appraisal')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">
            View Group-D Records
          </button>
        </div>
        <div className="divide-y divide-[#e5eeff]">
          {approvals.map((a) => (
            <div key={a.id} className="py-3 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#0b1c30]">{a.title}</p>
                <p className="text-[11px] text-[#747686]">
                  Staff: {a.candidateName} ({a.candidateCode}) • Rating: {a.targetScore}
                </p>
              </div>
              <button
                onClick={() => onNavigate('my-approvals')}
                className="px-3 py-1 bg-[#1d4ed8] text-white text-xs font-semibold rounded hover:bg-[#0037b0] transition-colors"
              >
                Endorse
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VPAdminDashboard;
