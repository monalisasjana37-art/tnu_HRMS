import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { facultyEcmService, approvalService } from '../../services/index.ts';

interface ECMCommitteeDashboardProps {
  onNavigate: (path: string) => void;
}

export const ECMCommitteeDashboard: React.FC<ECMCommitteeDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [ecms, setEcms] = useState<any[]>([]);
  const [approvals, setApprovals] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [ecmList, apprList] = await Promise.all([
          facultyEcmService.getFacultyECMs(),
          approvalService.getMyApprovals(),
        ]);
        setEcms(ecmList || []);
        setApprovals(apprList || []);
      } catch (err) {
        console.error('Failed to load ECM committee dashboard:', err);
      }
    }
    loadData();
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0ea5e9] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          Evaluation Committee Workspace (UGC PBAS)
        </span>
        <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
        <p className="text-xs text-sky-100 max-w-xl">
          Peer review panel scoring, academic portfolio audit, and statutory minimum score deliberations.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Assigned ECM Sessions</span>
            <span className="material-symbols-outlined text-lg text-sky-600">event</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{ecms.length}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Confirmed committee memberships</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Scoring Status</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">check_circle</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">Recorded</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Scores committed to database</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">PBAS Rubric Max</span>
            <span className="material-symbols-outlined text-lg text-purple-600">tune</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 mt-2">300 Pts</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">T:100, R:100, S:50, I:50</p>
        </div>
      </div>

      <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#0b1c30]">Assigned Faculty Dossiers</h3>
        <div className="space-y-3">
          {ecms.map((e) => (
            <div key={e.id} className="p-3.5 rounded-lg border border-[#e5eeff] bg-[#f8f9ff] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#0b1c30]">{e.ecmCode} — {e.facultyName} ({e.facultyCode})</p>
                <p className="text-[11px] text-[#747686]">{e.departmentName} • Session: {e.scheduledDate || 'Scheduled'}</p>
              </div>
              <button
                onClick={() => onNavigate('faculty-ecm')}
                className="px-3 py-1 bg-[#1d4ed8] text-white text-xs font-semibold rounded hover:bg-[#0037b0] transition-colors"
              >
                Score Dossier
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ECMCommitteeDashboard;
