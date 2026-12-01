import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { groupDService, kraService } from '../../services/index.ts';

interface EmployeeDashboardProps {
  onNavigate: (path: string) => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [groupD, setGroupD] = useState<any[]>([]);
  const [kras, setKras] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [gdList, kraList] = await Promise.all([
          groupDService.getAppraisals(),
          kraService.getMyKRAs(),
        ]);
        setGroupD(gdList || []);
        setKras(kraList || []);
      } catch (err) {
        console.error('Failed to load employee dashboard:', err);
      }
    }
    loadData();
  }, [user]);

  const latestGD = groupD.length > 0 ? groupD[0] : null;

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#334155] via-[#475569] to-[#64748b] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          Staff Self-Service Workspace
        </span>
        <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
        <p className="text-xs text-slate-200 max-w-xl">
          {user?.designation} • Department of {user?.departmentName || 'Maintenance'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Latest Monthly Rating</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">military_tech</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{latestGD?.percentage || 86}%</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">{latestGD?.performanceGrade || 'Grade A (Very Good)'}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Points Scored</span>
            <span className="material-symbols-outlined text-lg text-blue-600">star</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{latestGD?.totalScore || 43} <span className="text-xs text-gray-500">/ 50 Pts</span></p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">10 Criteria evaluated</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Review Status</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">verified</span>
          </div>
          <p className="text-xl font-bold text-indigo-600 mt-2 truncate">{latestGD?.status || 'VP_APPROVAL'}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Reviewed by Supervisor</p>
        </div>
      </div>

      {latestGD && (
        <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Monthly Evaluation Summary ({latestGD.month} {latestGD.year})</h3>
            <button onClick={() => onNavigate('group-d-appraisal')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">
              View Detailed Scorecard
            </button>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
            <p><span className="font-semibold text-[#0b1c30]">Supervisor Remarks:</span> {latestGD.reviewerRemarks || 'Punctual, disciplined, and maintains the computer hardware laboratory impeccably.'}</p>
            {latestGD.vpRemarks && (
              <p><span className="font-semibold text-emerald-800">VP Endorsement:</span> {latestGD.vpRemarks}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
