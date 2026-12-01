import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { approvalService, exceptionService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface ApprovalsViewProps {
  onNavigate?: (path: string) => void;
}

export const ApprovalsView: React.FC<ApprovalsViewProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'APPROVALS' | 'EXCEPTIONS'>('APPROVALS');
  const [approvals, setApprovals] = useState<any[]>([]);
  const [exceptionsData, setExceptionsData] = useState<{ summary: any; items: any[] }>({
    summary: { totalExceptions: 0 },
    items: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  async function loadData() {
    setIsLoading(true);
    try {
      const [apprData, excData] = await Promise.all([
        approvalService.getMyApprovals(),
        exceptionService.getExceptions().catch(() => ({ summary: {}, items: [] })),
      ]);
      setApprovals(apprData || []);
      setExceptionsData(excData || { summary: {}, items: [] });
    } catch (err) {
      console.error('Failed to load approvals or exceptions:', err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleAction = (item: any) => {
    let targetPath = '/dashboard';
    if (item.type === 'KRA') {
      targetPath = `/kras/${item.id}`;
    } else if (item.type === 'QUARTERLY') {
      targetPath = `/kras/${item.id}/quarterly/${item.quarter || 'Q1'}`;
    } else if (item.type === 'GROUP_D') {
      targetPath = `/group-d/${item.id}`;
    } else if (item.type === 'ECM') {
      targetPath = `/faculty-ecm/${item.id}`;
    } else if (item.type === 'MATRIX') {
      targetPath = `/evaluation-matrix/${item.id}`;
    }

    navigate(targetPath);
    if (onNavigate) {
      onNavigate(targetPath);
    }
  };

  const handleResolveException = (link: string) => {
    navigate(link);
    if (onNavigate) onNavigate(link);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1c30]">My Approvals & Action Desk</h2>
          <p className="text-xs text-[#747686]">
            Centralized queue of dossiers, pending reviews, and exception escalations for:{' '}
            <strong className="text-[#1d4ed8]">{user?.role}</strong> ({user?.name})
          </p>
        </div>
        <button
          onClick={loadData}
          className="px-3 py-1.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-xs font-semibold text-[#0b1c30] rounded-lg shadow-sm flex items-center gap-1.5 self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-sm">refresh</span>
          <span>Refresh Desk</span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-[#e5eeff] pb-3 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('APPROVALS')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'APPROVALS'
              ? 'bg-[#1d4ed8] text-white shadow-sm'
              : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dce9ff]'
          }`}
        >
          <span>Pending Dossiers & Approvals</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'APPROVALS' ? 'bg-white/20 text-white' : 'bg-[#c4c5d7]/30 text-[#0b1c30]'}`}>
            {approvals.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('EXCEPTIONS')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'EXCEPTIONS'
              ? 'bg-[#bb0112] text-white shadow-sm'
              : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dce9ff]'
          }`}
        >
          <span>Exceptions & Action Required (BG-20)</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'EXCEPTIONS' ? 'bg-white/20 text-white' : 'bg-red-100 text-[#bb0112]'}`}>
            {exceptionsData.items?.length || 0}
          </span>
        </button>
      </div>

      {activeTab === 'APPROVALS' ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 bg-[#eff4ff] flex justify-between items-center text-xs">
            <span className="font-bold text-[#0b1c30]">Active Review Queue ({approvals.length})</span>
            <span className="text-[#747686]">Prioritized by statutory review cutoff</span>
          </div>

          {approvals.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#747686]">
              No pending approvals currently assigned to your role ({user?.role}).
            </div>
          ) : (
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white text-[#434655] font-semibold border-b">
                    <th className="py-3 px-4">Subject & Module</th>
                    <th className="py-3 px-4">Candidate / Staff</th>
                    <th className="py-3 px-4">Current Workflow Stage</th>
                    <th className="py-3 px-4">Target Score</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ff] text-[#0b1c30]">
                  {approvals.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#eff4ff]/40">
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#0b1c30]">{item.title}</p>
                        <span className="text-[10px] text-[#1d4ed8] font-semibold">{item.module}</span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold">{item.candidateName}</p>
                        <span className="text-[10px] text-[#747686]">{item.candidateCode}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-[#eff4ff] font-semibold text-[#434655]">
                          {item.stage}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#1d4ed8]">{item.targetScore}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#bb0112] font-bold text-[10px]">
                          {item.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleAction(item)}
                          className="px-3 py-1 bg-[#1d4ed8] text-white rounded text-[11px] font-semibold hover:bg-[#0037b0] transition-colors"
                        >
                          Review & Action
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Centralized Exception Management (BG-20) */
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-[#e5eeff]">
              <p className="text-[11px] font-bold text-[#747686]">Overdue KRA Setups</p>
              <p className="text-xl font-black text-[#bb0112] mt-1">{exceptionsData.summary?.overdueKRAs || 0}</p>
              <span className="text-[10px] text-[#747686]">30-Day Window Exceeded</span>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-[#e5eeff]">
              <p className="text-[11px] font-bold text-[#747686]">Quarterly Reviews Overdue</p>
              <p className="text-xl font-black text-amber-600 mt-1">{exceptionsData.summary?.overdueQuarterly || 0}</p>
              <span className="text-[10px] text-[#747686]">Cutoff Date Passed</span>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-[#e5eeff]">
              <p className="text-[11px] font-bold text-[#747686]">Group-D Pending / Late</p>
              <p className="text-xl font-black text-[#1d4ed8] mt-1">{exceptionsData.summary?.pendingGroupD || 0}</p>
              <span className="text-[10px] text-[#747686]">Day 10 Grace / Cutoff</span>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-[#e5eeff]">
              <p className="text-[11px] font-bold text-[#747686]">Verification Discrepancies</p>
              <p className="text-xl font-black text-purple-600 mt-1">{exceptionsData.summary?.verificationDiscrepancies || 0}</p>
              <span className="text-[10px] text-[#747686]">Evidence Corrections</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 bg-red-50/50 flex justify-between items-center text-xs border-b border-red-100">
              <span className="font-bold text-[#bb0112] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">warning</span>
                Institutional Exception Escalations ({exceptionsData.items?.length || 0})
              </span>
              <span className="text-[#747686]">Direct Resolution Available</span>
            </div>

            {exceptionsData.items?.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#747686]">
                No operational exceptions detected in your jurisdiction. All workflows on track.
              </div>
            ) : (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white text-[#434655] font-semibold border-b">
                      <th className="py-3 px-4">Exception Description</th>
                      <th className="py-3 px-4">Staff Member & Dept</th>
                      <th className="py-3 px-4">Exception Type</th>
                      <th className="py-3 px-4">Severity</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Direct Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff] text-[#0b1c30]">
                    {exceptionsData.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-red-50/20">
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#0b1c30]">{item.title}</p>
                          <span className="text-[10px] text-[#747686]">{item.type}</span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold">{item.employeeName}</p>
                          <span className="text-[10px] text-[#747686]">{item.employeeCode} • {item.department}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[10px]">
                            {item.issueType}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              item.urgency === 'CRITICAL'
                                ? 'bg-red-100 text-[#bb0112]'
                                : item.urgency === 'HIGH'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-[#1d4ed8]'
                            }`}
                          >
                            {item.urgency}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#434655]">{item.status}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleResolveException(item.link)}
                            className="px-3 py-1 bg-[#bb0112] text-white rounded text-[11px] font-semibold hover:bg-red-800 transition-colors"
                          >
                            Resolve Exception
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalsView;
