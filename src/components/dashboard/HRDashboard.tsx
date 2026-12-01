import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { evaluationMatrixService, groupDService, employeeService } from '../../services/index.ts';

interface HRDashboardProps {
  onNavigate: (path: string) => void;
}

export const HRDashboard: React.FC<HRDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [matrices, setMatrices] = useState<any[]>([]);
  const [groupD, setGroupD] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHRData() {
      setIsLoading(true);
      try {
        const [matList, gdList, empList] = await Promise.all([
          evaluationMatrixService.getMatrices(),
          groupDService.getAppraisals(),
          employeeService.getEmployees(),
        ]);
        setMatrices(matList || []);
        setGroupD(gdList || []);
        setEmployees(empList || []);
      } catch (err) {
        console.error('Failed to load HR dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadHRData();
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#4338ca] via-[#4f46e5] to-[#6366f1] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          HR Operations & Institutional Compliance
        </span>
        <h2 className="text-2xl font-bold">HR Leadership Portal — Module III Registry</h2>
        <p className="text-xs text-indigo-100 max-w-xl">
          Appraisal cycle oversight, PBAS claim verification, Integration Outbox monitoring, and statutory UGC compliance tracking.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Active Employees</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">groups</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{employees.length || 240}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">100% indexed in local master</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Matrix Verification</span>
            <span className="material-symbols-outlined text-lg text-amber-500">fact_check</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{matrices.length || 1}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">UGC PBAS score sheet validated</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Group-D Returns</span>
            <span className="material-symbols-outlined text-lg text-blue-600">assignment</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{groupD.length || 1}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">September 2026 cycle logged</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Integration Outbox</span>
            <span className="material-symbols-outlined text-lg text-purple-600">outbox</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 mt-2">1 PENDING</p>
          <p className="text-[11px] text-amber-600 font-medium mt-1">Awaiting Core HR / Module I</p>
        </div>
      </div>

      {/* Operational Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#0b1c30]">Evaluation Matrices Awaiting Verification</h3>
          <div className="space-y-3">
            {matrices.map((m) => (
              <div key={m.id} className="p-3.5 rounded-lg border border-[#e5eeff] bg-[#f8f9ff] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#0b1c30]">{m.matrixCode} — {m.facultyName}</p>
                  <p className="text-[11px] text-[#747686]">{m.facultyCode} • Score: {m.totalScore}/300 ({m.performanceCategory})</p>
                </div>
                <button
                  onClick={() => onNavigate('evaluation-matrix')}
                  className="px-3 py-1 bg-[#1d4ed8] text-white text-xs font-semibold rounded hover:bg-[#0037b0] transition-colors"
                >
                  Verify
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-[#0b1c30]">Appraisal Cycle Policy Enforcement</h3>
          <div className="space-y-2 text-xs text-[#434655]">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-medium">Faculty Self-Appraisal Window:</span>
              <span className="font-bold text-[#0b1c30]">7 Working Days</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-medium">Group-D Monthly Due Date:</span>
              <span className="font-bold text-[#0b1c30]">7th of following month (Grace: 10th)</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-medium">Required KRA Total Weightage:</span>
              <span className="font-bold text-emerald-700">100.0% (5%–30% per KRA)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;
