import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { evaluationMatrixService, outboxService, payrollService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { AppraisalTimeline } from '../common/AppraisalTimeline.tsx';
import { ApprovalHistory } from '../common/ApprovalHistory.tsx';

export const EvaluationMatrixView: React.FC = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dossier' | 'decision' | 'batch'>('dossier');
  const [matrices, setMatrices] = useState<any[]>([]);
  const [activeMatrix, setActiveMatrix] = useState<any>(null);
  const [outboxEvents, setOutboxEvents] = useState<any[]>([]);
  const [isSyncingOutbox, setIsSyncingOutbox] = useState(false);
  const [incrementTier, setIncrementTier] = useState('merit_10');
  const [remarks, setRemarks] = useState(
    'Approved for Grade A merit appraisal. Excellent student satisfaction and NAAC contribution.'
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnRemarks, setReturnRemarks] = useState('Clarification requested regarding research journal proof.');
  const [sanctionLetter, setSanctionLetter] = useState<any>(null);
  const [isLetterModalOpen, setIsLetterModalOpen] = useState(false);
  const [isLoadingLetter, setIsLoadingLetter] = useState(false);

  // Batch states
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const [batchIncrementTier, setBatchIncrementTier] = useState('merit_10');
  const [isBatchSubmitting, setIsBatchSubmitting] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; desc: string } | null>(null);

  // Dean review states
  const [deanRecommendation, setDeanRecommendation] = useState<'RECOMMENDED' | 'NOT_RECOMMENDED' | 'CLARIFICATION_REQUIRED'>('RECOMMENDED');
  const [deanRemarks, setDeanRemarks] = useState('School Dean endorses faculty academic output, peer collaboration, and longitudinal student mentorship.');
  const [isDeanSubmitting, setIsDeanSubmitting] = useState(false);

  useEffect(() => {
    loadMatrices();
    loadOutbox();
  }, []);

  useEffect(() => {
    if (id) {
      loadSpecificMatrix(id);
    }
  }, [id]);

  async function loadSpecificMatrix(matrixId: string) {
    try {
      const detail = await evaluationMatrixService.getMatrixById(matrixId);
      if (detail) {
        setActiveMatrix(detail);
      }
    } catch (err) {
      console.error('Failed to load matrix detail:', err);
    }
  }

  async function loadOutbox() {
    try {
      const events = await outboxService.getEvents();
      setOutboxEvents(events || []);
    } catch (err) {
      console.error('Failed to load outbox events:', err);
    }
  }

  async function loadMatrices() {
    try {
      const list = await evaluationMatrixService.getMatrices();
      setMatrices(list || []);
      const targetId = id || list?.[0]?.id;
      if (targetId) {
        await loadSpecificMatrix(targetId);
      }
    } catch (err) {
      console.error('Failed to load matrices:', err);
    }
  }

  async function handleSyncOutbox(id: string) {
    setIsSyncingOutbox(true);
    try {
      await outboxService.syncEvent(id);
      await loadOutbox();
      setFeedback({
        title: 'Module I Synchronized',
        desc: 'Appraisal outcome payload has been marked SYNCED with Module I Core HR/Payroll system.',
      });
    } catch (err: any) {
      alert(err.message || 'Sync failed');
    } finally {
      setIsSyncingOutbox(false);
    }
  }

  const handleDispatchPayrollSync = async () => {
    if (!activeMatrix) return;
    setIsSyncingOutbox(true);
    try {
      const res = await payrollService.dispatchSync(activeMatrix.id);
      await loadOutbox();
      setFeedback({
        title: 'Payroll Payload Dispatched (HMAC Signed)',
        desc: `Compensation adjustment payload (${res.payload?.syncId}) signed with SHA-256 HMAC and synchronized to Module I Core HR & Payroll.`,
      });
    } catch (err: any) {
      alert(err.message || 'Payroll dispatch failed');
    } finally {
      setIsSyncingOutbox(false);
    }
  };

  const handleViewSanctionLetter = async (matrixId?: string) => {
    const targetId = matrixId || activeMatrix?.id;
    if (!targetId) return;
    setIsLoadingLetter(true);
    try {
      const letter = await evaluationMatrixService.getSanctionLetter(targetId);
      setSanctionLetter(letter);
      setIsLetterModalOpen(true);
    } catch (err: any) {
      alert(err.message || 'Failed to load sanction letter');
    } finally {
      setIsLoadingLetter(false);
    }
  };

  const handleConfirmApproval = async () => {
    if (!activeMatrix) return;
    setIsSubmitting(true);
    try {
      await evaluationMatrixService.submitDecision(activeMatrix.id, {
        decision: 'APPROVED',
        incrementTier,
        remarks,
      });
      setIsModalOpen(false);
      setFeedback({
        title: 'Appraisal Approved & Locked',
        desc: `Score ${activeMatrix.totalScore}/300 committed to institutional registry. Appraisal outcome queued in Integration Outbox for Core HR sync.`,
      });
      await loadMatrices();
    } catch (err: any) {
      alert(err.message || 'Failed to submit decision');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReturn = async () => {
    if (!activeMatrix) return;
    setIsSubmitting(true);
    try {
      await evaluationMatrixService.returnMatrix(activeMatrix.id, returnRemarks);
      setIsReturnModalOpen(false);
      setFeedback({
        title: 'Appraisal Returned for Revision',
        desc: `Matrix returned to Dean/Committee with remarks: "${returnRemarks}".`,
      });
      await loadMatrices();
    } catch (err: any) {
      alert(err.message || 'Failed to return matrix');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBatchApproval = async () => {
    if (selectedBatchIds.length === 0) {
      alert('Please select at least one faculty matrix for batch execution.');
      return;
    }
    setIsBatchSubmitting(true);
    try {
      const res = await evaluationMatrixService.submitBatchDecision({
        matrixIds: selectedBatchIds,
        decision: 'APPROVED',
        incrementTier: batchIncrementTier,
        remarks: 'Batch confirmed and signed off by University Executive Council.',
      });
      setFeedback({
        title: 'Batch Appraisal Authorization Complete',
        desc: `Successfully processed ${res.processedCount} faculty matrices with ${
          batchIncrementTier === 'merit_10' ? 'Merit 10%' : 'Standard 8%'
        } increment.`,
      });
      setSelectedBatchIds([]);
      await loadMatrices();
    } catch (err: any) {
      alert(err.message || 'Failed to execute batch approval');
    } finally {
      setIsBatchSubmitting(false);
    }
  };

  const handleSelectAllBatch = () => {
    if (selectedBatchIds.length === matrices.length) {
      setSelectedBatchIds([]);
    } else {
      setSelectedBatchIds(matrices.map((m) => m.id));
    }
  };

  const handleDeanSubmit = async () => {
    if (!activeMatrix) return;
    setIsDeanSubmitting(true);
    try {
      await evaluationMatrixService.submitDeanReview(activeMatrix.id, {
        recommendation: deanRecommendation,
        remarks: deanRemarks,
      });
      setFeedback({
        title: 'Dean Academic Review Submitted',
        desc: `Academic endorsement successfully recorded for ${activeMatrix.faculty?.name || 'Faculty'}. Dossier forwarded to Management.`,
      });
      await loadMatrices();
    } catch (err: any) {
      alert(err.message || 'Failed to submit Dean review');
    } finally {
      setIsDeanSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Header */}
      <div className="w-full bg-[#dce9ff] px-6 py-2.5 flex items-center justify-between text-[#0b1c30] text-xs">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#1d4ed8] text-lg">shield_with_heart</span>
          <p>
            <span className="font-bold text-[#1d4ed8]">AY 2026–27 Cycle Stage:</span> Executive Management Final Authorization & Increment Sanctions.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[#747686] uppercase">UGC PBAS Ref: TNU-PBAS-0914-26</span>
          <span className="px-2 py-0.5 rounded-full bg-white text-[#1d4ed8] font-bold shadow-sm">Audit Verified</span>
        </div>
      </div>

      <div className="px-6 md:px-8 py-4 space-y-6 max-w-7xl mx-auto w-full">
        {/* Navigation Breadcrumbs & Subtabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1 text-[11px] text-[#747686] font-semibold">
              <span>PORTAL</span>
              <span>/</span>
              <span>EVALUATION MATRIX</span>
              <span>/</span>
              <span className="text-[#1d4ed8]">
                {activeMatrix?.faculty?.employeeCode || 'FAC001'} DOSSIER
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0b1c30] tracking-tight mt-0.5">
              Faculty Appraisal Decision Dossier
            </h2>
          </div>

          <div className="flex items-center bg-[#eff4ff] p-1 rounded-xl shadow-sm text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('dossier')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                activeTab === 'dossier'
                  ? 'bg-white text-[#1d4ed8] shadow-sm'
                  : 'text-[#747686] hover:text-[#0b1c30]'
              }`}
            >
              Evaluation Matrix Dossier
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('decision')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                activeTab === 'decision'
                  ? 'bg-white text-[#1d4ed8] shadow-sm'
                  : 'text-[#747686] hover:text-[#0b1c30]'
              }`}
            >
              Final Decision & Increment
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('batch')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                activeTab === 'batch'
                  ? 'bg-white text-[#1d4ed8] shadow-sm'
                  : 'text-[#747686] hover:text-[#0b1c30]'
              }`}
            >
              <span>Batch Matrix Sign-off</span>
              <span className="px-1.5 py-0.2 bg-[#eff4ff] text-[#434655] rounded-full text-[10px] font-bold">
                {matrices.length}
              </span>
            </button>
          </div>
        </div>

        {feedback && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <div>
              <p className="font-bold">{feedback.title}</p>
              <p>{feedback.desc}</p>
            </div>
            <button onClick={() => setFeedback(null)} className="font-bold underline text-xs">
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: Evaluation Matrix Dossier */}
        {activeTab === 'dossier' && (
          <div className="space-y-6">
            {/* Visual Workflow Timeline */}
            <AppraisalTimeline
              workflowType="MATRIX"
              currentStatus={activeMatrix?.status || 'MATRIX_READY'}
            />

            <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border border-[#eff4ff]">
              <div className="flex items-center gap-4">
                <img
                  className="w-16 h-16 rounded-xl object-cover shadow-sm ring-2 ring-[#eff4ff]"
                  alt={activeMatrix?.faculty?.user?.name || 'Faculty'}
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDnUjL5cOeXCTodTKkCPwgtGFVl5fIuq0Xb0qAHtanbWlHLOTC9zq7xBiG6iJ2ggxMXmoLvbGWzf9OLTaHjEgYEIhXKmo6PHHjPwlxS9o7MhqBi1gkCc4bjNKYdKo2TQcdUZaq3UCGq2jzQVHr5DV-ceDLdPzQf7X31WLyIdl9oX44oJASv6WZRzKHVY6GC5Bv9qaWqnPZcVuL5pOo-XeiUWtmkqsLaPa0yYw9twQfnfrEZUV6PDJwm"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-[#0b1c30]">
                      {activeMatrix?.faculty?.user?.name || 'Dr. Rahul Sen'}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#1d4ed8] text-[10px] font-bold">
                      {activeMatrix?.faculty?.employeeCode || 'FAC001'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#eff4ff] text-[#434655] text-[10px]">
                      Cycle 2026–27
                    </span>
                  </div>
                  <p className="text-xs text-[#434655]">
                    {activeMatrix?.faculty?.designation || 'Associate Professor'} •{' '}
                    {activeMatrix?.faculty?.department?.departmentName || 'Computer Science & Engineering'}
                  </p>
                  <p className="text-[11px] text-[#747686]">Joined: 01 Jun 2023 • Ph.D. (IIT Kharagpur)</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-[#eff4ff] p-4 rounded-xl shrink-0">
                <div className="text-right">
                  <p className="text-[10px] text-[#747686] uppercase font-bold">Total Composite Score</p>
                  <div className="text-3xl font-bold text-[#1d4ed8]">
                    {activeMatrix?.totalScore || 222} <span className="text-base text-[#747686]">/300</span>
                  </div>
                  <p className="text-xs font-bold text-[#1d4ed8]">
                    {(((activeMatrix?.totalScore || 222) / 300) * 100).toFixed(1)}% Overall Achievement
                  </p>
                </div>
                <div className="h-10 w-px bg-[#c4c5d7]"></div>
                <div>
                  <p className="text-[10px] text-[#747686] uppercase font-bold">Performance Band</p>
                  <span className="inline-block mt-1 px-2.5 py-1 bg-white text-[#1d4ed8] rounded-lg text-xs font-bold shadow-sm">
                    {activeMatrix?.performanceCategory || 'Very Good (Band A)'}
                  </span>
                  <p className="text-[11px] text-[#434655] mt-1">UGC Tier-1 Rating</p>
                </div>
              </div>
            </div>

            {/* Stepper */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#eff4ff]">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-bold text-[#0b1c30]">Multi-Tier Review & UGC PBAS Workflow Progression</p>
                <span className="text-[11px] text-[#1d4ed8] font-bold">Phase 4 Execution</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-[#eff4ff] rounded-xl flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center font-bold text-[10px]">✓</span>
                  <div>
                    <p className="font-bold text-[#0b1c30]">Self Appraisal</p>
                    <p className="text-[10px] text-[#747686]">Submitted 18 Aug 2026</p>
                  </div>
                </div>
                <div className="p-3 bg-[#eff4ff] rounded-xl flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center font-bold text-[10px]">✓</span>
                  <div>
                    <p className="font-bold text-[#0b1c30]">HoD & Peer</p>
                    <p className="text-[10px] text-[#747686]">Approved 04 Sep 2026</p>
                  </div>
                </div>
                <div className="p-3 bg-[#eff4ff] rounded-xl flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center font-bold text-[10px]">✓</span>
                  <div>
                    <p className="font-bold text-[#0b1c30]">ECM & HR</p>
                    <p className="text-[10px] text-[#747686]">Verified 02 Oct 2026</p>
                  </div>
                </div>
                <div className="p-3 bg-[#1d4ed8] text-white rounded-xl flex items-center gap-2 shadow-sm">
                  <span className="w-6 h-6 rounded-full bg-white text-[#1d4ed8] flex items-center justify-center font-bold text-[10px]">4</span>
                  <div>
                    <p className="font-bold">Management Council</p>
                    <p className="text-[10px] text-blue-100">
                      {activeMatrix?.status === 'APPROVED' ? 'Increment Authorized' : 'Pending Authorization'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Score Breakdown Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#0b1c30]">1. Teaching Performance</span>
                  <span className="font-bold text-[#1d4ed8] text-sm">{activeMatrix?.teachingScore || 78} / 100</span>
                </div>
                <div className="h-1.5 w-full bg-[#eff4ff] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1d4ed8] rounded-full"
                    style={{ width: `${activeMatrix?.teachingScore || 78}%` }}
                  ></div>
                </div>
                <p className="text-xs text-[#434655] pt-1">
                  <strong>Verdict:</strong> Classroom pedagogy rated exemplary; 100% course syllabus mapped to Bloom's taxonomy.
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#0b1c30]">2. Research & Publications</span>
                  <span className="font-bold text-[#1d4ed8] text-sm">{activeMatrix?.researchScore || 69} / 100</span>
                </div>
                <div className="h-1.5 w-full bg-[#eff4ff] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1d4ed8] rounded-full"
                    style={{ width: `${activeMatrix?.researchScore || 69}%` }}
                  ></div>
                </div>
                <p className="text-xs text-[#434655] pt-1">
                  <strong>Verdict:</strong> 3 Scopus-indexed papers in IEEE Transactions on Cloud Computing verified.
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#0b1c30]">3. Student Mentoring</span>
                  <span className="font-bold text-[#1d4ed8] text-sm">{activeMatrix?.studentDevelopmentScore || 32} / 50</span>
                </div>
                <div className="h-1.5 w-full bg-[#eff4ff] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1d4ed8] rounded-full"
                    style={{ width: `${((activeMatrix?.studentDevelopmentScore || 32) / 50) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-[#434655] pt-1">
                  <strong>Verdict:</strong> Supervised 4 B.Tech capstone projects; conducted 22 documented mentoring sessions.
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#0b1c30]">4. Institutional Contribution</span>
                  <span className="font-bold text-[#1d4ed8] text-sm">
                    {activeMatrix?.institutionalContributionScore || 43} / 50
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#eff4ff] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1d4ed8] rounded-full"
                    style={{ width: `${((activeMatrix?.institutionalContributionScore || 43) / 50) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-[#434655] pt-1">
                  <strong>Verdict:</strong> NAAC Criterion 3 departmental coordinator; member of University Examination Board.
                </p>
              </div>
            </div>

            {/* Committee Status & Action Footer */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <span className="font-bold text-[#0b1c30] block">Official Sanction Letter</span>
                <p className="text-[#434655]">
                  Statutory University letter signed with SHA-256 seal for Career Advancement and Payroll records.
                </p>
                <button
                  type="button"
                  onClick={() => handleViewSanctionLetter()}
                  disabled={isLoadingLetter}
                  className="w-full py-1.5 px-3 rounded-lg bg-[#eff4ff] text-[#1d4ed8] font-bold hover:bg-[#dce9ff] transition-all flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">description</span>
                  <span>{isLoadingLetter ? 'Generating...' : 'View Sanction Letter'}</span>
                </button>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <span className="font-bold text-[#0b1c30] block">Cryptographic Payroll Dispatch</span>
                <p className="text-[#434655]">
                  Generates SHA-256 HMAC signature for Module I Core HR/Payroll synchronization.
                </p>
                <button
                  type="button"
                  onClick={handleDispatchPayrollSync}
                  disabled={isSyncingOutbox}
                  className="w-full py-1.5 px-3 rounded-lg bg-[#eff4ff] text-[#1d4ed8] font-bold hover:bg-[#dce9ff] transition-all flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">send_and_archive</span>
                  <span>{isSyncingOutbox ? 'Signing...' : 'Dispatch HMAC Payroll Sync'}</span>
                </button>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#eff4ff] space-y-2">
                <span className="font-bold text-[#0b1c30] block">Executive Decision Status</span>
                <p className="text-[#434655]">
                  Current Status: <strong className="text-[#1d4ed8]">{activeMatrix?.status || 'SENT_TO_MANAGEMENT'}</strong>
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsReturnModalOpen(true)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-amber-50 text-amber-800 font-bold hover:bg-amber-100 text-[11px]"
                  >
                    Return
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('decision')}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0] text-[11px]"
                  >
                    Authorize
                  </button>
                </div>
              </div>
            </div>

            {/* Immutable Workflow & Approval History */}
            {activeMatrix?.id && (
              <ApprovalHistory
                module="EVALUATION_MATRIX"
                recordId={activeMatrix.id}
                title={`Executive Evaluation Matrix Audit Trail (${activeMatrix.faculty?.user?.name || 'Faculty'})`}
              />
            )}
          </div>
        )}

        {/* TAB 2: Final Decision & Increment Workspace */}
        {activeTab === 'decision' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: 3-Year Trend (Col 5) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-xl shadow-sm border border-[#eff4ff] space-y-4">
              <h3 className="text-base font-bold text-[#0b1c30]">Multi-Year Performance Trend</h3>
              <p className="text-xs text-[#747686]">UGC PBAS longitudinal growth across 3 cycles.</p>

              <div className="p-4 bg-[#eff4ff] rounded-xl space-y-3">
                <div className="flex justify-between items-end h-36 px-4">
                  <div className="flex flex-col items-center gap-1 w-14">
                    <span className="text-xs font-bold text-[#0b1c30]">70%</span>
                    <div className="w-full bg-[#dce9ff] rounded-t-lg h-24 flex items-end">
                      <div className="w-full bg-[#545c72] h-[70%] rounded-t-lg"></div>
                    </div>
                    <span className="text-[11px] text-[#747686]">AY 2024</span>
                  </div>

                  <div className="flex flex-col items-center gap-1 w-14">
                    <span className="text-xs font-bold text-[#0b1c30]">72%</span>
                    <div className="w-full bg-[#dce9ff] rounded-t-lg h-24 flex items-end">
                      <div className="w-full bg-[#1d4ed8] h-[72%] rounded-t-lg"></div>
                    </div>
                    <span className="text-[11px] text-[#747686]">AY 2025</span>
                  </div>

                  <div className="flex flex-col items-center gap-1 w-14">
                    <span className="text-xs font-bold text-[#1d4ed8]">74%</span>
                    <div className="w-full bg-[#dce9ff] rounded-t-lg h-24 flex items-end">
                      <div className="w-full bg-[#1d4ed8] h-[74%] rounded-t-lg"></div>
                    </div>
                    <span className="text-[11px] font-bold text-[#1d4ed8]">AY 2026</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#c4c5d7] flex justify-between items-center text-xs">
                  <span className="text-[#434655]">3-Year Trajectory:</span>
                  <span className="font-bold text-[#1d4ed8]">+4.0% Steady Upward Arc</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#eff4ff] space-y-2 text-xs">
                <span className="font-bold text-[#0b1c30] block">Official Verification Documents</span>
                <p className="text-[#747686] text-[11px]">
                  All self-appraisal claims and evidentiary artifacts verified by Department HoD and ECM Coordinator.
                </p>
                <button
                  type="button"
                  onClick={() => handleViewSanctionLetter()}
                  className="w-full py-1.5 rounded-lg bg-[#eff4ff] text-[#1d4ed8] font-bold hover:bg-[#dce9ff]"
                >
                  Preview Sanction Letter
                </button>
              </div>
            </div>

            {/* Right: Decision Form (Col 7) */}
            <div className="lg:col-span-7 bg-white p-6 rounded-xl shadow-sm border border-[#eff4ff] space-y-4">
              {user?.role === 'DEAN' ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#1d4ed8]">school</span>
                    <div>
                      <h3 className="text-base font-bold text-[#0b1c30]">School Dean Academic Endorsement</h3>
                      <p className="text-xs text-[#747686]">Academic governance, peer review endorsement, and promotion recommendations.</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#0b1c30]">Dean Academic Recommendation</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      {[
                        { id: 'RECOMMENDED', title: 'Recommended', desc: 'Endorse for merit increment' },
                        { id: 'NOT_RECOMMENDED', title: 'Not Recommended', desc: 'Does not meet PBAS threshold' },
                        { id: 'CLARIFICATION_REQUIRED', title: 'Need Clarification', desc: 'Return to HoD/Faculty' },
                      ].map((rec) => (
                        <label
                          key={rec.id}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                            deanRecommendation === rec.id
                              ? 'border-[#1d4ed8] bg-[#eff4ff] ring-1 ring-[#1d4ed8]'
                              : 'border-[#c4c5d7]/50 hover:bg-[#eff4ff]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-[#0b1c30]">
                            <input
                              type="radio"
                              name="deanRec"
                              checked={deanRecommendation === rec.id}
                              onChange={() => setDeanRecommendation(rec.id as any)}
                            />
                            <span>{rec.title}</span>
                          </div>
                          <p className="text-[10px] text-[#747686] mt-1">{rec.desc}</p>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#0b1c30]">Dean Assessment & Standing Remarks</label>
                    <textarea
                      rows={4}
                      value={deanRemarks}
                      onChange={(e) => setDeanRemarks(e.target.value)}
                      placeholder="Add academic leadership remarks..."
                      className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] text-xs text-[#0b1c30] outline-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDeanSubmit}
                      disabled={isDeanSubmitting}
                      className="px-5 py-2.5 bg-[#1d4ed8] text-white text-xs font-bold rounded-lg hover:bg-[#0037b0] shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-base">how_to_reg</span>
                      <span>{isDeanSubmitting ? 'Recording Endorsement...' : 'Submit Dean Endorsement'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-base font-bold text-[#0b1c30]">Management Final Assessment & Authorization</h3>
                  <p className="text-xs text-[#747686]">Configure executive appraisal verdict and increment authorization.</p>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#0b1c30]">Management Assessment Remarks</label>
                    <textarea
                      rows={3}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] text-xs text-[#0b1c30] outline-none"
                    />
                  </div>

                  {/* Increment Tier Radios */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#0b1c30]">Annual Increment Authorization</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        { id: 'standard_8', title: 'Standard Increment', pct: '8%', desc: 'Recommended for satisfactory band.' },
                        { id: 'merit_10', title: 'Merit Increment', pct: '10%', desc: 'Special entitlement for Band A.' },
                        { id: 'research_special', title: 'Special Research', pct: '+12%', desc: 'High Impact Q1 journals or patent.' },
                        { id: 'hold_review', title: 'Hold for Review', pct: 'Freeze', desc: 'Defer decision pending audit.' },
                      ].map((opt) => (
                        <label
                          key={opt.id}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2 ${
                            incrementTier === opt.id
                              ? 'border-[#1d4ed8] bg-[#eff4ff] ring-1 ring-[#1d4ed8]'
                              : 'border-[#c4c5d7]/50 hover:bg-[#eff4ff]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="increment"
                            checked={incrementTier === opt.id}
                            onChange={() => setIncrementTier(opt.id)}
                            className="mt-0.5"
                          />
                          <div>
                            <div className="flex items-center gap-1 font-bold text-[#0b1c30]">
                              <span>{opt.title}</span>
                              <span className="text-[10px] text-[#1d4ed8]">({opt.pct})</span>
                            </div>
                            <p className="text-[11px] text-[#747686]">{opt.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 flex justify-between items-center">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsReturnModalOpen(true)}
                        className="px-3.5 py-2 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                      >
                        Return for Revision
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(true)}
                      className="px-5 py-2 bg-[#1d4ed8] text-white text-xs font-bold rounded-lg hover:bg-[#0037b0] shadow-sm flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-base">verified</span>
                      <span>Approve Final Appraisal</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Batch Matrix Compilation */}
        {activeTab === 'batch' && (
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-4 border border-[#eff4ff]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">
                  Batch Matrix Increment Authorization & Sign-off
                </h3>
                <p className="text-xs text-[#747686]">
                  Select multiple dossiers for executive council bulk increment authorization.
                </p>
              </div>

              {/* Batch Action Toolbar */}
              <div className="flex items-center gap-2 text-xs">
                <select
                  value={batchIncrementTier}
                  onChange={(e) => setBatchIncrementTier(e.target.value)}
                  className="p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] font-semibold text-xs outline-none"
                >
                  <option value="merit_10">Merit Academic (+10%)</option>
                  <option value="standard_8">Standard Annual (+8%)</option>
                  <option value="research_special">Special Research (+12%)</option>
                </select>

                <button
                  type="button"
                  onClick={handleBatchApproval}
                  disabled={isBatchSubmitting || selectedBatchIds.length === 0}
                  className="px-4 py-2 bg-[#1d4ed8] text-white font-bold rounded-lg hover:bg-[#0037b0] shadow-sm disabled:opacity-50 flex items-center gap-1"
                >
                  <span>Authorize Selected ({selectedBatchIds.length})</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b">
                    <th className="py-3 px-4 w-10">
                      <input
                        type="checkbox"
                        checked={selectedBatchIds.length > 0 && selectedBatchIds.length === matrices.length}
                        onChange={handleSelectAllBatch}
                      />
                    </th>
                    <th className="py-3 px-4">Faculty ID & Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Composite Pts</th>
                    <th className="py-3 px-4">Band</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ff]">
                  {matrices.map((m) => {
                    const isSelected = selectedBatchIds.includes(m.id);
                    return (
                      <tr key={m.id} className="hover:bg-[#eff4ff]/40">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              setSelectedBatchIds((prev) =>
                                isSelected ? prev.filter((id) => id !== m.id) : [...prev, m.id]
                              );
                            }}
                          />
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1d4ed8]">
                          {m.faculty?.user?.name || 'Faculty Member'}
                          <span className="block text-[10px] text-[#747686] font-normal">
                            {m.faculty?.employeeCode}
                          </span>
                        </td>
                        <td className="py-3 px-4">{m.faculty?.department?.departmentName || 'Engineering'}</td>
                        <td className="py-3 px-4 font-bold text-[#0b1c30]">
                          {m.totalScore} / 300
                          <span className="block text-[10px] text-[#747686]">
                            {(((m.totalScore || 0) / 300) * 100).toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold">{m.performanceCategory}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              m.status === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : m.status === 'RETURNED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-[#dce9ff] text-[#1d4ed8]'
                            }`}
                          >
                            {m.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            onClick={() => handleViewSanctionLetter(m.id)}
                            className="px-2 py-1 bg-[#eff4ff] text-[#1d4ed8] rounded text-[11px] font-semibold hover:bg-[#dce9ff]"
                          >
                            Letter
                          </button>
                          <button
                            onClick={() => {
                              setActiveMatrix(m);
                              setActiveTab('decision');
                              navigate(`/evaluation-matrix/${m.id}`);
                            }}
                            className="px-2.5 py-1 bg-[#1d4ed8] text-white rounded text-[11px] font-semibold hover:bg-[#0037b0] transition-colors"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#1d4ed8] flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-2xl">gavel</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">Approve Final Appraisal?</h3>
                <p className="text-xs text-[#747686]">Academic Year 2026–27 Official Authorization</p>
              </div>
            </div>

            <div className="bg-[#eff4ff] p-4 rounded-xl text-xs space-y-2 text-[#0b1c30]">
              <p>
                This will finalize <strong>{activeMatrix?.faculty?.user?.name}’s</strong> performance score of{' '}
                <strong>{activeMatrix?.totalScore}/300 ({activeMatrix?.performanceCategory})</strong> and queue payroll
                synchronization.
              </p>
              <div className="pt-2 border-t border-[#c4c5d7] space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#747686]">Assigned Increment:</span>
                  <span className="font-bold text-[#1d4ed8]">
                    {incrementTier === 'merit_10'
                      ? 'Merit (+10%)'
                      : incrementTier === 'research_special'
                      ? 'Special Research (+12%)'
                      : 'Standard (+8%)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747686]">Effective Month:</span>
                  <span className="font-bold">November 2026</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold hover:bg-[#dce9ff]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmApproval}
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0] shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? 'Finalizing...' : 'Confirm & Finalize Approval'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return for Revision Modal */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-2xl">assignment_return</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">Return Appraisal Dossier for Revision?</h3>
                <p className="text-xs text-[#747686]">Will route back to Dean and ECM Committee</p>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-[#0b1c30]">Required Revision Remarks</label>
              <textarea
                rows={3}
                value={returnRemarks}
                onChange={(e) => setReturnRemarks(e.target.value)}
                placeholder="State the audit deficiency or clarification needed..."
                className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] text-xs outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold hover:bg-[#dce9ff]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting || !returnRemarks.trim()}
                onClick={handleConfirmReturn}
                className="px-5 py-2 rounded-lg bg-amber-700 text-white font-bold hover:bg-amber-800 shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? 'Returning...' : 'Submit Return Notice'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Increment Sanction Letter Modal */}
      {isLetterModalOpen && sanctionLetter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl space-y-6 my-8 border border-[#c4c5d7]">
            {/* University Letterhead */}
            <div className="text-center border-b pb-4 border-[#0b1c30]/20 space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-[#0b1c30]">THE NEOTIA UNIVERSITY</h2>
              <p className="text-xs text-[#434655]">
                Sarisha, Diamond Harbour Road, 24 Parganas (South), West Bengal – 743368
              </p>
              <p className="text-[11px] font-semibold text-[#1d4ed8]">
                DIRECTORATE OF HUMAN RESOURCES & ACADEMIC AUDIT
              </p>
              <div className="pt-2 flex justify-between text-[11px] text-[#747686]">
                <span>Ref: <strong>{sanctionLetter.referenceNumber}</strong></span>
                <span>Date of Issue: <strong>{sanctionLetter.issueDate}</strong></span>
              </div>
            </div>

            {/* Letter Title */}
            <div className="text-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0b1c30] underline underline-offset-4">
                OFFICIAL ANNUAL PERFORMANCE INCREMENT SANCTION ORDER
              </h3>
              <p className="text-[11px] text-[#747686] mt-0.5">
                Pursuant to UGC Regulations (2018) & Institutional CAS Performance Rubrics
              </p>
            </div>

            {/* Body */}
            <div className="space-y-3 text-xs text-[#0b1c30] leading-relaxed">
              <p>
                To,
                <br />
                <strong>{sanctionLetter.faculty.name}</strong> ({sanctionLetter.faculty.employeeCode})
                <br />
                {sanctionLetter.faculty.designation}
                <br />
                Department of {sanctionLetter.faculty.department}
              </p>

              <p>
                Dear Faculty Member,
                <br />
                On the recommendation of the statutory <strong>Faculty Evaluation Committee Meeting (ECM)</strong> and
                formal ratification by the <strong>University Executive Council</strong>, we are pleased to communicate
                the outcome of your comprehensive Performance Appraisal for the Academic Year{' '}
                <strong>{sanctionLetter.academicYear}</strong>.
              </p>

              {/* Score Breakdown Table */}
              <div className="border border-[#c4c5d7] rounded-lg overflow-hidden my-2">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#eff4ff] text-[#434655] font-semibold border-b border-[#c4c5d7]">
                    <tr>
                      <th className="py-2 px-3">PBAS Evaluation Category</th>
                      <th className="py-2 px-3">Max Pts</th>
                      <th className="py-2 px-3">Awarded Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff]">
                    <tr>
                      <td className="py-2 px-3">1. Teaching Performance & Curricular Pedagogy</td>
                      <td className="py-2 px-3">100</td>
                      <td className="py-2 px-3 font-semibold">{sanctionLetter.evaluationSummary.teachingScore}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3">2. Research Contribution & Indexed Publications</td>
                      <td className="py-2 px-3">100</td>
                      <td className="py-2 px-3 font-semibold">{sanctionLetter.evaluationSummary.researchScore}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3">3. Student Development & Mentorship</td>
                      <td className="py-2 px-3">50</td>
                      <td className="py-2 px-3 font-semibold">{sanctionLetter.evaluationSummary.studentDevScore}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3">4. Institutional Contribution & Governance</td>
                      <td className="py-2 px-3">50</td>
                      <td className="py-2 px-3 font-semibold">{sanctionLetter.evaluationSummary.institutionalScore}</td>
                    </tr>
                    <tr className="bg-[#eff4ff]/60 font-bold">
                      <td className="py-2 px-3">Total Composite PBAS Score</td>
                      <td className="py-2 px-3">300</td>
                      <td className="py-2 px-3 text-[#1d4ed8]">
                        {sanctionLetter.evaluationSummary.totalCompositeScore} (
                        {sanctionLetter.evaluationSummary.performanceBand})
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Sanction Clause */}
              <div className="p-3 bg-[#eff4ff] rounded-lg border border-[#dce9ff] space-y-1">
                <p className="font-bold text-[#1d4ed8]">
                  Award: {sanctionLetter.incrementAward.tierName} (+{sanctionLetter.incrementAward.percentage}.0%)
                </p>
                <p className="text-[11px] text-[#434655]">
                  Effective from <strong>{sanctionLetter.effectiveDate}</strong>, disbursed via Module I Core HR & Payroll.
                </p>
              </div>

              <div className="pt-2">
                <p className="text-[10px] text-[#747686] font-semibold">Statutory Reference & Non-Repudiation Seal:</p>
                <code className="text-[10px] bg-slate-100 p-1.5 rounded block text-[#1d4ed8] font-mono break-all mt-1">
                  {sanctionLetter.signatory.verificationHash}
                </code>
              </div>
            </div>

            {/* Signature Block */}
            <div className="pt-4 border-t border-[#eff4ff] flex justify-between items-end text-xs">
              <div>
                <p className="font-bold text-[#0b1c30]">By Order of the Vice Chancellor</p>
                <p className="text-[11px] text-[#747686]">{sanctionLetter.signatory.institution}</p>
                <p className="text-[10px] text-emerald-700 font-bold mt-1">✓ Cryptographically Signed & Locked</p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#1d4ed8] font-bold text-xs hover:bg-[#dce9ff]"
                >
                  Print Sanction Order
                </button>
                <button
                  type="button"
                  onClick={() => setIsLetterModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#0b1c30] text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvaluationMatrixView;
