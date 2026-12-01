import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { facultyEcmService } from '../../services/index.ts';

interface ECMCoordinatorDashboardProps {
  onNavigate: (path: string) => void;
}

export const ECMCoordinatorDashboard: React.FC<ECMCoordinatorDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [ecms, setEcms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const list = await facultyEcmService.getFacultyECMs();
        setEcms(list || []);
      } catch (err) {
        console.error('Failed to load ECM coordinator dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const verifiedReadyToSchedule = ecms.filter(
    (e) => e.status === 'VERIFIED' || e.status === 'SELF_APPRAISAL_SUBMITTED'
  );
  const scheduledSessions = ecms.filter(
    (e) => e.status === 'SCHEDULED' || e.status === 'FACULTY_NOTIFIED' || e.status === 'IN_PROGRESS'
  );
  const completedSessions = ecms.filter(
    (e) => e.status === 'SCORE_SUBMITTED' || e.status === 'HR_REVIEW' || e.status === 'MATRIX_READY' || e.status === 'COMPLETED'
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#1e293b] via-[#334155] to-[#475569] text-white shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
            Office of the Registrar / ECM Secretariat Operations
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-medium">
            Active Cycle: 2026–27
          </span>
        </div>
        <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
        <p className="text-xs text-slate-200 max-w-2xl leading-relaxed">
          Manage statutory Faculty Evaluation Committee Meeting scheduling, panel assignments, evidentiary audit clearances, and hearing calendar logistics.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Ready for Scheduling</span>
            <span className="material-symbols-outlined text-lg text-amber-600">assignment_turned_in</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{verifiedReadyToSchedule.length}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">PBAS claims verified & awaiting slot</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Hearings</span>
            <span className="material-symbols-outlined text-lg text-sky-600">calendar_month</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{scheduledSessions.length}</p>
          <p className="text-[11px] text-sky-600 font-medium mt-1">Panels assigned & faculty notified</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed Hearings</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">verified</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{completedSessions.length}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">300-Pt rubrics ratified by panel</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Faculty Roster</span>
            <span className="material-symbols-outlined text-lg text-purple-600">groups</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 mt-2">{ecms.length}</p>
          <p className="text-[11px] text-[#434655] font-medium mt-1">Eligible candidates in active cycle</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Ready to Schedule Queue */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">schedule</span>
                <h3 className="text-sm font-bold text-[#0b1c30]">Verified Faculty Awaiting Meeting Slot</h3>
              </div>
              <button
                onClick={() => onNavigate('/faculty-ecm')}
                className="text-xs text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1"
              >
                View Full Roster <span className="material-symbols-outlined text-xs">arrow_forward</span>
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-[#747686]">Loading verified faculty queue...</div>
            ) : verifiedReadyToSchedule.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#747686] bg-[#f8f9ff] rounded-lg border border-dashed border-[#ccd9ee]">
                No faculty currently pending scheduling. All verified cases have assigned hearing dates.
              </div>
            ) : (
              <div className="space-y-3">
                {verifiedReadyToSchedule.map((ecm) => (
                  <div
                    key={ecm.id}
                    className="p-3.5 rounded-lg border border-[#e5eeff] bg-[#f8f9ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-sky-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0b1c30]">{ecm.ecmCode}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                          {ecm.status}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#434655] mt-0.5">
                        {ecm.facultyName} ({ecm.facultyCode}) — {ecm.departmentName}
                      </p>
                      <p className="text-[11px] text-[#747686] mt-0.5">
                        Designation: {ecm.designation || 'Faculty'} • Evidentiary claims audited
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onNavigate('/faculty-ecm')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-xs">event</span>
                        Assign Schedule
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Scheduled Sessions Roster */}
          <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sky-600">groups</span>
                <h3 className="text-sm font-bold text-[#0b1c30]">Scheduled Committee Hearings</h3>
              </div>
            </div>

            {scheduledSessions.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#747686] bg-[#f8f9ff] rounded-lg border border-dashed border-[#ccd9ee]">
                No hearings currently scheduled.
              </div>
            ) : (
              <div className="space-y-3">
                {scheduledSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-3.5 rounded-lg border border-[#e5eeff] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#0b1c30]">{session.ecmCode} — {session.facultyName}</p>
                      <p className="text-[11px] text-[#747686] mt-0.5">
                        Date: <span className="font-semibold text-slate-800">{session.scheduledDate || 'TBD'}</span> • Venue: Council Room / Hybrid Link
                      </p>
                      <p className="text-[11px] text-sky-600 font-medium mt-0.5">
                        Panel: 3 Committee Members Assigned • Faculty Notified
                      </p>
                    </div>
                    <button
                      onClick={() => onNavigate('/faculty-ecm')}
                      className="px-3 py-1.5 rounded-lg border border-sky-300 text-sky-700 text-xs font-medium hover:bg-sky-50 transition-colors"
                    >
                      Session Details
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Operations & Quick Shortcuts */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-[#0b1c30]">Secretariat Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('/faculty-ecm')}
                className="w-full text-left p-3 rounded-lg border border-[#e5eeff] hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-indigo-600 text-sm">event_available</span>
                  <div>
                    <p className="text-xs font-semibold text-[#0b1c30]">Schedule Hearing Session</p>
                    <p className="text-[10px] text-[#747686]">Assign date, hearing venue, and committee panel</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-xs text-[#747686]">chevron_right</span>
              </button>

              <button
                onClick={() => onNavigate('/faculty-ecm')}
                className="w-full text-left p-3 rounded-lg border border-[#e5eeff] hover:border-sky-300 hover:bg-sky-50/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-sky-600 text-sm">badge</span>
                  <div>
                    <p className="text-xs font-semibold text-[#0b1c30]">Committee Assignments</p>
                    <p className="text-[10px] text-[#747686]">Assign statutory external & internal peers</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-xs text-[#747686]">chevron_right</span>
              </button>

              <button
                onClick={() => onNavigate('/reports')}
                className="w-full text-left p-3 rounded-lg border border-[#e5eeff] hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-emerald-600 text-sm">analytics</span>
                  <div>
                    <p className="text-xs font-semibold text-[#0b1c30]">UGC PBAS Compliance Reports</p>
                    <p className="text-[10px] text-[#747686]">NAAC Criterion 6.3 and CAS eligibility analytics</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-xs text-[#747686]">chevron_right</span>
              </button>

              <button
                onClick={() => onNavigate('/notifications')}
                className="w-full text-left p-3 rounded-lg border border-[#e5eeff] hover:border-amber-300 hover:bg-amber-50/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-amber-600 text-sm">notifications</span>
                  <div>
                    <p className="text-xs font-semibold text-[#0b1c30]">Broadcast Notification</p>
                    <p className="text-[10px] text-[#747686]">Alert candidates and committee panel members</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-xs text-[#747686]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Operational Policy Guide */}
          <div className="p-5 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
            <h4 className="text-xs font-bold text-[#0b1c30] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-sky-600">info</span>
              UGC Regulation Standing Orders
            </h4>
            <p className="text-[11px] text-[#434655] leading-relaxed">
              Evaluation Committee meetings must include a minimum quorum of 3 registered members. All members score independently on a 300-point rubric before ratification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ECMCoordinatorDashboard;
