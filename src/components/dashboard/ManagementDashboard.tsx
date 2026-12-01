import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { evaluationMatrixService, approvalService } from '../../services/index.ts';

interface ManagementDashboardProps {
  onNavigate: (path: string) => void;
}

export const ManagementDashboard: React.FC<ManagementDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [matrices, setMatrices] = useState<any[]>([]);
  const [approvals, setApprovals] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [matList, apprList] = await Promise.all([
          evaluationMatrixService.getMatrices(),
          approvalService.getMyApprovals(),
        ]);
        setMatrices(matList || []);
        setApprovals(apprList || []);
      } catch (err) {
        console.error('Failed to load management dashboard:', err);
      }
    }
    loadData();
  }, [user]);

  const approvedCount = matrices.filter((m) => m.status === 'APPROVED').length;

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#334155] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          Office of the Vice Chancellor & Governing Board
        </span>
        <h2 className="text-2xl font-bold">Executive Institutional Decision Portal</h2>
        <p className="text-xs text-slate-300 max-w-xl">
          Final performance appraisal approvals, merit increment authorization, and statutory academic audit compliance.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Sign-Off</span>
            <span className="material-symbols-outlined text-lg text-amber-500">pending_actions</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{approvals.length || 0}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Endorsed by Deans & HR</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Finalized Decisions</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">verified</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{approvedCount}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Committed to institutional registry</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Average Merit Award</span>
            <span className="material-symbols-outlined text-lg text-purple-600">military_tech</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 mt-2">10.0%</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Band A / Merit Tier 1</p>
        </div>
      </div>

      {/* Decision Table */}
      <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">Evaluation Matrices Awaiting Executive Sign-Off</h3>
          <button onClick={() => onNavigate('evaluation-matrix')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">
            View All Matrices
          </button>
        </div>
        <div className="divide-y divide-[#e5eeff]">
          {matrices.map((m) => (
            <div key={m.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#0b1c30]">{m.matrixCode} — {m.facultyName} ({m.facultyCode})</p>
                <p className="text-[11px] text-[#747686]">
                  Total PBAS: {m.totalScore}/300 • {m.performanceCategory} • Status: {m.status}
                </p>
                {m.deanRecommendation && (
                  <p className="text-[11px] text-blue-700 font-semibold mt-0.5">
                    Dean Recommendation: {m.deanRecommendation} ({m.deanRemarks})
                  </p>
                )}
              </div>
              <button
                onClick={() => onNavigate('evaluation-matrix')}
                className="px-3 py-1 bg-[#1d4ed8] text-white text-xs font-semibold rounded hover:bg-[#0037b0] transition-colors"
              >
                Sign Off
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManagementDashboard;
