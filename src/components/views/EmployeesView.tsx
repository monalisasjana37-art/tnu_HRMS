import React, { useState, useEffect } from 'react';
import { employeeService } from '../../services/index.ts';

export const EmployeesView: React.FC = () => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [filterType, setFilterType] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedHistory, setSelectedHistory] = useState<any | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  useEffect(() => {
    async function load() {
      try {
        const [emps, depts] = await Promise.all([
          employeeService.getEmployees(),
          employeeService.getDepartments(),
        ]);
        setEmployees(emps || []);
        setDepartments(depts || []);
      } catch (err) {
        console.error('Failed to load employees:', err);
      }
    }
    load();
  }, []);

  const handleViewHistory = async (empId: string) => {
    setIsLoadingHistory(true);
    try {
      const data = await employeeService.getPerformanceHistory(empId);
      setSelectedHistory(data);
    } catch (err) {
      console.error('Failed to fetch employee performance history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const filtered = employees.filter((emp) => {
    const matchType = filterType === 'ALL' || emp.employeeType === filterType;
    const matchDept = selectedDept === 'ALL' || emp.departmentId === selectedDept || emp.departmentName === selectedDept;
    const matchStatus = selectedStatus === 'ALL' || emp.employmentStatus === selectedStatus;
    const matchSearch =
      !search ||
      emp.name?.toLowerCase().includes(search.toLowerCase()) ||
      emp.employeeCode?.toLowerCase().includes(search.toLowerCase()) ||
      emp.email?.toLowerCase().includes(search.toLowerCase()) ||
      emp.departmentName?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchDept && matchStatus && matchSearch;
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1c30]">University Employee Directory</h2>
          <p className="text-xs text-[#747686]">
            Academic faculty, administrative officers, and Group-D support staff dossiers (BG-16 Unified Performance History)
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#747686] text-base">
            search
          </span>
          <input
            type="text"
            placeholder="Search by code, name, email, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] text-[#0b1c30] font-medium outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name || d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] text-[#0b1c30] font-medium outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="PROBATION">Probation</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          {/* Employee Type Buttons */}
          <div className="flex gap-1">
            {['ALL', 'FACULTY', 'GROUP_D', 'GENERAL'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  filterType === type
                    ? 'bg-[#1d4ed8] text-white shadow-sm'
                    : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dce9ff]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b">
                <th className="py-3 px-4">Employee Code</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Tier</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Appraisal History (BG-16)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff4ff] text-[#0b1c30]">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-[#eff4ff]/40">
                  <td className="py-3 px-4 font-mono font-bold text-[#1d4ed8]">{emp.employeeCode}</td>
                  <td className="py-3 px-4 font-semibold">{emp.name}</td>
                  <td className="py-3 px-4 text-[#434655]">{emp.departmentName}</td>
                  <td className="py-3 px-4">{emp.designation}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-[#eff4ff] text-[10px] font-bold text-[#1d4ed8]">
                      {emp.employeeType}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {emp.employmentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleViewHistory(emp.id)}
                      className="px-3 py-1 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#1d4ed8] font-bold rounded text-[11px] transition-colors"
                    >
                      View Dossier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unified Employee Performance History Modal (BG-16) */}
      {selectedHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <h3 className="text-xl font-bold text-[#0b1c30]">
                  Performance Dossier — {selectedHistory.employee?.name}
                </h3>
                <p className="text-xs text-[#747686]">
                  {selectedHistory.employee?.employeeId} • {selectedHistory.employee?.designation} • {selectedHistory.employee?.departmentName}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-[#1d4ed8] font-bold text-[10px]">
                    DOJ: {new Date(selectedHistory.employee?.dateOfJoining).toLocaleDateString()}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    Probation: {selectedHistory.employee?.probationCompleted ? 'Completed' : 'Active'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold text-[10px]">
                    Type: {selectedHistory.employee?.employeeType}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedHistory(null)}
                className="text-[#747686] hover:text-[#0b1c30] p-1.5 rounded-lg hover:bg-gray-100"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* KRA / KPI History */}
            {selectedHistory.kras?.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-[#1d4ed8]">assignment</span>
                  Annual KRA / KPI Goals & Reviews ({selectedHistory.kras.length})
                </h4>
                <div className="space-y-2 text-xs">
                  {selectedHistory.kras.map((k: any) => (
                    <div key={k.id} className="p-3 bg-[#eff4ff]/50 rounded-xl border border-[#c4c5d7]/30 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[#0b1c30]">{k.title}</span>
                        <span className="px-2 py-0.5 rounded bg-white font-mono font-bold text-[#1d4ed8]">
                          {k.weightage}% Weight • {k.status}
                        </span>
                      </div>
                      {k.quarterlyReviews?.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 pt-1">
                          {k.quarterlyReviews.map((q: any) => (
                            <div key={q.id} className="bg-white p-2 rounded-lg border border-[#e5eeff] text-[11px]">
                              <span className="font-bold text-[#0b1c30]">{q.quarter}:</span>
                              <span className="ml-1 text-emerald-700 font-bold">{q.achievementPct}%</span>
                              <p className="text-[10px] text-[#747686]">Status: {q.status}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Faculty ECM PBAS Records */}
            {selectedHistory.facultyECMs?.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-[#1d4ed8]">school</span>
                  Faculty Evaluation Committee Meetings (ECM) & PBAS ({selectedHistory.facultyECMs.length})
                </h4>
                <div className="space-y-2 text-xs">
                  {selectedHistory.facultyECMs.map((e: any) => (
                    <div key={e.id} className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-[#0b1c30]">Cycle {e.academicYear} ECM</p>
                        <p className="text-[10px] text-[#747686]">Status: {e.status} • Score Sheet: {e.scoreSheet ? `${e.scoreSheet.totalScore} Pts` : 'Pending'}</p>
                      </div>
                      {e.evaluationMatrix && (
                        <div className="text-right">
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-bold rounded text-[10px]">
                            {e.evaluationMatrix.performanceCategory || 'Band A'}
                          </span>
                          <p className="text-[10px] font-mono text-[#747686] mt-0.5">Decision: {e.evaluationMatrix.managementDecision?.decision || 'Under Review'}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Group-D Monthly Appraisals */}
            {selectedHistory.groupDAppraisals?.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-[#1d4ed8]">fact_check</span>
                  Group-D Monthly Appraisals ({selectedHistory.groupDAppraisals.length} Records)
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                  {selectedHistory.groupDAppraisals.slice(0, 12).map((g: any) => (
                    <div key={g.id} className="p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[#0b1c30]">{g.month} {g.year}</span>
                        <span className="font-mono font-bold text-[#1d4ed8]">{g.percentage}%</span>
                      </div>
                      <p className="text-[10px] text-[#747686]">Score: {g.totalScore}/50 • {g.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Linked Performance Evidence Documents */}
            {selectedHistory.documents?.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-[#1d4ed8]">attach_file</span>
                  Linked Dossier Artifacts & Evidence ({selectedHistory.documents.length})
                </h4>
                <div className="space-y-1.5 text-xs">
                  {selectedHistory.documents.map((d: any) => (
                    <div key={d.id} className="p-2 bg-gray-50 rounded-lg border border-gray-100 flex justify-between items-center">
                      <span className="font-medium text-[#0b1c30]">{d.title}</span>
                      <span className="text-[10px] text-[#747686]">
                        {d.category} • {d.verificationStatus}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t">
              <button
                onClick={() => setSelectedHistory(null)}
                className="px-4 py-2 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] rounded-lg font-semibold text-xs transition-colors"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeesView;
