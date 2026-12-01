import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { kraService, quarterlyReviewService, documentService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { AppraisalTimeline } from '../common/AppraisalTimeline.tsx';
import { ApprovalHistory } from '../common/ApprovalHistory.tsx';

interface DeadlineWindow {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  periodStart: string;
  periodEnd: string;
  reviewOpens: string;
  reviewDueDate: string;
  daysRemaining: number;
  isOverdue: boolean;
}

export const KRAView: React.FC = () => {
  const { user, hasRole } = useAuth();
  const { id, quarter } = useParams<{ id?: string; quarter?: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'kra-list' | 'add-kra' | 'quarterly-review' | 'evidence-approvals'>('kra-list');
  const [selectedQuarter, setSelectedQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q3');
  const [kras, setKras] = useState<any[]>([]);
  const [quarterlyReview, setQuarterlyReview] = useState<any>(null);
  const [deadlinesData, setDeadlinesData] = useState<{ activeCycle: any; windows: DeadlineWindow[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Modals state
  const [historyModalKra, setHistoryModalKra] = useState<any | null>(null);
  const [returnModal, setReturnModal] = useState<{ isOpen: boolean; kraId?: string; reviewId?: string; type: 'KRA' | 'QUARTERLY_REVIEW'; remarks: string } | null>(null);
  const [revisionModal, setRevisionModal] = useState<{ isOpen: boolean; kraId: string; reason: string } | null>(null);
  const [hrVerifyModal, setHrVerifyModal] = useState<{ isOpen: boolean; kra: any } | null>(null);

  // New KRA Form State
  const [newKra, setNewKra] = useState({
    domain: 'Teaching, Learning & Evaluation',
    title: '',
    kpi: '',
    weightage: 20,
    target: '',
    measurementUnit: 'Modules/Publications',
    evidenceRequired: true,
    description: '',
  });

  // Quarterly Review Form State
  type ReviewItemFormEntry = {
    actualAchievement?: string;
    achievementPercentage?: number;
    employeeRating?: number;
    employeeComments?: string;
    managerRating?: number;
    managerComments?: string;
    evidenceUrl?: string;
    documentId?: string;
  };
  const [reviewItemsForm, setReviewItemsForm] = useState<Record<string, ReviewItemFormEntry>>({});
  const [overallEmployeeRating, setOverallEmployeeRating] = useState<number>(4.0);
  const [employeeComments, setEmployeeComments] = useState<string>('');
  const [overallManagerRating, setOverallManagerRating] = useState<number>(4.0);
  const [managerComments, setManagerComments] = useState<string>('');
  const [uploadingItemKraId, setUploadingItemKraId] = useState<string | null>(null);

  // Handle URL quarter param
  useEffect(() => {
    if (quarter && ['Q1', 'Q2', 'Q3', 'Q4'].includes(quarter.toUpperCase())) {
      setSelectedQuarter(quarter.toUpperCase() as 'Q1' | 'Q2' | 'Q3' | 'Q4');
      setActiveTab('quarterly-review');
    }
  }, [quarter]);

  // Initial load
  useEffect(() => {
    loadData();
  }, [user, selectedQuarter]);

  // Scroll to deep-linked KRA
  useEffect(() => {
    if (id && activeTab === 'kra-list' && kras.length > 0) {
      const el = document.getElementById(`kra-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [id, kras, activeTab]);

  async function loadData() {
    setIsLoading(true);
    setApiError(null);
    try {
      const [kraData, deadlinesRes] = await Promise.all([
        kraService.getMyKRAs(),
        quarterlyReviewService.getDeadlines().catch(() => null),
      ]);

      setKras(kraData || []);
      if (deadlinesRes) {
        setDeadlinesData(deadlinesRes);
      }

      // Fetch or initiate review for selected quarter
      try {
        const reviews = await quarterlyReviewService.getReviews({ quarter: selectedQuarter });
        if (reviews && reviews.length > 0) {
          setQuarterlyReview(reviews[0]);
          initReviewForm(reviews[0]);
        } else {
          setQuarterlyReview(null);
        }
      } catch (e) {
        setQuarterlyReview(null);
      }
    } catch (err: any) {
      console.error('Failed to load KRA data:', err);
      setApiError(err?.response?.data?.error || err.message || 'Failed to load KRA & Performance Review data.');
    } finally {
      setIsLoading(false);
    }
  }

  function initReviewForm(review: any) {
    if (!review) return;
    setOverallEmployeeRating(review.overallEmployeeRating || 4.0);
    setEmployeeComments(review.employeeComments || '');
    setOverallManagerRating(review.overallManagerRating || 4.0);
    setManagerComments(review.managerComments || '');

    const formMap: Record<string, any> = {};
    if (Array.isArray(review.items)) {
      review.items.forEach((item: any) => {
        formMap[item.kraId || item.id] = {
          actualAchievement: item.actualAchievement || '',
          achievementPercentage: item.achievementPercentage || 0,
          employeeRating: item.employeeRating || 4.0,
          employeeComments: item.employeeComments || '',
          managerRating: item.managerRating || 4.0,
          managerComments: item.managerComments || '',
          evidenceUrl: item.evidenceUrl || '',
          documentId: item.documentId || '',
        };
      });
    }
    setReviewItemsForm(formMap);
  }

  // Weightage computations
  const totalWeightage = kras.reduce((sum, k) => sum + (Number(k.weightage) || 0), 0);
  const completedCount = kras.filter((k) => k.status === 'COMPLETED' || k.status === 'APPROVED').length;
  const approvedKRAs = kras.filter((k) => k.status === 'APPROVED' || k.status === 'COMPLETED');

  // Active deadline window
  const activeWindow = deadlinesData?.windows?.find((w) => w.quarter === selectedQuarter);

  // ==========================================
  // ACTION HANDLERS: KRA WORKFLOW
  // ==========================================

  const handleCreateKRA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deadlinesData?.activeCycle) {
      setFeedback({ text: 'Cannot create KRA: No active appraisal cycle configured.', type: 'error' });
      return;
    }
    if (newKra.weightage < 5 || newKra.weightage > 30) {
      setFeedback({ text: 'Individual KRA weightage must be between 5% and 30%.', type: 'error' });
      return;
    }

    setIsActionLoading(true);
    try {
      const created = await kraService.createKRA({
        title: newKra.title,
        kpi: newKra.kpi,
        weightage: Number(newKra.weightage),
        target: newKra.target || '1 Module',
        measurementUnit: newKra.measurementUnit,
        evidenceRequired: newKra.evidenceRequired,
        description: newKra.description,
      });
      setFeedback({ text: `KRA "${created.title}" (${created.kraCode}) created as Draft.`, type: 'success' });
      setNewKra({
        domain: 'Teaching, Learning & Evaluation',
        title: '',
        kpi: '',
        weightage: 20,
        target: '',
        measurementUnit: 'Modules/Publications',
        evidenceRequired: true,
        description: '',
      });
      setActiveTab('kra-list');
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Failed to create KRA', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSubmitKRA = async (kraId: string) => {
    setIsActionLoading(true);
    try {
      await kraService.submitKRA(kraId);
      setFeedback({ text: 'KRA submitted to Reporting Authority for endorsement.', type: 'success' });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Submission failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleManagerEndorseKRA = async (kraId: string) => {
    setIsActionLoading(true);
    try {
      await kraService.approveKRA(kraId, 4.5, 'Endorsed by Reporting Authority');
      setFeedback({ text: 'KRA endorsed and forwarded for Central HR verification.', type: 'success' });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Endorsement failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleHRVerifyKRA = async (kraId: string, action: 'VERIFY' | 'RETURN', remarks?: string) => {
    setIsActionLoading(true);
    try {
      const res = await kraService.hrVerifyKRA(kraId, action, remarks);
      setFeedback({
        text: action === 'VERIFY'
          ? (res.status === 'DEAN_REVIEW'
              ? 'Statutory weightage verified. Forwarded for Academic Dean Endorsement.'
              : 'Statutory weightage verified (100% boundary met). Goal approved and locked.')
          : 'KRA returned to employee for revision.',
        type: 'success',
      });
      setHrVerifyModal(null);
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'HR Verification failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDeanEndorseKRA = async (kraId: string, action: 'APPROVE' | 'RETURN', comments?: string) => {
    setIsActionLoading(true);
    try {
      await kraService.deanEndorseKRA(kraId, action, comments);
      setFeedback({
        text: action === 'APPROVE'
          ? 'School Dean endorsed KRA. Milestone approved and locked.'
          : 'KRA returned by School Dean for academic revision.',
        type: 'success',
      });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Dean Endorsement failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionModal?.kraId || !revisionModal.reason || revisionModal.reason.trim().length < 5) {
      setFeedback({ text: 'Please provide a clear justification (minimum 5 characters).', type: 'error' });
      return;
    }

    setIsActionLoading(true);
    try {
      await kraService.requestRevision(revisionModal.kraId, revisionModal.reason);
      setFeedback({ text: 'Mid-year goal revision request submitted to Central HR for review.', type: 'success' });
      setRevisionModal(null);
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Request failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleHRUnlockKRA = async (kraId: string, action: 'APPROVE' | 'REJECT', reason?: string) => {
    setIsActionLoading(true);
    try {
      await kraService.unlockKRA(kraId, action, reason);
      setFeedback({
        text: action === 'APPROVE'
          ? 'KRA goal revision approved by HR. Status reset to RETURNED for employee modification.'
          : 'KRA goal revision request rejected by HR.',
        type: 'success',
      });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Unlock action failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmReturn = async () => {
    if (!returnModal || !returnModal.remarks || returnModal.remarks.trim().length < 5) {
      setFeedback({ text: 'Mandatory return remarks (minimum 5 characters) required.', type: 'error' });
      return;
    }

    setIsActionLoading(true);
    try {
      if (returnModal.type === 'KRA' && returnModal.kraId) {
        await kraService.returnKRA(returnModal.kraId, returnModal.remarks);
        setFeedback({ text: 'KRA returned to employee for revision.', type: 'success' });
      } else if (returnModal.type === 'QUARTERLY_REVIEW' && returnModal.reviewId) {
        if (hasRole('DEAN')) {
          await quarterlyReviewService.deanReview(returnModal.reviewId, { action: 'RETURN', comments: returnModal.remarks });
        } else {
          await quarterlyReviewService.evaluateReview(returnModal.reviewId, { action: 'RETURN', remarks: returnModal.remarks });
        }
        setFeedback({ text: `Quarterly Review (${selectedQuarter}) returned to employee.`, type: 'success' });
      }
      setReturnModal(null);
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Return action failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  // ==========================================
  // ACTION HANDLERS: QUARTERLY REVIEW
  // ==========================================

  const handleInitiateQuarterlyReview = async () => {
    setIsActionLoading(true);
    try {
      const initiated = await quarterlyReviewService.initiateReview(selectedQuarter);
      setQuarterlyReview(initiated);
      initReviewForm(initiated);
      setFeedback({ text: `Quarterly Review for ${selectedQuarter} initiated with approved KRAs.`, type: 'success' });
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Failed to initiate quarterly review', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleFileUpload = async (kraId: string, file: File) => {
    setUploadingItemKraId(kraId);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'KRA_QUARTERLY_EVIDENCE');
      const doc = await documentService.upload(formData);

      setReviewItemsForm((prev) => ({
        ...prev,
        [kraId]: {
          ...prev[kraId],
          evidenceUrl: `/api/documents/${doc.id}/download`,
          documentId: doc.id,
        },
      }));
      setFeedback({ text: `Evidence artifact "${doc.originalName}" uploaded and attached.`, type: 'success' });
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Evidence upload failed', type: 'error' });
    } finally {
      setUploadingItemKraId(null);
    }
  };

  const handleSubmitQuarterlyReview = async () => {
    if (!quarterlyReview) return;

    // Validate that required achievements are provided
    const itemsPayload = (quarterlyReview.items || []).map((it: any) => {
      const state: ReviewItemFormEntry = reviewItemsForm[it.kraId || it.id] || {};
      return {
        id: it.id,
        actualAchievement: state.actualAchievement || it.actualAchievement || 'Progress ongoing',
        achievementPercentage: Number(state.achievementPercentage ?? it.achievementPercentage ?? 80),
        employeeRating: Number(state.employeeRating ?? it.employeeRating ?? 4.0),
        employeeComments: state.employeeComments || it.employeeComments || '',
        evidenceUrl: state.evidenceUrl || it.evidenceUrl || null,
        documentId: state.documentId || it.documentId || null,
      };
    });

    setIsActionLoading(true);
    try {
      await quarterlyReviewService.submitReview(quarterlyReview.id, {
        overallEmployeeRating,
        employeeComments,
        items: itemsPayload,
      });
      setFeedback({ text: `${selectedQuarter} performance review submitted to Reporting Authority.`, type: 'success' });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Failed to submit review', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleEvaluateQuarterlyReview = async () => {
    if (!quarterlyReview) return;

    const itemsPayload = (quarterlyReview.items || []).map((it: any) => {
      const state: ReviewItemFormEntry = reviewItemsForm[it.kraId || it.id] || {};
      return {
        id: it.id,
        managerRating: Number(state.managerRating ?? it.managerRating ?? 4.0),
        managerComments: state.managerComments || it.managerComments || 'Performance verified against deliverables.',
      };
    });

    setIsActionLoading(true);
    try {
      await quarterlyReviewService.evaluateReview(quarterlyReview.id, {
        action: 'APPROVE',
        overallManagerRating,
        managerComments: managerComments || 'Milestones evaluated and verified.',
        items: itemsPayload,
      });
      setFeedback({ text: `${selectedQuarter} evaluation recorded successfully.`, type: 'success' });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Evaluation failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDeanEndorseQuarterlyReview = async () => {
    if (!quarterlyReview) return;
    setIsActionLoading(true);
    try {
      await quarterlyReviewService.deanReview(quarterlyReview.id, {
        action: 'APPROVE',
        comments: 'School Dean academic endorsement completed. Quarterly milestone locked.',
      });
      setFeedback({ text: `School Dean endorsed ${selectedQuarter} review. Milestone approved and locked.`, type: 'success' });
      await loadData();
    } catch (err: any) {
      setFeedback({ text: err.response?.data?.error || err.message || 'Dean review failed', type: 'error' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const selectQuarterTab = (q: 'Q1' | 'Q2' | 'Q3' | 'Q4') => {
    setSelectedQuarter(q);
    if (id) {
      navigate(`/kras/${id}/quarterly/${q}`);
    } else {
      navigate(`/kras`);
    }
  };

  return (
    <div className="px-4 md:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full">
      {/* 1. TOP IDENTITY & CYCLE BANNER (Dynamic, No Demo Data) */}
      <div className="relative overflow-hidden rounded-xl bg-white p-6 md:p-8 shadow-sm border border-slate-100">
        <div className="absolute -right-20 -top-24 w-96 h-96 rounded-full bg-blue-100/40 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#1d4ed8] text-white text-[11px] uppercase tracking-wider font-bold">
                TNU HRMS Module III
              </span>
              {deadlinesData?.activeCycle ? (
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                  Active Cycle: {deadlinesData.activeCycle.academicYear || deadlinesData.activeCycle.code}
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                  ⚠️ No Active Appraisal Cycle
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-[#eff4ff] text-[#434655] text-xs font-medium">
                {user?.role ? user.role.replace(/_/g, ' ') : 'Employee'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-[#1d4ed8] to-blue-400 text-white font-bold text-xl flex items-center justify-center shadow-sm ring-2 ring-[#eff4ff]">
                {user?.name
                  ? user.name
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()
                  : 'EM'}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-[#0b1c30] tracking-tight">
                    {user?.name || 'Authenticated Employee'}
                  </h1>
                  <span className="px-2 py-0.5 rounded-lg bg-[#eff4ff] text-xs font-mono text-[#1d4ed8] font-bold">
                    {user?.employeeId || 'EMP-LIVE'}
                  </span>
                </div>
                <p className="text-xs text-[#747686] flex items-center gap-2 mt-0.5">
                  <span className="material-symbols-outlined text-base text-[#1d4ed8]">apartment</span>
                  <span className="font-medium text-[#434655]">{user?.departmentName || 'The Neotia University'}</span>
                  <span>•</span>
                  <span>{user?.designation || 'Faculty / Staff'}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                if (kras.length === 0) {
                  setFeedback({ text: 'No KRA records to export.', type: 'info' });
                  return;
                }
                window.print();
              }}
              className="px-4 py-2 rounded-lg bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-base">print</span>
              <span>Print Goal Sheet</span>
            </button>
            <button
              onClick={() => {
                if (kras.length > 0) {
                  setHistoryModalKra(kras[0]);
                } else {
                  setFeedback({ text: 'No KRA selected for history audit.', type: 'info' });
                }
              }}
              className="px-4 py-2 rounded-lg bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-base">history</span>
              <span>Workflow Audit</span>
            </button>
          </div>
        </div>
      </div>

      {/* FEEDBACK & API ERROR ALERTS */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center justify-between shadow-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : feedback.type === 'info'
              ? 'bg-blue-50 text-blue-900 border border-blue-200'
              : 'bg-red-50 text-red-900 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base">
              {feedback.type === 'success' ? 'check_circle' : feedback.type === 'info' ? 'info' : 'error'}
            </span>
            <span className="font-semibold">{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-xs font-bold underline ml-2">
            Dismiss
          </button>
        </div>
      )}

      {apiError && (
        <div className="p-4 rounded-xl bg-red-50 text-red-900 border border-red-200 text-xs flex items-center justify-between">
          <div>
            <p className="font-bold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base">warning</span>
              Backend Communication Notice
            </p>
            <p className="mt-0.5 text-red-700">{apiError}</p>
          </div>
          <button
            onClick={loadData}
            className="px-3 py-1.5 bg-red-600 text-white rounded font-bold hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {!deadlinesData?.activeCycle && !isLoading && (
        <div className="p-4 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs flex items-center gap-3">
          <span className="material-symbols-outlined text-xl text-amber-600">block</span>
          <div>
            <p className="font-bold">Goal Setting Closed: No Active Appraisal Cycle</p>
            <p className="text-amber-700 mt-0.5">
              There is currently no active appraisal cycle in the university system. New KRA proposal and quarterly submissions are locked until activated by Administration.
            </p>
          </div>
        </div>
      )}

      {/* 2. METRIC BENTO GRID WITH STATUTORY WEIGHTAGE BOUNDARY (Step 16) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Total KRAs</span>
            <span className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#1d4ed8] flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">dataset</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0b1c30]">{kras.length}</span>
            <span className="text-xs text-[#747686]">Objectives</span>
          </div>
          <div className="mt-3 pt-2 flex items-center justify-between text-xs text-[#747686] border-t border-[#eff4ff]">
            <span>Active Set</span>
            <span className="text-[#1d4ed8] font-bold">{completedCount} Verified</span>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Approved Goals</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">verified</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-700">{completedCount}</span>
            <span className="text-xs text-[#747686]">/ {kras.length}</span>
          </div>
          <div className="mt-3 pt-2 text-xs font-semibold text-emerald-700 flex items-center gap-1 border-t border-[#eff4ff]">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span>Locked for Review</span>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">In Progress</span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">pending_actions</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0b1c30]">{kras.length - completedCount}</span>
            <span className="text-xs text-[#747686]">Under Workflow</span>
          </div>
          <div className="mt-3 pt-2 text-xs text-[#434655] flex items-center gap-1 border-t border-[#eff4ff]">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Awaiting Endorsement</span>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Quarter Period</span>
            <span className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#1d4ed8] flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">calendar_month</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1d4ed8]">{selectedQuarter}</span>
            <span className="text-xs text-[#434655]">
              {activeWindow ? `${activeWindow.daysRemaining}d Left` : 'Active'}
            </span>
          </div>
          <div className="mt-3 w-full bg-[#eff4ff] rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full ${activeWindow?.isOverdue ? 'bg-red-500' : 'bg-[#1d4ed8]'}`}
              style={{ width: `${Math.min(100, Math.max(10, ((activeWindow?.daysRemaining || 15) / 15) * 100))}%` }}
            ></div>
          </div>
        </div>

        {/* Live Weightage UX Card (Step 16) */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Total Weightage</span>
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                totalWeightage === 100
                  ? 'bg-emerald-100 text-emerald-700'
                  : totalWeightage < 100
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              <span className="material-symbols-outlined text-lg">balance</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold ${
                totalWeightage === 100
                  ? 'text-emerald-700'
                  : totalWeightage < 100
                  ? 'text-amber-600'
                  : 'text-red-600'
              }`}
            >
              {totalWeightage}%
            </span>
            <span className="text-xs text-[#747686]">/ 100% Target</span>
          </div>
          <div className="mt-3 pt-2 text-xs font-bold flex items-center justify-between border-t border-[#eff4ff]">
            {totalWeightage === 100 ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">check_circle</span> 100% Bound
              </span>
            ) : totalWeightage < 100 ? (
              <span className="text-amber-600 flex items-center gap-1 font-semibold">
                <span className="material-symbols-outlined text-sm">schedule</span> {100 - totalWeightage}% Remaining
              </span>
            ) : (
              <span className="text-red-600 flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-sm">error</span> Over by {totalWeightage - 100}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3. NAVIGATION TABBED BAR */}
      <div className="rounded-xl bg-white p-2 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('kra-list')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'kra-list'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">format_list_bulleted</span>
            <span>KRA List & Goal Sheet ({kras.length})</span>
          </button>

          <button
            type="button"
            disabled={!deadlinesData?.activeCycle}
            onClick={() => setActiveTab('add-kra')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              !deadlinesData?.activeCycle
                ? 'opacity-40 cursor-not-allowed text-gray-400'
                : activeTab === 'add-kra'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            <span>Add New KRA Form</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('quarterly-review')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'quarterly-review'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">calendar_view_week</span>
            <span>Quarterly Review ({selectedQuarter})</span>
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('evidence-approvals')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'evidence-approvals'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">folder_shared</span>
            <span>Evidence & Sign-off</span>
          </button>
        </div>

        <div className="flex items-center gap-2 pr-2 text-xs text-[#747686]">
          <span className="material-symbols-outlined text-base text-[#1d4ed8]">verified</span>
          <span>5–30% Statutory Rule Enforced</span>
        </div>
      </div>

      {/* TAB 1: KRA LIST & GOAL SHEET */}
      {activeTab === 'kra-list' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#0b1c30]">Institutional Key Result Areas (KRAs) & Goals</h2>
              <p className="text-xs text-[#747686] mt-0.5">
                Lifecycle: Draft → Submitted → Manager Endorsement → Central HR Verification → Dean Review (Faculty) → Approved & Locked.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-[#eff4ff] text-[#0b1c30] text-xs font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-[#1d4ed8]">balance</span>
                <span>Cumulative: {totalWeightage} / 100%</span>
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="p-12 text-center bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="inline-block w-8 h-8 border-4 border-[#1d4ed8] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-[#747686] mt-2 font-medium">Loading Key Result Areas...</p>
            </div>
          ) : kras.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl shadow-sm border border-slate-100 space-y-3">
              <span className="material-symbols-outlined text-4xl text-[#747686]">assignment_late</span>
              <h3 className="text-sm font-bold text-[#0b1c30]">No Key Result Areas Found</h3>
              <p className="text-xs text-[#747686] max-w-md mx-auto">
                You have not proposed any goals for the active appraisal cycle yet. Use the button below to propose your first KRA.
              </p>
              {deadlinesData?.activeCycle && (
                <button
                  onClick={() => setActiveTab('add-kra')}
                  className="px-4 py-2 bg-[#1d4ed8] text-white text-xs font-semibold rounded-lg hover:bg-[#0037b0] transition shadow-sm"
                >
                  Propose New Goal
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Visual Workflow Timeline */}
              <AppraisalTimeline
                workflowType="KRA"
                currentStatus={kras[0]?.status || 'DRAFT'}
              />

              <div className="rounded-xl bg-white shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b border-[#e5eeff]">
                      <th className="py-3 px-4">KRA Code & Title</th>
                      <th className="py-3 px-4">Key Performance Indicator (KPI)</th>
                      <th className="py-3 px-4">Target</th>
                      <th className="py-3 px-3 text-center">Weightage</th>
                      <th className="py-3 px-3 text-center">Evidence</th>
                      <th className="py-3 px-3 text-center">Lifecycle Status</th>
                      <th className="py-3 px-4 text-right">Workflow Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff] text-[#0b1c30]">
                    {kras.map((k) => (
                      <tr
                        key={k.id}
                        id={`kra-${k.id}`}
                        onClick={() => navigate(`/kras/${k.id}`)}
                        className={`cursor-pointer transition-colors ${
                          id === k.id || id === k.kraCode
                            ? 'bg-[#eff4ff] ring-2 ring-[#1d4ed8]/30 font-medium'
                            : 'hover:bg-[#eff4ff]/30'
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-600">
                              {k.kraCode || 'KRA'}
                            </span>
                            <span className="font-bold text-[#0b1c30]">{k.title}</span>
                          </div>
                          {k.description && (
                            <div className="text-[11px] text-[#747686] mt-1 line-clamp-1">{k.description}</div>
                          )}
                          {k.managerComments && (
                            <div className="text-[10px] text-blue-700 bg-blue-50/80 rounded p-1 mt-1 border border-blue-100">
                              <strong>RA Remark:</strong> {k.managerComments}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-medium text-[#434655]">
                          <span className="line-clamp-2">{k.kpi}</span>
                        </td>

                        <td className="py-3.5 px-4 font-semibold text-[#0b1c30]">
                          {k.target} {k.measurementUnit ? `(${k.measurementUnit})` : ''}
                        </td>

                        <td className="py-3.5 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded font-bold text-xs ${
                              k.weightage < 5 || k.weightage > 30
                                ? 'bg-red-100 text-red-800'
                                : 'bg-[#eff4ff] text-[#1d4ed8]'
                            }`}
                          >
                            {k.weightage}%
                          </span>
                        </td>

                        <td className="py-3.5 px-3 text-center">
                          {k.evidenceRequired ? (
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-semibold border border-blue-200">
                              Mandatory
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">
                              Optional
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide inline-flex items-center gap-1 ${
                              k.status === 'APPROVED' || k.status === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : k.status === 'HR_VERIFICATION'
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : k.status === 'DEAN_REVIEW'
                                ? 'bg-orange-100 text-orange-800 border border-orange-200'
                                : k.status === 'MANAGER_REVIEW' || k.status === 'SUBMITTED'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : k.status === 'RETURNED'
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {k.status === 'APPROVED' && <span className="material-symbols-outlined text-xs">lock</span>}
                            {k.status.replace(/_/g, ' ')}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                            {/* History timeline icon */}
                            <button
                              type="button"
                              onClick={() => setHistoryModalKra(k)}
                              className="p-1 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                              title="View Approval History"
                            >
                              <span className="material-symbols-outlined text-base">history</span>
                            </button>

                            {/* 1. Employee Actions */}
                            {(k.status === 'DRAFT' || k.status === 'RETURNED') && (
                              <button
                                type="button"
                                disabled={isActionLoading}
                                onClick={() => handleSubmitKRA(k.id)}
                                className="px-2.5 py-1 rounded bg-[#1d4ed8] text-white text-[11px] font-semibold hover:bg-[#0037b0] transition shadow-sm"
                              >
                                Submit
                              </button>
                            )}

                            {/* 2. Manager Endorsement (SUBMITTED / MANAGER_REVIEW) */}
                            {(k.status === 'SUBMITTED' || k.status === 'MANAGER_REVIEW') &&
                              (hasRole('REPORTING_AUTHORITY', 'HOD', 'ADMIN')) && (
                                <>
                                  <button
                                    type="button"
                                    disabled={isActionLoading}
                                    onClick={() => handleManagerEndorseKRA(k.id)}
                                    className="px-2.5 py-1 rounded bg-[#1d4ed8] text-white text-[11px] font-semibold hover:bg-[#0037b0] transition shadow-sm"
                                    title="Endorse and forward to Central HR"
                                  >
                                    Endorse
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isActionLoading}
                                    onClick={() => setReturnModal({ isOpen: true, kraId: k.id, type: 'KRA', remarks: '' })}
                                    className="px-2 py-1 rounded border border-red-300 text-red-700 hover:bg-red-50 text-[11px] font-semibold transition"
                                  >
                                    Return
                                  </button>
                                </>
                              )}

                            {/* 3. Central HR Verification (HR_VERIFICATION) */}
                            {k.status === 'HR_VERIFICATION' && hasRole('HR', 'ADMIN') && (
                              <button
                                type="button"
                                disabled={isActionLoading}
                                onClick={() => setHrVerifyModal({ isOpen: true, kra: k })}
                                className="px-2.5 py-1 rounded bg-purple-700 text-white text-[11px] font-semibold hover:bg-purple-800 transition shadow-sm"
                              >
                                Verify Weightage
                              </button>
                            )}

                            {/* 4. Dean Academic Endorsement (DEAN_REVIEW) */}
                            {k.status === 'DEAN_REVIEW' && hasRole('DEAN', 'ADMIN') && (
                              <>
                                <button
                                  type="button"
                                  disabled={isActionLoading}
                                  onClick={() => handleDeanEndorseKRA(k.id, 'APPROVE')}
                                  className="px-2.5 py-1 rounded bg-orange-600 text-white text-[11px] font-semibold hover:bg-orange-700 transition shadow-sm"
                                >
                                  Dean Endorse
                                </button>
                                <button
                                  type="button"
                                  disabled={isActionLoading}
                                  onClick={() => setReturnModal({ isOpen: true, kraId: k.id, type: 'KRA', remarks: '' })}
                                  className="px-2 py-1 rounded border border-red-300 text-red-700 hover:bg-red-50 text-[11px] font-semibold"
                                >
                                  Return
                                </button>
                              </>
                            )}

                            {/* 5. Approved & Locked State + Mid-Year Goal Revision */}
                            {k.status === 'APPROVED' && (
                              <>
                                {hasRole('HR', 'ADMIN') ? (
                                  <button
                                    type="button"
                                    disabled={isActionLoading}
                                    onClick={() => handleHRUnlockKRA(k.id, 'APPROVE', 'HR authorized revision')}
                                    className="px-2 py-0.5 rounded border border-amber-300 bg-amber-50 text-amber-800 text-[10px] font-semibold hover:bg-amber-100 flex items-center gap-1"
                                    title="HR Unlock Goal for revision"
                                  >
                                    <span className="material-symbols-outlined text-xs">lock_open</span>
                                    HR Unlock
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isActionLoading}
                                    onClick={() => setRevisionModal({ isOpen: true, kraId: k.id, reason: '' })}
                                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold flex items-center gap-1"
                                    title="Request Mid-Year Goal Revision"
                                  >
                                    <span className="material-symbols-outlined text-xs">edit_calendar</span>
                                    Request Revision
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-[#eff4ff] flex flex-wrap items-center justify-between text-xs text-[#434655] border-t border-[#e5eeff]">
                <div>
                  Active KRA Cumulative Weightage:{' '}
                  <strong
                    className={`font-bold ${
                      totalWeightage === 100 ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {totalWeightage}%
                  </strong>{' '}
                  / 100% (Statutory Requirement: Sum of all goals must equal 100%)
                </div>
                <div className="flex items-center gap-2">
                  {totalWeightage !== 100 && (
                    <span className="text-[11px] text-amber-800 font-semibold">
                      ⚠️ Adjust weightages so that the package equals exactly 100%.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Approval & Workflow History */}
            <ApprovalHistory
              module="KRA"
              recordId={id || kras[0]?.id}
              title="KRA Goal Setting Workflow & Approval History"
            />
          </>
        )}
        </div>
      )}

      {/* TAB 2: ADD NEW KRA FORM */}
      {activeTab === 'add-kra' && (
        <div className="rounded-xl bg-white p-6 md:p-8 shadow-sm border border-slate-100 space-y-6">
          <div className="pb-4 border-b border-[#e5eeff]">
            <h2 className="text-lg font-bold text-[#0b1c30]">Propose New Academic Key Result Area (KRA)</h2>
            <p className="text-xs text-[#747686] mt-0.5">
              Submit new strategic performance targets for the active academic cycle. Requires Reporting Authority endorsement and Central HR verification.
            </p>
          </div>

          <form onSubmit={handleCreateKRA} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="font-semibold text-[#0b1c30] block mb-1">Academic Domain</label>
                <select
                  value={newKra.domain}
                  onChange={(e) => setNewKra({ ...newKra, domain: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                >
                  <option>Teaching, Learning & Evaluation</option>
                  <option>Research, Innovation & Academic Contributions</option>
                  <option>Co-Curricular & Institutional Governance</option>
                  <option>Industry Engagement & Technology Transfer</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#0b1c30] block mb-1">
                  KRA Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Cloud Computing Lab Modernization"
                  value={newKra.title}
                  onChange={(e) => setNewKra({ ...newKra, title: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#0b1c30] block mb-1">
                  Key Performance Indicator (KPI) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2 IEEE Conference Papers and 1 Patent filed"
                  value={newKra.kpi}
                  onChange={(e) => setNewKra({ ...newKra, kpi: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#0b1c30] block mb-1">
                  Weightage (%) (5% to 30%) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="5"
                  max="30"
                  required
                  value={newKra.weightage}
                  onChange={(e) => setNewKra({ ...newKra, weightage: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                />
                <span className="text-[10px] text-[#747686] mt-0.5 block">
                  New package total will be: <strong>{totalWeightage + Number(newKra.weightage)}%</strong>
                </span>
              </div>

              <div>
                <label className="font-semibold text-[#0b1c30] block mb-1">
                  Target Quantitative Goal <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2 Publications or 4 Modules"
                  value={newKra.target}
                  onChange={(e) => setNewKra({ ...newKra, target: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#0b1c30] block mb-1">Evidence Mandatory?</label>
                <select
                  value={newKra.evidenceRequired ? 'yes' : 'no'}
                  onChange={(e) => setNewKra({ ...newKra, evidenceRequired: e.target.value === 'yes' })}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                >
                  <option value="yes">Yes (Certificate / Manuscript Upload Required)</option>
                  <option value="no">No (Self-attestation log)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#0b1c30] block mb-1">Scope, Rubric & Deliverables</label>
              <textarea
                rows={3}
                placeholder="Specify qualitative deliverables, student impact, and milestone expectations..."
                value={newKra.description}
                onChange={(e) => setNewKra({ ...newKra, description: e.target.value })}
                className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('kra-list')}
                className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold hover:bg-[#dce9ff]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isActionLoading}
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] text-white font-semibold hover:bg-[#0037b0] shadow-sm flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-base">save</span>
                <span>Propose KRA Draft</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: QUARTERLY REVIEW & STEPPER (Q1–Q4 Dynamic) */}
      {activeTab === 'quarterly-review' && (
        <div className="space-y-6">
          {/* Quarter Selector Tabs */}
          <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0b1c30]">Select Assessment Quarter:</span>
              {(['Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => selectQuarterTab(q)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedQuarter === q
                      ? 'bg-[#1d4ed8] text-white shadow-sm ring-2 ring-blue-300'
                      : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dce9ff]'
                  }`}
                >
                  {q} Review
                </button>
              ))}
            </div>

            {/* Dynamic Deadline Details (Step 12) */}
            {activeWindow && (
              <div className="flex items-center gap-3 text-xs bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-lg">
                <div>
                  <span className="text-slate-500">Opens:</span>{' '}
                  <strong className="text-slate-800">{activeWindow.reviewOpens}</strong>
                </div>
                <span>•</span>
                <div>
                  <span className="text-slate-500">Due:</span>{' '}
                  <strong className="text-slate-800">{activeWindow.reviewDueDate}</strong>
                </div>
                <span>•</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                    activeWindow.isOverdue
                      ? 'bg-red-100 text-red-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {activeWindow.isOverdue
                    ? `Overdue (${Math.abs(activeWindow.daysRemaining)}d)`
                    : `${activeWindow.daysRemaining} Days Left`}
                </span>
              </div>
            )}
          </div>

          {/* Stepper Progression */}
          <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">
                  {deadlinesData?.activeCycle?.academicYear || 'Academic Year'} Performance Progression
                </h3>
                <p className="text-xs text-[#747686]">Continuous 90-day milestone verification with 15-day review windows</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#eff4ff] text-[#1d4ed8] text-xs font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#1d4ed8] animate-pulse"></span>
                <span>Active Selection: Quarter {selectedQuarter.replace('Q', '')}</span>
              </span>
            </div>

            <div className="relative py-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs">
                {(['Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => {
                  const isCurrent = selectedQuarter === q;
                  const win = deadlinesData?.windows?.find((w) => w.quarter === q);
                  return (
                    <div
                      key={q}
                      onClick={() => selectQuarterTab(q)}
                      className={`p-3 rounded-xl cursor-pointer border transition-all ${
                        isCurrent
                          ? 'bg-blue-50/70 border-[#1d4ed8] ring-2 ring-[#1d4ed8]/30 shadow-sm'
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#0b1c30]">{q} Assessment</span>
                        {win?.isOverdue ? (
                          <span className="text-[10px] text-red-600 font-bold">Closed</span>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-bold">Open</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#747686]">{win?.periodStart} to {win?.periodEnd}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quarterly Review Form Content */}
          {!quarterlyReview ? (
            <div className="p-10 text-center bg-white rounded-xl shadow-sm border border-slate-100 space-y-4">
              <span className="material-symbols-outlined text-4xl text-blue-500">assignment_turned_in</span>
              <div>
                <h4 className="text-base font-bold text-[#0b1c30]">
                  No {selectedQuarter} Performance Review Record
                </h4>
                <p className="text-xs text-[#747686] max-w-md mx-auto mt-1">
                  A quarterly review dossier has not yet been initiated for {selectedQuarter}. Initiating will pull all current approved KRAs ({approvedKRAs.length} approved) into this assessment cycle.
                </p>
              </div>
              <button
                type="button"
                disabled={isActionLoading}
                onClick={handleInitiateQuarterlyReview}
                className="px-5 py-2.5 bg-[#1d4ed8] text-white font-semibold text-xs rounded-lg hover:bg-[#0037b0] transition shadow-sm inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-base">play_arrow</span>
                <span>Initiate {selectedQuarter} Performance Review</span>
              </button>
            </div>
          ) : (
            <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-slate-100 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-700">
                      {quarterlyReview.reviewCode}
                    </span>
                    <h4 className="text-base font-bold text-[#0b1c30]">
                      {selectedQuarter} Performance Milestone Dossier
                    </h4>
                  </div>
                  <p className="text-xs text-[#747686] mt-0.5">
                    Target vs. Actual achievement review with evidence verification.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      quarterlyReview.status === 'APPROVED' || quarterlyReview.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : quarterlyReview.status === 'DEAN_REVIEW'
                        ? 'bg-orange-100 text-orange-800 border border-orange-200'
                        : quarterlyReview.status === 'SUBMITTED' || quarterlyReview.status === 'UNDER_REVIEW'
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : quarterlyReview.status === 'RETURNED'
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Status: {quarterlyReview.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-4">
                <h5 className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                  Deliverables for Approved KRAs ({quarterlyReview.items?.length || 0} Targets)
                </h5>

                {(quarterlyReview.items || []).map((item: any, idx: number) => {
                  const kraState: ReviewItemFormEntry = reviewItemsForm[item.kraId || item.id] || {};
                  const isLocked = quarterlyReview.status === 'APPROVED' || quarterlyReview.status === 'COMPLETED';
                  const isManagerEditing = (quarterlyReview.status === 'SUBMITTED' || quarterlyReview.status === 'UNDER_REVIEW') && hasRole('REPORTING_AUTHORITY', 'HOD', 'ADMIN');

                  return (
                    <div
                      key={item.id || idx}
                      className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-[#1d4ed8] uppercase">
                            KRA #{idx + 1} • {item.kra?.kraCode || 'GOAL'}
                          </span>
                          <h6 className="text-sm font-bold text-[#0b1c30]">{item.kra?.title || item.target}</h6>
                          <p className="text-[11px] text-[#747686]">KPI: {item.kra?.kpi || 'Quantitative Goal'}</p>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-xs">
                            Weightage: {item.kra?.weightage || 20}%
                          </span>
                          {item.kra?.evidenceRequired ? (
                            <span className="ml-2 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                              Evidence Required
                            </span>
                          ) : (
                            <span className="ml-2 px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px]">
                              Evidence Optional
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Inputs for Achievement */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-3.5 rounded-lg border border-slate-200">
                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Target Defined</label>
                          <input
                            type="text"
                            disabled
                            value={item.target || item.kra?.target || '100%'}
                            className="w-full p-2 bg-slate-100 rounded text-slate-600 outline-none"
                          />
                        </div>

                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Actual Achievement</label>
                          <input
                            type="text"
                            disabled={isLocked || quarterlyReview.status === 'SUBMITTED' || quarterlyReview.status === 'DEAN_REVIEW'}
                            placeholder="e.g. 2 Papers Published"
                            value={kraState.actualAchievement ?? item.actualAchievement ?? ''}
                            onChange={(e) =>
                              setReviewItemsForm({
                                ...reviewItemsForm,
                                [item.kraId || item.id]: {
                                  ...kraState,
                                  actualAchievement: e.target.value,
                                },
                              })
                            }
                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded focus:bg-white outline-none"
                          />
                        </div>

                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Achievement %</label>
                          <input
                            type="number"
                            min="0"
                            max="150"
                            disabled={isLocked || quarterlyReview.status === 'SUBMITTED' || quarterlyReview.status === 'DEAN_REVIEW'}
                            value={kraState.achievementPercentage ?? item.achievementPercentage ?? 85}
                            onChange={(e) =>
                              setReviewItemsForm({
                                ...reviewItemsForm,
                                [item.kraId || item.id]: {
                                  ...kraState,
                                  achievementPercentage: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded focus:bg-white outline-none"
                          />
                        </div>

                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Self-Rating (/5.0)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="1"
                            max="5"
                            disabled={isLocked || quarterlyReview.status === 'SUBMITTED' || quarterlyReview.status === 'DEAN_REVIEW'}
                            value={kraState.employeeRating ?? item.employeeRating ?? 4.0}
                            onChange={(e) =>
                              setReviewItemsForm({
                                ...reviewItemsForm,
                                [item.kraId || item.id]: {
                                  ...kraState,
                                  employeeRating: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded focus:bg-white outline-none"
                          />
                        </div>
                      </div>

                      {/* Evidence Attachment Section (Step 13) */}
                      {item.kra?.evidenceRequired && (
                        <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-lg text-blue-700">attachment</span>
                            <div>
                              <p className="font-bold text-blue-900">Required Supporting Evidence</p>
                              {kraState.evidenceUrl || item.evidenceUrl ? (
                                <a
                                  href={kraState.evidenceUrl || item.evidenceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-blue-700 underline font-semibold flex items-center gap-1"
                                >
                                  <span>View Attached Artifact</span>
                                  <span className="material-symbols-outlined text-xs">open_in_new</span>
                                </a>
                              ) : (
                                <p className="text-[11px] text-red-600 font-medium">⚠️ No evidence attached yet for this mandatory deliverable.</p>
                              )}
                            </div>
                          </div>

                          {!isLocked && (
                            <div>
                              <label
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition shadow-sm flex items-center gap-1.5 ${
                                  uploadingItemKraId === (item.kraId || item.id)
                                    ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                                    : 'bg-[#1d4ed8] text-white hover:bg-[#0037b0]'
                                }`}
                              >
                                <span className="material-symbols-outlined text-sm">upload_file</span>
                                <span>
                                  {uploadingItemKraId === (item.kraId || item.id)
                                    ? 'Uploading...'
                                    : kraState.evidenceUrl || item.evidenceUrl
                                    ? 'Replace Artifact'
                                    : 'Upload Evidence Document'}
                                </span>
                                <input
                                  type="file"
                                  accept=".pdf,.png,.jpg,.jpeg,.zip"
                                  className="hidden"
                                  disabled={uploadingItemKraId === (item.kraId || item.id)}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      handleFileUpload(item.kraId || item.id, e.target.files[0]);
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Manager Rating & Comments (Editable during manager review) */}
                      {(isManagerEditing || item.managerComments || item.managerRating) && (
                        <div className="p-3.5 bg-amber-50/70 rounded-lg border border-amber-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-900">Reporting Authority Evaluation:</span>
                            {isManagerEditing ? (
                              <div className="flex items-center gap-2">
                                <span className="text-slate-600 font-semibold">Score (/5):</span>
                                <input
                                  type="number"
                                  step="0.1"
                                  min="1"
                                  max="5"
                                  value={kraState.managerRating ?? item.managerRating ?? 4.0}
                                  onChange={(e) =>
                                    setReviewItemsForm({
                                      ...reviewItemsForm,
                                      [item.kraId || item.id]: {
                                        ...kraState,
                                        managerRating: Number(e.target.value),
                                      },
                                    })
                                  }
                                  className="w-16 p-1 bg-white border border-amber-300 rounded text-center font-bold"
                                />
                              </div>
                            ) : (
                              <span className="font-bold text-amber-900">
                                Verified: {item.managerRating || '4.5'}/5.0 ★
                              </span>
                            )}
                          </div>
                          {isManagerEditing ? (
                            <textarea
                              rows={2}
                              placeholder="Enter manager assessment remarks for this specific KRA deliverable..."
                              value={kraState.managerComments ?? item.managerComments ?? ''}
                              onChange={(e) =>
                                setReviewItemsForm({
                                  ...reviewItemsForm,
                                  [item.kraId || item.id]: {
                                    ...kraState,
                                    managerComments: e.target.value,
                                  },
                                })
                              }
                              className="w-full p-2 bg-white border border-amber-300 rounded outline-none"
                            />
                          ) : (
                            <p className="text-slate-700 italic">
                              "{item.managerComments || 'Reviewed and accepted by Reporting Authority.'}"
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons for Quarterly Review */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <div className="text-xs text-slate-500">
                  {quarterlyReview.status === 'APPROVED' && (
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">lock</span>
                      Quarter milestone locked. Recorded in institutional dossier.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {/* Employee Submit Button */}
                  {(quarterlyReview.status === 'DRAFT' || quarterlyReview.status === 'RETURNED') && (
                    <button
                      type="button"
                      disabled={isActionLoading}
                      onClick={handleSubmitQuarterlyReview}
                      className="px-5 py-2.5 bg-[#1d4ed8] text-white text-xs font-semibold rounded-lg hover:bg-[#0037b0] transition shadow-sm flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-base">send</span>
                      <span>Submit {selectedQuarter} Review for Manager Endorsement</span>
                    </button>
                  )}

                  {/* Manager Evaluate & Endorse / Return Buttons */}
                  {(quarterlyReview.status === 'SUBMITTED' || quarterlyReview.status === 'UNDER_REVIEW') &&
                    hasRole('REPORTING_AUTHORITY', 'HOD', 'ADMIN') && (
                      <>
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => setReturnModal({ isOpen: true, reviewId: quarterlyReview.id, type: 'QUARTERLY_REVIEW', remarks: '' })}
                          className="px-4 py-2 border border-red-300 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-50 transition"
                        >
                          Return to Employee
                        </button>
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={handleEvaluateQuarterlyReview}
                          className="px-5 py-2 bg-[#1d4ed8] text-white text-xs font-semibold rounded-lg hover:bg-[#0037b0] transition shadow-sm flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-base">rate_review</span>
                          <span>Complete Manager Evaluation & Endorse</span>
                        </button>
                      </>
                    )}

                  {/* Dean Endorse / Return Buttons */}
                  {quarterlyReview.status === 'DEAN_REVIEW' && hasRole('DEAN', 'ADMIN') && (
                    <>
                      <button
                        type="button"
                        disabled={isActionLoading}
                        onClick={() => setReturnModal({ isOpen: true, reviewId: quarterlyReview.id, type: 'QUARTERLY_REVIEW', remarks: '' })}
                        className="px-4 py-2 border border-red-300 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-50 transition"
                      >
                        Return Review
                      </button>
                      <button
                        type="button"
                        disabled={isActionLoading}
                        onClick={handleDeanEndorseQuarterlyReview}
                        className="px-5 py-2 bg-orange-600 text-white text-xs font-semibold rounded-lg hover:bg-orange-700 transition shadow-sm flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-base">verified</span>
                        <span>Dean Endorse & Lock Milestone</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: EVIDENCE & MULTI-TIER APPROVALS */}
      {activeTab === 'evidence-approvals' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">
              Academic Evidence Artifacts & Uploads ({deadlinesData?.activeCycle?.academicYear || 'Active Cycle'})
            </h3>
            <p className="text-xs text-[#747686]">
              Statutory documents and publications associated with approved Key Result Areas.
            </p>

            {approvedKRAs.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-lg text-xs text-slate-500">
                No approved KRAs currently registered. Evidence can be attached once goals are locked.
              </div>
            ) : (
              <div className="space-y-3">
                {approvedKRAs.map((k) => (
                  <div key={k.id} className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-100 font-bold text-blue-800">
                          {k.kraCode}
                        </span>
                        <span className="font-bold text-[#0b1c30]">{k.title}</span>
                      </div>
                      <p className="text-[11px] text-[#747686] mt-0.5">{k.kpi}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        Weightage: {k.weightage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
            <h3 className="text-sm font-bold text-[#0b1c30]">Multi-Tier Governance Workflow</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">1</span>
                <div>
                  <p className="font-bold text-[#0b1c30]">1. Employee / Faculty Submission</p>
                  <p className="text-[#747686] text-[11px]">Proposes goals within 5–30% bounds; total 100%.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">2</span>
                <div>
                  <p className="font-bold text-[#0b1c30]">2. Reporting Authority Endorsement</p>
                  <p className="text-[#747686] text-[11px]">Evaluates KPIs and forwards to Central HR.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-purple-700 text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">3</span>
                <div>
                  <p className="font-bold text-[#0b1c30]">3. Central HR Weightage Verification</p>
                  <p className="text-[#747686] text-[11px]">Statutory validation of 5–30% per goal and 100% total.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-orange-600 text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">4</span>
                <div>
                  <p className="font-bold text-[#0b1c30]">4. Dean Academic Endorsement</p>
                  <p className="text-[#747686] text-[11px]">Applied to Faculty members under University statute.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">5</span>
                <div>
                  <p className="font-bold text-[#0b1c30]">5. Final Goal Lock & Quarterly Tracking</p>
                  <p className="text-[#747686] text-[11px]">Approved milestones tracked across Q1–Q4.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          MODALS
      ========================================== */}

      {/* 1. APPROVAL HISTORY TIMELINE MODAL (Step 17) */}
      {historyModalKra && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-slate-100 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">KRA Workflow Audit Trail</h3>
                <p className="text-xs text-[#747686]">{historyModalKra.kraCode} • {historyModalKra.title}</p>
              </div>
              <button
                onClick={() => setHistoryModalKra(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {!historyModalKra.approvalHistory || historyModalKra.approvalHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <span className="material-symbols-outlined text-3xl text-slate-400">hourglass_empty</span>
                  <p className="mt-2 font-medium">No state transitions recorded yet.</p>
                </div>
              ) : (
                historyModalKra.approvalHistory.map((h: any, idx: number) => (
                  <div key={h.id || idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0b1c30] uppercase text-[10px] tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-900">
                        {h.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(h.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-medium">
                      <span>Role: <strong>{h.actorRole}</strong></span>
                      <span>•</span>
                      <span>Transition: {h.previousStatus} → <strong>{h.newStatus}</strong></span>
                    </div>
                    {h.comments && (
                      <p className="text-slate-700 italic bg-white p-2 rounded border border-slate-100 mt-1">
                        "{h.comments}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setHistoryModalKra(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold text-xs"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. RETURN REMARKS MODAL */}
      {returnModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4 border border-slate-100">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-red-700 flex items-center gap-1.5">
                <span className="material-symbols-outlined">assignment_return</span>
                Return for Revision
              </h3>
              <button onClick={() => setReturnModal(null)} className="text-slate-400 hover:text-slate-700">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Please enter mandatory justification and guidance for the employee. Minimum 5 characters required.
            </p>

            <div>
              <label className="font-semibold text-xs text-slate-700 block mb-1">
                Return Remarks <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Clarify required corrections, metric adjustments or evidence shortcomings..."
                value={returnModal.remarks}
                onChange={(e) => setReturnModal({ ...returnModal, remarks: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs outline-none focus:bg-white focus:ring-2 focus:ring-red-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReturnModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionLoading || returnModal.remarks.trim().length < 5}
                onClick={handleConfirmReturn}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs"
              >
                Confirm Return
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REVISION REQUEST MODAL (Mid-Year Unlock, Step 7) */}
      {revisionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4 border border-slate-100">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0b1c30] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-600">lock_open</span>
                Request Mid-Year Goal Revision
              </h3>
              <button onClick={() => setRevisionModal(null)} className="text-slate-400 hover:text-slate-700">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Approved goals are locked under university policy. Submitting this request allows Central HR to review and authorize an unlock for target revision.
            </p>

            <div>
              <label className="font-semibold text-xs text-slate-700 block mb-1">
                Justification for Goal Revision <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Explain academic or operational changes necessitating target modification..."
                value={revisionModal.reason}
                onChange={(e) => setRevisionModal({ ...revisionModal, reason: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRevisionModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionLoading || revisionModal.reason.trim().length < 5}
                onClick={handleRequestRevision}
                className="px-4 py-2 bg-[#1d4ed8] hover:bg-[#0037b0] disabled:opacity-50 text-white rounded-lg font-semibold text-xs"
              >
                Submit Request to HR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. HR WEIGHTAGE VERIFICATION MODAL (Step 4) */}
      {hrVerifyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4 border border-slate-100">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-purple-900 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-purple-700">verified_user</span>
                Central HR Statutory Verification
              </h3>
              <button onClick={() => setHrVerifyModal(null)} className="text-slate-400 hover:text-slate-700">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200 text-xs space-y-1.5 text-purple-950">
              <p><strong>Goal:</strong> {hrVerifyModal.kra.title}</p>
              <p><strong>Weightage:</strong> {hrVerifyModal.kra.weightage}% (Limit: 5%–30%)</p>
              <p><strong>Cumulative Set:</strong> {totalWeightage}% / 100%</p>
            </div>

            <p className="text-xs text-slate-600">
              {totalWeightage === 100
                ? '✓ All statutory conditions met. Verification will forward goal to Dean (if Faculty) or lock directly.'
                : `⚠️ Current total weightage is ${totalWeightage}% (must equal exactly 100%). Return with remarks if correction is needed.`}
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isActionLoading}
                onClick={() => {
                  const id = hrVerifyModal.kra.id;
                  setHrVerifyModal(null);
                  setReturnModal({ isOpen: true, kraId: id, type: 'KRA', remarks: '' });
                }}
                className="px-3 py-2 border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg"
              >
                Return to Employee
              </button>
              <button
                type="button"
                disabled={isActionLoading}
                onClick={() => handleHRVerifyKRA(hrVerifyModal.kra.id, 'VERIFY', 'Verified by Central HR')}
                className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                Verify & Advance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
