import React from 'react';

export type WorkflowType = 'KRA' | 'GROUP_D' | 'ECM' | 'MATRIX';

interface TimelineStep {
  id: string;
  label: string;
  sublabel?: string;
  statuses: string[];
}

const WORKFLOW_STEPS: Record<WorkflowType, TimelineStep[]> = {
  KRA: [
    { id: 'draft', label: 'Draft', sublabel: 'Goal Setting', statuses: ['DRAFT'] },
    { id: 'submitted', label: 'Submitted', sublabel: 'Staff Submission', statuses: ['SUBMITTED'] },
    { id: 'manager', label: 'Manager Review', sublabel: 'Reporting Authority', statuses: ['MANAGER_REVIEW'] },
    { id: 'hr', label: 'HR Verification', sublabel: 'Statutory Compliance', statuses: ['HR_VERIFICATION'] },
    { id: 'dean', label: 'Dean Review', sublabel: 'Academic Scope', statuses: ['DEAN_REVIEW'] },
    { id: 'approved', label: 'Approved', sublabel: 'Locked', statuses: ['APPROVED', 'COMPLETED', 'LOCKED'] },
  ],
  GROUP_D: [
    { id: 'open', label: 'Open', sublabel: 'Day 1–7 Window', statuses: ['OPEN', 'DRAFT'] },
    { id: 'submitted', label: 'Submitted', sublabel: 'Supervisor Rating', statuses: ['SUBMITTED'] },
    { id: 'hod', label: 'HOD Review', sublabel: 'Department Endorsement', statuses: ['HOD_REVIEW'] },
    { id: 'vp', label: 'VP Approval', sublabel: 'Administration Sign-off', statuses: ['VP_REVIEW'] },
    { id: 'hr', label: 'HR Verification', sublabel: 'Final Verification', statuses: ['HR_VERIFICATION'] },
    { id: 'completed', label: 'Completed', sublabel: 'Archive & Outbox', statuses: ['COMPLETED', 'LOCKED'] },
  ],
  ECM: [
    { id: 'eligible', label: 'Eligible', sublabel: 'Probation Confirmed', statuses: ['ELIGIBLE'] },
    { id: 'self_appraisal', label: 'Self-Appraisal', sublabel: '7 Working Days', statuses: ['SELF_APPRAISAL_PENDING', 'SELF_APPRAISAL_SUBMITTED'] },
    { id: 'verification', label: 'Verification', sublabel: 'Evidence Audit', statuses: ['VERIFICATION_PENDING', 'VERIFIED', 'CORRECTION_REQUIRED'] },
    { id: 'scheduled', label: 'Scheduled', sublabel: 'Defense Summons', statuses: ['SCHEDULED', 'FACULTY_NOTIFIED'] },
    { id: 'defense', label: 'Defense Session', sublabel: 'Committee Scoring', statuses: ['IN_PROGRESS', 'SCORE_SUBMITTED'] },
    { id: 'ratified', label: 'Ratified', sublabel: 'ScoreSheet /300', statuses: ['HR_REVIEW'] },
    { id: 'matrix', label: 'Matrix', sublabel: 'Executive Review', statuses: ['MATRIX_READY', 'DEAN_REVIEW', 'MANAGEMENT_REVIEW'] },
    { id: 'completed', label: 'Completed', sublabel: 'Increment Authorized', statuses: ['COMPLETED'] },
  ],
  MATRIX: [
    { id: 'compilation', label: 'Compilation', sublabel: 'UGC PBAS & KRA', statuses: ['DRAFT', 'COMPILING'] },
    { id: 'hr_review', label: 'HR Audit', sublabel: 'Band Normalization', statuses: ['HR_REVIEW', 'MATRIX_READY'] },
    { id: 'dean_review', label: 'Dean Endorsement', sublabel: 'School Endorsement', statuses: ['DEAN_REVIEW'] },
    { id: 'management', label: 'Management Sign-off', sublabel: 'Executive Sign-off', statuses: ['MANAGEMENT_REVIEW'] },
    { id: 'completed', label: 'Completed', sublabel: 'Increment Committed', statuses: ['COMPLETED'] },
  ],
};

interface AppraisalTimelineProps {
  workflowType: WorkflowType;
  currentStatus: string;
  className?: string;
}

export const AppraisalTimeline: React.FC<AppraisalTimelineProps> = ({
  workflowType,
  currentStatus,
  className = '',
}) => {
  const steps = WORKFLOW_STEPS[workflowType] || WORKFLOW_STEPS.KRA;
  const normalizedStatus = (currentStatus || '').toUpperCase();

  // Find step index matching current status
  let activeIndex = steps.findIndex((s) => s.statuses.includes(normalizedStatus));
  if (activeIndex === -1) {
    if (normalizedStatus.includes('RETURN') || normalizedStatus.includes('CORRECTION')) {
      activeIndex = 1; // returned stage
    } else {
      activeIndex = 0;
    }
  }

  const isReturned = normalizedStatus.includes('RETURN') || normalizedStatus.includes('CORRECTION');

  return (
    <div className={`bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-[#e5eeff] space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#eff4ff]">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#747686]">
            Institutional Appraisal Lifecycle
          </h4>
          <p className="text-sm font-bold text-[#0b1c30] mt-0.5">
            Stage: <span className="text-[#1d4ed8]">{currentStatus || 'In Progress'}</span>
          </p>
        </div>
        {isReturned && (
          <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">assignment_return</span>
            <span>Returned for Correction</span>
          </span>
        )}
      </div>

      <div className="relative pt-2 pb-1 overflow-x-auto">
        <div className="flex items-start min-w-[580px] justify-between relative">
          {/* Background Connecting Line */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#e5eeff] -z-0">
            <div
              className="h-full bg-[#1d4ed8] transition-all duration-500"
              style={{
                width: `${Math.min(100, (activeIndex / (steps.length - 1)) * 100)}%`,
              }}
            ></div>
          </div>

          {steps.map((step, idx) => {
            const isCompleted = idx < activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div
                key={step.id}
                className="flex flex-col items-center text-center relative z-10 px-2 flex-1 min-w-[80px]"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? isReturned
                        ? 'bg-amber-500 text-white ring-4 ring-amber-100'
                        : 'bg-[#1d4ed8] text-white ring-4 ring-[#1d4ed8]/20 animate-pulse'
                      : 'bg-white text-[#747686] border-2 border-[#c4c5d7]'
                  }`}
                >
                  {isCompleted ? (
                    <span className="material-symbols-outlined text-base">check</span>
                  ) : isCurrent ? (
                    isReturned ? (
                      <span className="material-symbols-outlined text-sm">priority_high</span>
                    ) : (
                      idx + 1
                    )
                  ) : (
                    idx + 1
                  )}
                </div>

                <div className="mt-2.5 space-y-0.5">
                  <p
                    className={`text-xs font-semibold leading-tight ${
                      isCurrent
                        ? 'text-[#1d4ed8] font-bold'
                        : isCompleted
                        ? 'text-[#0b1c30]'
                        : 'text-[#747686]'
                    }`}
                  >
                    {step.label}
                  </p>
                  {step.sublabel && (
                    <p className="text-[10px] text-[#747686] leading-none hidden md:block">
                      {step.sublabel}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
