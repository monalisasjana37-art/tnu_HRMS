import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { kraService, notificationService } from '../../services/index.ts';

interface GeneralEmployeeDashboardProps {
  onNavigate: (path: string) => void;
}

export const GeneralEmployeeDashboard: React.FC<GeneralEmployeeDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [kras, setKras] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [kraList, notifs] = await Promise.all([
          kraService.getMyKRAs().catch(() => []),
          notificationService.getNotifications().catch(() => []),
        ]);
        setKras(kraList || []);
        setNotifications(notifs || []);
      } catch (err) {
        console.error('Failed to load general employee dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user]);

  // Dynamic greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const totalWeight = kras.reduce((acc, k) => acc + (k.weightage || 0), 0);
  const approvedCount = kras.filter((k) => k.status === 'APPROVED' || k.status === 'COMPLETED').length;
  const draftCount = kras.filter((k) => k.status === 'DRAFT').length;
  const returnedCount = kras.filter((k) => k.status === 'RETURNED').length;

  // Determine overall KRA status
  const overallKRAStatus =
    kras.length === 0
      ? 'NO_KRAS'
      : returnedCount > 0
      ? 'RETURNED'
      : draftCount > 0
      ? 'DRAFT'
      : approvedCount === kras.length
      ? 'APPROVED'
      : 'UNDER_REVIEW';

  // Compute action items
  const actionItems: { title: string; desc: string; buttonText: string; path: string; severity: 'high' | 'medium' | 'info' }[] = [];

  if (kras.length === 0) {
    actionItems.push({
      title: 'Define Initial KRA Goals',
      desc: 'You have not defined your key result areas for the active appraisal cycle.',
      buttonText: 'Create KRAs',
      path: '/kras',
      severity: 'high',
    });
  } else if (totalWeight !== 100) {
    actionItems.push({
      title: 'Complete 100% Weightage Allocation',
      desc: `Your assigned KRA weight is currently ${totalWeight}%. The statutory requirement is exactly 100%.`,
      buttonText: 'Adjust Weightage',
      path: '/kras',
      severity: 'high',
    });
  } else if (returnedCount > 0) {
    actionItems.push({
      title: 'Revise Returned KRA Items',
      desc: 'One or more of your KRA goals were returned for revision with reviewer remarks.',
      buttonText: 'Review Remarks & Resubmit',
      path: '/kras',
      severity: 'high',
    });
  } else if (draftCount > 0) {
    actionItems.push({
      title: 'Submit KRA Goals for Manager Endorsement',
      desc: 'Your draft goals are fully allocated (100%) and ready to be submitted for review.',
      buttonText: 'Submit Goals',
      path: '/kras',
      severity: 'medium',
    });
  } else if (overallKRAStatus === 'APPROVED') {
    actionItems.push({
      title: 'Quarterly Review In Progress',
      desc: 'Your KRA goals are locked. Track your quarterly achievements and milestone evidence.',
      buttonText: 'Open Quarterly Reviews',
      path: '/kras',
      severity: 'info',
    });
  }

  // Lifecycle progression stages
  const cycleStages = [
    { label: 'Goal Setting', status: overallKRAStatus === 'APPROVED' ? 'COMPLETED' : 'ACTIVE' },
    { label: 'Q1 Review', status: overallKRAStatus === 'APPROVED' ? 'ACTIVE' : 'UPCOMING' },
    { label: 'Q2 Review', status: 'UPCOMING' },
    { label: 'Q3 Review', status: 'UPCOMING' },
    { label: 'Q4 Review', status: 'UPCOMING' },
    { label: 'Annual Consolidation', status: 'UPCOMING' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Institutional Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-[#0b192c] via-[#112440] to-[#1d4ed8] text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-white text-[11px] font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-xs text-[#93c5fd]">verified</span>
            <span>General Employee Portal</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {greeting}, {user?.name}
          </h2>
          <p className="text-xs md:text-sm text-slate-200">
            {user?.designation} • Department of {user?.departmentName || 'Administration'}
          </p>
          <p className="text-[11px] text-slate-300">
            Employee Code: <span className="font-mono font-bold text-white">{user?.employeeId}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/kras')}
            className="px-4 py-2.5 bg-white text-[#1d4ed8] text-xs font-bold rounded-xl shadow-xs hover:bg-blue-50 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">flag</span>
            <span>My KRAs & Goals</span>
          </button>
        </div>
      </div>

      {/* KPI / Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Appraisal Cycle</span>
            <span className="material-symbols-outlined text-lg text-[#1d4ed8]">calendar_month</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2">2026–27</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Active Academic Cycle</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">KRA Weightage</span>
            <span className="material-symbols-outlined text-lg text-blue-600">pie_chart</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2">
            {totalWeight}% <span className="text-xs text-[#747686]">/ 100%</span>
          </p>
          <p className={`text-[11px] font-semibold mt-0.5 ${totalWeight === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
            {totalWeight === 100 ? 'Statutory 100% Complete' : `${100 - totalWeight}% Unallocated`}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">KRA Workflow Status</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">assignment_turned_in</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2 truncate">
            {overallKRAStatus}
          </p>
          <p className="text-[11px] text-[#545c72] font-semibold mt-0.5">
            {approvedCount} of {kras.length} approved
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Quarter</span>
            <span className="material-symbols-outlined text-lg text-purple-600">timelapse</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2">Quarter 1</p>
          <p className="text-[11px] text-purple-600 font-semibold mt-0.5">Milestone Tracking Open</p>
        </div>
      </div>

      {/* Performance Cycle Horizontal Timeline */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[#0b1c30]">Annual Performance Cycle</h3>
            <p className="text-xs text-[#747686]">Milestone lifecycle tracking from goal setting to annual consolidation</p>
          </div>
          <span className="text-[11px] font-mono font-bold text-[#1d4ed8] bg-[#eff4ff] px-2.5 py-1 rounded-lg border border-[#dce9ff]">
            AY 2026–27
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-2">
          {cycleStages.map((stg, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border flex flex-col justify-between text-center transition-all ${
                stg.status === 'COMPLETED'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : stg.status === 'ACTIVE'
                  ? 'bg-[#eff4ff] border-[#1d4ed8] text-[#1d4ed8] ring-1 ring-[#1d4ed8]/30 shadow-xs'
                  : 'bg-[#f8f9ff] border-[#e5eeff] text-[#747686]'
              }`}
            >
              <div className="flex justify-center mb-1.5">
                <span className="material-symbols-outlined text-base">
                  {stg.status === 'COMPLETED'
                    ? 'check_circle'
                    : stg.status === 'ACTIVE'
                    ? 'radio_button_checked'
                    : 'radio_button_unchecked'}
                </span>
              </div>
              <p className="text-xs font-bold truncate">{stg.label}</p>
              <span className="text-[10px] uppercase font-semibold mt-1 opacity-80">
                {stg.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Required Items */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-500 text-base">warning</span>
            <span>Action Required</span>
          </h3>
          <span className="text-xs font-semibold text-[#747686]">
            {actionItems.length} {actionItems.length === 1 ? 'task' : 'tasks'} pending
          </span>
        </div>

        {actionItems.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>All personal performance milestones are up to date!</span>
          </div>
        ) : (
          <div className="space-y-3">
            {actionItems.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#0b1c30]">{item.title}</h4>
                  <p className="text-xs text-[#545c72]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className="px-3.5 py-1.5 bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs font-bold rounded-lg shadow-xs transition-colors shrink-0 cursor-pointer self-start sm:self-auto"
                >
                  {item.buttonText}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Assigned KRA Overview */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">My KRA Goals & Targets</h3>
          <button
            type="button"
            onClick={() => onNavigate('/kras')}
            className="text-xs font-bold text-[#1d4ed8] hover:underline"
          >
            Manage Goals →
          </button>
        </div>

        {kras.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[#f8f9ff] border border-dashed border-[#dce9ff] text-xs text-[#747686]">
            No KRAs defined yet for the active cycle.
          </div>
        ) : (
          <div className="space-y-2.5">
            {kras.map((k) => (
              <div
                key={k.id}
                className="p-4 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1d4ed8]">{k.kraCode}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                      {k.weightage}% Weight
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {k.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#0b1c30]">{k.title}</p>
                  <p className="text-[11px] text-[#545c72]">KPI: {k.kpi} • Target: {k.target}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(`/kras/${k.id}`)}
                  className="px-3 py-1 bg-white border border-[#dce9ff] text-[#1d4ed8] hover:bg-[#eff4ff] text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Notifications Stream Preview */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-[#1d4ed8]">notifications</span>
            <span>Recent Notifications & Alerts</span>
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
                  {n.type === 'APPROVAL' ? 'verified' : n.type === 'ACTION_REQUIRED' ? 'warning' : 'info'}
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

export default GeneralEmployeeDashboard;
