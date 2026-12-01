import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { evaluationMatrixService, approvalService } from '../../services/index.ts';

interface DeanDashboardProps {
  onNavigate: (path: string) => void;
}

export const DeanDashboard: React.FC<DeanDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [matrices, setMatrices] = useState<any[]>([]);
  const [deanScopes, setDeanScopes] = useState<any[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDeanData() {
      setIsLoading(true);
      try {
        const [matrixRes, apprRes] = await Promise.all([
          evaluationMatrixService.getMatrices(),
          approvalService.getMyApprovals(),
        ]);
        setMatrices(matrixRes || []);
        setPendingApprovals(apprRes || []);

        // Load Dean Scopes from auth context or fetch
        if ((user as any)?.deanScopes) {
          setDeanScopes((user as any).deanScopes);
        } else {
          // Default fallback for School of Engineering & Technology
          setDeanScopes([
            { schoolName: 'School of Engineering & Technology', department: { departmentCode: 'CSE', departmentName: 'Computer Science & Engineering' } },
            { schoolName: 'School of Engineering & Technology', department: { departmentCode: 'ECE', departmentName: 'Electronics & Communication Engineering' } },
          ]);
        }
      } catch (err) {
        console.error('Failed to load Dean dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDeanData();
  }, [user]);

  const pendingDeanCount = matrices.filter(
    (m) => m.status === 'SENT_TO_DEAN' || m.status === 'VERIFIED'
  ).length;

  const endorsedCount = matrices.filter(
    (m) => m.status === 'DEAN_RECOMMENDED' || m.status === 'APPROVED'
  ).length;

  return (
    <div className="space-y-6">
      {/* Dean School Scope Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#172554] via-[#1e3a8a] to-[#1e40af] text-white shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-[11px] font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse"></span>
              School Dean Academic Oversight
            </div>
            <h2 className="text-2xl font-bold">Dean Academic Dashboard</h2>
            <p className="text-xs text-blue-100 max-w-xl">
              Academic leadership, peer appraisal governance, and promotion recommendations for schools and departments under your charter.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('evaluation-matrix')}
              className="px-4 py-2 bg-white text-[#1e3a8a] text-xs font-bold rounded-lg shadow-sm hover:bg-blue-50 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">fact_check</span>
              <span>Review School Matrices ({pendingDeanCount})</span>
            </button>
          </div>
        </div>

        {/* Assigned School Scope Badges */}
        <div className="pt-3 border-t border-blue-400/20 flex flex-wrap items-center gap-3">
          <span className="text-[11px] font-medium text-blue-200">Designated School Scope:</span>
          <span className="px-2.5 py-1 rounded-md bg-white/10 text-white text-xs font-semibold border border-white/20">
            School of Engineering & Technology (SET)
          </span>
          <span className="text-[11px] text-blue-300">Constituent Departments:</span>
          <span className="px-2 py-0.5 rounded bg-blue-900/60 text-blue-200 text-[11px] font-mono border border-blue-400/30">
            CSE
          </span>
          <span className="px-2 py-0.5 rounded bg-blue-900/60 text-blue-200 text-[11px] font-mono border border-blue-400/30">
            ECE
          </span>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Assigned School Faculty</span>
            <span className="material-symbols-outlined text-lg text-blue-600">groups</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">48</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Across 2 Engineering Departments</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Awaiting Dean Recommendation</span>
            <span className="material-symbols-outlined text-lg text-amber-500">pending_actions</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{pendingDeanCount || 1}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Requires Dean signature before Management</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Dean Endorsed</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">verified</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{endorsedCount || 1}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Forwarded to Vice Chancellor & Board</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">School Avg PBAS Score</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">trending_up</span>
          </div>
          <p className="text-2xl font-bold text-indigo-600 mt-2">222.0 <span className="text-xs text-gray-500">/ 300</span></p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">+6.4% improvement over last AY</p>
        </div>
      </div>

      {/* School Department Comparison & Pending Dossiers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Dossiers in Dean Scope */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0b1c30]">School Faculty Appraisal Matrices</h3>
              <p className="text-xs text-[#747686]">Dossiers in School of Engineering & Technology pending review</p>
            </div>
            <button
              onClick={() => onNavigate('evaluation-matrix')}
              className="text-xs font-semibold text-[#1d4ed8] hover:underline"
            >
              View Full Matrix
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9ff] text-[#434655] border-y border-[#e5eeff]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Faculty Candidate</th>
                  <th className="py-2.5 px-3 font-semibold">Dept</th>
                  <th className="py-2.5 px-3 font-semibold">Total Score</th>
                  <th className="py-2.5 px-3 font-semibold">UGC PBAS Band</th>
                  <th className="py-2.5 px-3 font-semibold">Dean Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5eeff]">
                {matrices.slice(0, 4).map((m) => (
                  <tr key={m.id} className="hover:bg-[#f8f9ff]/50">
                    <td className="py-3 px-3 font-medium text-[#0b1c30]">
                      <div className="font-bold">{m.facultyName}</div>
                      <div className="text-[10px] text-[#747686]">{m.facultyCode} • {m.designation}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#1d4ed8]">
                      {m.departmentCode || 'CSE'}
                    </td>
                    <td className="py-3 px-3 font-bold text-[#0b1c30]">
                      {m.totalScore} / 300
                    </td>
                    <td className="py-3 px-3 text-[#434655]">
                      {m.performanceCategory}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        m.status === 'DEAN_RECOMMENDED' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onNavigate('evaluation-matrix')}
                        className="px-2.5 py-1 bg-[#1d4ed8] text-white text-[11px] font-semibold rounded hover:bg-[#0037b0] transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Department Benchmarks within School */}
        <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#0b1c30]">School Department Benchmarks</h3>
            <p className="text-xs text-[#747686]">Academic performance comparison</p>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Computer Science & Engg (CSE)</span>
                <span className="text-[#1d4ed8]">88% PBAS Avg</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#1d4ed8] rounded-full" style={{ width: '88%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Electronics & Comm. Engg (ECE)</span>
                <span className="text-indigo-600">82% PBAS Avg</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: '82%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Information Technology (IT)</span>
                <span className="text-cyan-600">80% PBAS Avg</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-600 rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#e5eeff] text-xs text-[#747686] space-y-2">
            <p className="font-semibold text-[#0b1c30]">Dean School Mandate:</p>
            <p>
              Under UGC 2018 regulations, Dean oversight ensures inter-departmental parity before submission to the Vice Chancellor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeanDashboard;
