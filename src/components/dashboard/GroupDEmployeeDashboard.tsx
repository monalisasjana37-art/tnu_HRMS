import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { groupDService, notificationService } from '../../services/index.ts';

interface GroupDEmployeeDashboardProps {
  onNavigate: (path: string) => void;
}

export const GroupDEmployeeDashboard: React.FC<GroupDEmployeeDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [appraisals, setAppraisals] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [records, notifs] = await Promise.all([
          groupDService.getAppraisals().catch(() => []),
          notificationService.getNotifications().catch(() => []),
        ]);
        setAppraisals(records || []);
        setNotifications(notifs || []);
      } catch (err) {
        console.error('Failed to load Group-D employee dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user]);

  // Sort appraisals by year, month descending
  const sortedAppraisals = [...appraisals].sort((a, b) => (b.year || 0) - (a.year || 0));
  const latestAppraisal = sortedAppraisals.length > 0 ? sortedAppraisals[0] : null;

  // Real-time Day 7 / Day 10 Grace calculations
  const now = new Date();
  const currentDay = now.getDate();
  const currentMonthName = now.toLocaleString('default', { month: 'long' });
  const currentYear = now.getFullYear();

  let deadlineStatus = 'OPEN';
  let deadlineMessage = `Standard Submission Window open through the 7th of ${currentMonthName}.`;
  if (currentDay > 10) {
    deadlineStatus = 'POST_GRACE';
    deadlineMessage = `Statutory cutoff elapsed. Exception authorization required past the 10th.`;
  } else if (currentDay > 7) {
    deadlineStatus = 'GRACE_PERIOD';
    deadlineMessage = `Statutory Grace Window active (Days 8–10). Closes on the 10th.`;
  }

  // Monthly 4-Stage Workflow Progress
  const stages = [
    { label: 'Reporting Authority Evaluation', key: 'SUBMITTED' },
    { label: 'HOD Endorsement', key: 'HOD_REVIEW' },
    { label: 'VP Administration Review', key: 'VP_APPROVAL' },
    { label: 'HR Finalization', key: 'COMPLETED' },
  ];

  const getStageStatus = (stageKey: string) => {
    if (!latestAppraisal) return 'PENDING';
    const st = latestAppraisal.status;
    if (st === 'COMPLETED') return 'COMPLETED';
    if (stageKey === 'SUBMITTED') return 'COMPLETED';
    if (stageKey === 'HOD_REVIEW') {
      if (st === 'HOD_REVIEW') return 'ACTIVE';
      if (st === 'VP_APPROVAL' || st === 'HR_REVIEW' || st === 'COMPLETED') return 'COMPLETED';
      return 'PENDING';
    }
    if (stageKey === 'VP_APPROVAL') {
      if (st === 'VP_APPROVAL') return 'ACTIVE';
      if (st === 'HR_REVIEW' || st === 'COMPLETED') return 'COMPLETED';
      return 'PENDING';
    }
    if (stageKey === 'COMPLETED') {
      if (st === 'COMPLETED') return 'COMPLETED';
      if (st === 'HR_REVIEW') return 'ACTIVE';
      return 'PENDING';
    }
    return 'PENDING';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-[#1b2b44] via-[#213554] to-[#1e3a8a] text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-white text-[11px] font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-xs text-[#93c5fd]">badge</span>
            <span>Support Staff Portal (Group-D)</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}
          </h2>
          <p className="text-xs md:text-sm text-slate-200">
            {user?.designation} • Department of {user?.departmentName || 'Maintenance'}
          </p>
          <p className="text-[11px] text-slate-300">
            Staff ID: <span className="font-mono font-bold text-white">{user?.employeeId}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/group-d')}
            className="px-4 py-2.5 bg-white text-[#1d4ed8] text-xs font-bold rounded-xl shadow-xs hover:bg-blue-50 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">assignment</span>
            <span>View Full Scorecards</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Evaluation Cycle</span>
            <span className="material-symbols-outlined text-lg text-[#1d4ed8]">calendar_month</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2">
            {currentMonthName} {currentYear}
          </p>
          <p className="text-[11px] text-[#545c72] font-semibold mt-0.5">Monthly Cycle</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Latest Score</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">military_tech</span>
          </div>
          <p className="text-xl font-extrabold text-emerald-600 mt-2">
            {latestAppraisal?.totalScore !== undefined ? `${latestAppraisal.totalScore} / 50` : 'Pending'}
          </p>
          <p className="text-[11px] text-[#545c72] font-semibold mt-0.5">
            {latestAppraisal?.percentage !== undefined ? `${latestAppraisal.percentage}% • ${latestAppraisal.performanceGrade || 'Distinction'}` : 'Evaluation in progress'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Review Stage</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">verified</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2 truncate">
            {latestAppraisal?.status || 'AWAITING_REVIEW'}
          </p>
          <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">
            {latestAppraisal?.status === 'COMPLETED' ? 'Finalized by HR' : 'Under Supervisory Review'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Statutory Window</span>
            <span className="material-symbols-outlined text-lg text-amber-500">alarm</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2">
            Day {currentDay} of Month
          </p>
          <p className={`text-[11px] font-semibold mt-0.5 ${deadlineStatus === 'GRACE_PERIOD' ? 'text-amber-600' : deadlineStatus === 'POST_GRACE' ? 'text-red-600' : 'text-emerald-600'}`}>
            {deadlineStatus === 'GRACE_PERIOD' ? 'Grace Window (Days 8-10)' : deadlineStatus === 'POST_GRACE' ? 'Post-Grace Cutoff' : 'Standard Window (Days 1-7)'}
          </p>
        </div>
      </div>

      {/* Monthly Appraisal Workflow Progress */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[#0b1c30]">
              Monthly Governance Progress ({latestAppraisal ? `${latestAppraisal.month} ${latestAppraisal.year}` : `${currentMonthName} ${currentYear}`})
            </h3>
            <p className="text-xs text-[#747686]">
              Statutory 4-tier supervisory workflow conforming with university administrative policy
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#eff4ff] text-[#1d4ed8] border border-[#dce9ff]">
            10 Standard Criteria
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {stages.map((stg, idx) => {
            const status = getStageStatus(stg.key);
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                  status === 'COMPLETED'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : status === 'ACTIVE'
                    ? 'bg-[#eff4ff] border-[#1d4ed8] text-[#1d4ed8] ring-1 ring-[#1d4ed8]/30 shadow-xs'
                    : 'bg-[#f8f9ff] border-[#e5eeff] text-[#747686]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold opacity-60">0{idx + 1}</span>
                  <span className="material-symbols-outlined text-base">
                    {status === 'COMPLETED'
                      ? 'check_circle'
                      : status === 'ACTIVE'
                      ? 'radio_button_checked'
                      : 'schedule'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold">{stg.label}</h4>
                  <span className="text-[10px] uppercase font-semibold mt-1 inline-block opacity-80">
                    {status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Statutory Deadline & Grace Notice Banner */}
      <div className="p-4 rounded-xl border border-blue-100 bg-[#eff4ff] flex items-start gap-3 text-xs">
        <span className="material-symbols-outlined text-[#1d4ed8] text-lg mt-0.5 shrink-0">info</span>
        <div className="space-y-0.5">
          <p className="font-bold text-[#0b1c30]">Institutional Monthly Evaluation SLA Policy</p>
          <p className="text-[#434655]">{deadlineMessage}</p>
        </div>
      </div>

      {/* Monthly Scorecards History */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">Completed Monthly Appraisals & Scorecards</h3>
          <span className="text-xs font-semibold text-[#747686]">
            {sortedAppraisals.length} {sortedAppraisals.length === 1 ? 'record' : 'records'} recorded
          </span>
        </div>

        {sortedAppraisals.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[#f8f9ff] border border-dashed border-[#dce9ff] text-xs text-[#747686]">
            No monthly evaluations recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#e5eeff] text-[#747686] uppercase text-[10px] font-bold">
                  <th className="py-2.5 px-3">Month / Year</th>
                  <th className="py-2.5 px-3">Score</th>
                  <th className="py-2.5 px-3">Percentage</th>
                  <th className="py-2.5 px-3">Grade</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff4ff]">
                {sortedAppraisals.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f8f9ff] transition-colors">
                    <td className="py-3 px-3 font-bold text-[#0b1c30]">
                      {r.month} {r.year}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#1d4ed8]">
                      {r.totalScore !== undefined ? `${r.totalScore} / 50` : '—'}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#434655]">
                      {r.percentage !== undefined ? `${r.percentage}%` : '—'}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {r.performanceGrade || 'Grade A'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-mono text-[11px] font-semibold text-[#545c72]">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/group-d/${r.id}`)}
                        className="text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
                      >
                        View Scorecard →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notifications Stream */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-[#1d4ed8]">notifications</span>
            <span>Recent Alerts & Communications</span>
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('/notifications')}
            className="text-xs font-bold text-[#1d4ed8] hover:underline"
          >
            View All ({notifications.length}) →
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#747686]">No recent notifications.</div>
        ) : (
          <div className="space-y-2">
            {notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-xl border border-[#eff4ff] bg-[#f8f9ff] flex items-start gap-3"
              >
                <span className="material-symbols-outlined text-base text-[#1d4ed8] mt-0.5">
                  notifications
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#0b1c30] truncate">{n.title}</p>
                    <span className="text-[10px] text-[#747686] shrink-0 font-medium">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#545c72] line-clamp-1">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupDEmployeeDashboard;
