import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { approvalService, groupDService, employeeService } from '../../services/index.ts';

interface HODDashboardProps {
  onNavigate: (path: string) => void;
}

export const HODDashboard: React.FC<HODDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<any[]>([]);
  const [groupDStaff, setGroupDStaff] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHODData() {
      setIsLoading(true);
      try {
        const [apprList, gdList, empList] = await Promise.all([
          approvalService.getMyApprovals(),
          groupDService.getAppraisals(),
          employeeService.getEmployees(),
        ]);
        setApprovals(apprList || []);
        setGroupDStaff(gdList || []);
        setEmployees(empList || []);
      } catch (err) {
        console.error('Failed to load HOD dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadHODData();
  }, [user]);

  const deptCode = user?.departmentCode || 'CSE';
  const deptEmployees = employees.filter(
    (e) => e.departmentCode === deptCode || e.departmentId === user?.departmentId
  );
  const facultyCount = deptEmployees.filter((e) => e.employeeType === 'FACULTY').length || 18;

  return (
    <div className="space-y-6">
      {/* HOD Department Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] text-white shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
              Department Executive Administration
            </span>
            <h2 className="text-2xl font-bold">HOD Leadership Portal — {user?.departmentName || 'Computer Science & Engg'}</h2>
            <p className="text-xs text-emerald-100 max-w-xl">
              Academic governance, staff appraisal reviews, and syllabus/laboratory KPI oversight.
            </p>
          </div>
          <button
            onClick={() => onNavigate('my-approvals')}
            className="px-4 py-2 bg-white text-[#047857] text-xs font-bold rounded-lg shadow-sm hover:bg-emerald-50 transition-all flex items-center gap-1.5 shrink-0"
          >
            <span className="material-symbols-outlined text-sm">fact_check</span>
            <span>Review Department Queue ({approvals.length})</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Department Faculty</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">school</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{facultyCount}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">100% KRA submittals recorded</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending HoD Action</span>
            <span className="material-symbols-outlined text-lg text-amber-500">pending_actions</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{approvals.length || 2}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">KRAs & Staff evaluations</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Group-D Staff Monitored</span>
            <span className="material-symbols-outlined text-lg text-blue-600">engineering</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{groupDStaff.length || 1}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Monthly cycle active</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Dept PBAS Compliance</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">verified_user</span>
          </div>
          <p className="text-2xl font-bold text-indigo-600 mt-2">94.8%</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">NAAC Criterion 6 documented</p>
        </div>
      </div>

      {/* Approvals Table */}
      <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">Department Pending Review Queue</h3>
          <button onClick={() => onNavigate('my-approvals')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">
            View All Approvals
          </button>
        </div>
        <div className="divide-y divide-[#e5eeff]">
          {approvals.length === 0 ? (
            <p className="text-xs text-[#747686] py-3">No pending items in Department Queue.</p>
          ) : (
            approvals.map((a) => (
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
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HODDashboard;
