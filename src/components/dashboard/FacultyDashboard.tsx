import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { kraService, facultyEcmService, notificationService } from '../../services/index.ts';

interface FacultyDashboardProps {
  onNavigate: (path: string) => void;
}

export const FacultyDashboard: React.FC<FacultyDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [kras, setKras] = useState<any[]>([]);
  const [ecmRecord, setEcmRecord] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadFacultyData() {
      setIsLoading(true);
      try {
        const [kraList, ecmList, notifs] = await Promise.all([
          kraService.getMyKRAs().catch(() => []),
          facultyEcmService.getFacultyECMs().catch(() => []),
          notificationService.getNotifications().catch(() => []),
        ]);
        setKras(kraList || []);
        if (Array.isArray(ecmList) && ecmList.length > 0) {
          setEcmRecord(ecmList[0]);
        }
        setNotifications(notifs || []);
      } catch (err) {
        console.error('Failed to load faculty dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadFacultyData();
  }, [user]);

  const totalKRAWeight = kras.reduce((acc, k) => acc + (k.weightage || 0), 0);
  const approvedKRAWeight = kras
    .filter((k) => k.status === 'APPROVED' || k.status === 'COMPLETED')
    .reduce((acc, k) => acc + (k.weightage || 0), 0);

  // 10-Stage Faculty Appraisal Pipeline Progression
  const ecmStages = [
    { label: 'Eligibility', key: 'ELIGIBLE' },
    { label: 'Self-Appraisal', key: 'SELF_APPRAISAL_SUBMITTED' },
    { label: 'Evidence Audit', key: 'VERIFIED' },
    { label: 'Defense Scheduling', key: 'SCHEDULED' },
    { label: 'Faculty Notified', key: 'FACULTY_NOTIFIED' },
    { label: 'Committee Session', key: 'IN_PROGRESS' },
    { label: 'Scores Submitted', key: 'SCORE_SUBMITTED' },
    { label: 'HR Compliance', key: 'HR_REVIEW' },
    { label: 'Evaluation Matrix', key: 'MATRIX_GENERATED' },
    { label: 'Management Decision', key: 'COMPLETED' },
  ];

  const getStageStatus = (stageIdx: number) => {
    if (!ecmRecord) return stageIdx === 0 ? 'ACTIVE' : 'PENDING';
    const statusMap: Record<string, number> = {
      ELIGIBLE: 0,
      SELF_APPRAISAL_DRAFT: 0,
      SELF_APPRAISAL_SUBMITTED: 1,
      UNDER_VERIFICATION: 2,
      VERIFIED: 2,
      SCHEDULED: 3,
      FACULTY_NOTIFIED: 4,
      IN_PROGRESS: 5,
      SCORE_SUBMITTED: 6,
      HR_REVIEW: 7,
      MATRIX_GENERATED: 8,
      COMPLETED: 9,
    };
    const currentIdx = statusMap[ecmRecord.status] ?? 0;
    if (stageIdx < currentIdx) return 'COMPLETED';
    if (stageIdx === currentIdx) return 'ACTIVE';
    return 'PENDING';
  };

  // Compute Faculty Action Items
  const actionItems: { title: string; desc: string; buttonText: string; path: string }[] = [];

  if (ecmRecord) {
    if (ecmRecord.status === 'ELIGIBLE' || ecmRecord.status === 'SELF_APPRAISAL_DRAFT') {
      actionItems.push({
        title: 'Complete UGC PBAS Self-Appraisal',
        desc: 'Your ECM appraisal docket is open. Complete your self-appraisal claims and score calculation.',
        buttonText: 'Open Self-Appraisal',
        path: `/faculty-ecm/${ecmRecord.id}`,
      });
    }
    if (ecmRecord.verificationStatus === 'CORRECTION_REQUIRED') {
      actionItems.push({
        title: 'Evidence Correction Required',
        desc: 'The assigned auditor flagged one or more supporting documents. Please upload revised evidence.',
        buttonText: 'Update Evidence',
        path: `/faculty-ecm/${ecmRecord.id}`,
      });
    }
    if (ecmRecord.status === 'FACULTY_NOTIFIED') {
      actionItems.push({
        title: 'Review Scheduled Defense Summons',
        desc: `Defense scheduled for ${ecmRecord.scheduledDate || 'Upcoming'} at ${ecmRecord.scheduledTime || 'TBD'} in ${ecmRecord.venue || 'Central Admin'}.`,
        buttonText: 'View Summons Details',
        path: `/faculty-ecm/${ecmRecord.id}`,
      });
    }
  }

  if (totalKRAWeight < 100) {
    actionItems.push({
      title: 'Complete KRA Weightage (Currently ' + totalKRAWeight + '%)',
      desc: 'Annual faculty KRA goals must total exactly 100% across teaching, research, and institutional development.',
      buttonText: 'Manage KRAs',
      path: '/kras',
    });
  }

  return (
    <div className="space-y-6">
      {/* Welcome Faculty Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-[#0b192c] via-[#1e3a8a] to-[#2563eb] text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-white text-[11px] font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-xs text-[#93c5fd]">school</span>
            <span>Academic Faculty Workspace</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}
          </h2>
          <p className="text-xs md:text-sm text-blue-100">
            {user?.designation} • Department of {user?.departmentName || 'Computer Science & Engineering'}
          </p>
          <p className="text-[11px] text-blue-200">
            Faculty ID: <span className="font-mono font-bold text-white">{user?.employeeId}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/kras')}
            className="px-4 py-2.5 bg-white text-[#1d4ed8] text-xs font-bold rounded-xl shadow-xs hover:bg-blue-50 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">flag</span>
            <span>My Goals & KRAs</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/faculty-ecm')}
            className="px-4 py-2.5 bg-blue-900/60 border border-white/20 text-white text-xs font-bold rounded-xl shadow-xs hover:bg-blue-900 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">school</span>
            <span>My ECM Docket</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">KRA Weightage Allocation</span>
            <span className="material-symbols-outlined text-lg text-blue-600">pie_chart</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2">
            {totalKRAWeight}% <span className="text-xs text-[#747686]">/ 100%</span>
          </p>
          <p className={`text-[11px] font-semibold mt-0.5 ${totalKRAWeight === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
            {totalKRAWeight === 100 ? '100% Fully Distributed' : `${100 - totalKRAWeight}% Pending Allocation`}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Approved Goal Weight</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">verified</span>
          </div>
          <p className="text-xl font-extrabold text-emerald-600 mt-2">
            {approvedKRAWeight}%
          </p>
          <p className="text-[11px] text-[#545c72] font-semibold mt-0.5">
            Verified by Reporting Authority
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Faculty ECM Docket</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">assignment</span>
          </div>
          <p className="text-xl font-extrabold text-[#0b1c30] mt-2 truncate">
            {ecmRecord?.status || 'NOT_INITIATED'}
          </p>
          <p className="text-[11px] text-[#545c72] font-semibold mt-0.5">
            {ecmRecord ? `Docket: ${ecmRecord.ecmCode}` : 'Awaiting Docket Initiation'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-[11px] font-bold uppercase tracking-wider">UGC PBAS Score Awarded</span>
            <span className="material-symbols-outlined text-lg text-purple-600">workspace_premium</span>
          </div>
          <p className="text-xl font-extrabold text-purple-600 mt-2">
            {ecmRecord?.totalScore !== undefined ? `${ecmRecord.totalScore} / 300` : 'Pending'}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
            {ecmRecord?.totalScore !== undefined ? 'Committee Evaluation Finalized' : 'Scores Awaiting Committee Session'}
          </p>
        </div>
      </div>

      {/* 10-Stage Faculty Appraisal Progression Timeline */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[#0b1c30]">UGC PBAS & Faculty ECM 10-Stage Pipeline</h3>
            <p className="text-xs text-[#747686]">
              Statutory progression governing Faculty career advancement and appraisal defense
            </p>
          </div>
          {ecmRecord && (
            <span className="font-mono text-xs font-bold text-[#1d4ed8] bg-[#eff4ff] px-2.5 py-1 rounded-lg border border-[#dce9ff]">
              {ecmRecord.ecmCode}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 pt-2">
          {ecmStages.map((stg, idx) => {
            const status = getStageStatus(idx);
            return (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border flex flex-col justify-between text-center transition-all ${
                  status === 'COMPLETED'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : status === 'ACTIVE'
                    ? 'bg-[#eff4ff] border-[#1d4ed8] text-[#1d4ed8] ring-1 ring-[#1d4ed8]/30 shadow-xs'
                    : 'bg-[#f8f9ff] border-[#e5eeff] text-[#94a3b8]'
                }`}
              >
                <div className="flex justify-center mb-1">
                  <span className="material-symbols-outlined text-sm">
                    {status === 'COMPLETED'
                      ? 'check_circle'
                      : status === 'ACTIVE'
                      ? 'radio_button_checked'
                      : 'radio_button_unchecked'}
                  </span>
                </div>
                <p className="text-[10px] font-bold leading-tight line-clamp-2">{stg.label}</p>
                <span className="text-[8px] font-mono uppercase mt-1 opacity-70">
                  Step {idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Required Items */}
      {actionItems.length > 0 && (
        <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500 text-base">warning</span>
              <span>Faculty Action Items</span>
            </h3>
            <span className="text-xs font-semibold text-[#747686]">
              {actionItems.length} required
            </span>
          </div>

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
        </div>
      )}

      {/* Defense Session Information (if scheduled) */}
      {ecmRecord && ecmRecord.scheduledDate && (
        <div className="p-5 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-600 text-base">event</span>
            <span>Evaluation Committee Defense Hearing</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#eff4ff] border border-[#dce9ff]">
              <span className="text-[#545c72] block text-[11px] font-medium">Hearing Date</span>
              <span className="font-bold text-[#0b1c30] text-sm mt-0.5 block">{ecmRecord.scheduledDate}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#eff4ff] border border-[#dce9ff]">
              <span className="text-[#545c72] block text-[11px] font-medium">Session Time</span>
              <span className="font-bold text-[#0b1c30] text-sm mt-0.5 block">{ecmRecord.scheduledTime || '11:00 AM – 01:30 PM'}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#eff4ff] border border-[#dce9ff]">
              <span className="text-[#545c72] block text-[11px] font-medium">Venue</span>
              <span className="font-bold text-[#0b1c30] text-sm mt-0.5 block">{ecmRecord.venue || 'Central Admin Block'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Assigned KRAs & Academic Targets */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30]">Assigned KRAs & Academic Goals</h3>
          <button
            type="button"
            onClick={() => onNavigate('/kras')}
            className="text-xs font-bold text-[#1d4ed8] hover:underline"
          >
            Manage All KRAs →
          </button>
        </div>

        {kras.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[#f8f9ff] border border-dashed border-[#dce9ff] text-xs text-[#747686]">
            No KRAs assigned yet.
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

      {/* Notifications Stream */}
      <div className="p-6 rounded-2xl bg-white border border-[#e5eeff] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-[#1d4ed8]">notifications</span>
            <span>Faculty Notices & Communications</span>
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

export default FacultyDashboard;
