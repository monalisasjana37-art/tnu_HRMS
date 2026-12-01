import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { groupDService, consolidationService, deadlineService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { AppraisalTimeline } from '../common/AppraisalTimeline.tsx';
import { ApprovalHistory } from '../common/ApprovalHistory.tsx';

export const GroupDView: React.FC = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'monthly' | 'annual'>('monthly');
  const [appraisals, setAppraisals] = useState<any[]>([]);
  const [selectedAppraisal, setSelectedAppraisal] = useState<any>(null);
  const [criteria, setCriteria] = useState<any[]>([]);
  const [reviewerRemarks, setReviewerRemarks] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedMonth, setSelectedMonth] = useState('September 2026');
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Phase 3 State
  const [deadlineInfo, setDeadlineInfo] = useState<any>(null);
  const [consolidations, setConsolidations] = useState<any[]>([]);
  const [selectedConsolidation, setSelectedConsolidation] = useState<any>(null);
  const [isConsolidating, setIsConsolidating] = useState(false);
  const [decisionRemarks, setDecisionRemarks] = useState('Approved for annual incentive based on 100% attendance and verified lab maintenance.');

  useEffect(() => {
    loadAppraisals();
    loadDeadlineInfo();
    loadConsolidations();
  }, [selectedDept, selectedStatus]);

  useEffect(() => {
    if (id) {
      loadDetail(id);
    }
  }, [id]);

  async function loadDeadlineInfo() {
    try {
      const info = await deadlineService.getGroupDStatus('September', 2026);
      setDeadlineInfo(info);
    } catch (err) {
      console.error('Failed to load deadline info:', err);
    }
  }

  async function loadConsolidations() {
    try {
      const list = await consolidationService.getConsolidations(2026);
      setConsolidations(list || []);
      if (list && list.length > 0 && !selectedConsolidation) {
        setSelectedConsolidation(list[0]);
      }
    } catch (err) {
      console.error('Failed to load annual consolidations:', err);
    }
  }

  const handleCalculateConsolidation = async () => {
    setIsConsolidating(true);
    setFeedbackMsg(null);
    try {
      await consolidationService.calculateConsolidation({ year: 2026, academicYear: '2026-27' });
      await loadConsolidations();
      setFeedbackMsg({ text: 'Annual consolidation updated for all active Group-D personnel.', type: 'success' });
    } catch (err: any) {
      setFeedbackMsg({ text: err.message || 'Failed to calculate annual consolidation', type: 'error' });
    } finally {
      setIsConsolidating(false);
    }
  };

  const handleFinalizeConsolidationDecision = async (status: 'APPROVED' | 'REJECTED') => {
    if (!selectedConsolidation) return;
    setIsSaving(true);
    setFeedbackMsg(null);
    try {
      const updated = await consolidationService.finalizeDecision(selectedConsolidation.id, {
        status,
        hrRemarks: decisionRemarks,
        managementRecommendation: selectedConsolidation.managementRecommendation,
      });
      setSelectedConsolidation(updated);
      setFeedbackMsg({ text: `Annual consolidation ${status.toLowerCase()} successfully.`, type: 'success' });
      await loadConsolidations();
    } catch (err: any) {
      setFeedbackMsg({ text: err.message || 'Failed to finalize annual decision', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  async function loadAppraisals() {
    try {
      const data = await groupDService.getAppraisals({
        department: selectedDept,
        status: selectedStatus,
      });
      setAppraisals(data || []);

      // If URL has id, use that. Otherwise load default Ramesh Das (GD001)
      const defaultId = id || selectedAppraisal?.id || data[0]?.id;
      if (defaultId) {
        await loadDetail(defaultId);
      }
    } catch (err) {
      console.error('Failed to load Group-D appraisals:', err);
    }
  }

  async function loadDetail(id: string) {
    try {
      const detail = await groupDService.getAppraisalById(id);
      setSelectedAppraisal(detail);
      setCriteria(detail.criteria || []);
      setReviewerRemarks(detail.reviewerRemarks || '');
    } catch (err) {
      console.error('Failed to load appraisal detail:', err);
    }
  }

  const handleRatingChange = (index: number, newRating: number) => {
    const updated = [...criteria];
    updated[index].rating = newRating;
    setCriteria(updated);
  };

  const handleSaveEvaluation = async () => {
    if (!selectedAppraisal) return;
    setIsSaving(true);
    setFeedbackMsg(null);
    try {
      const updated = await groupDService.evaluate(selectedAppraisal.id, {
        criteria,
        reviewerRemarks,
      });
      setSelectedAppraisal(updated);
      setFeedbackMsg({ text: `Evaluation scores saved successfully. Total: ${updated.totalScore}/50 (${updated.percentage}%)`, type: 'success' });
      await loadAppraisals();
    } catch (err: any) {
      setFeedbackMsg({ text: err.message || 'Failed to save evaluation', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleWorkflowAction = async (action: string) => {
    if (!selectedAppraisal) return;
    setIsSaving(true);
    setFeedbackMsg(null);
    try {
      const updated = await groupDService.transition(selectedAppraisal.id, action, reviewerRemarks);
      setSelectedAppraisal(updated);
      setFeedbackMsg({ text: `Appraisal status transitioned to ${updated.status}.`, type: 'success' });
      await loadAppraisals();
    } catch (err: any) {
      setFeedbackMsg({ text: err.message || 'Transition denied by workflow rules', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  // Filtered roster rows
  const filteredAppraisals = appraisals.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      item.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Calculate live preview score
  const liveRawScore = criteria.reduce((sum, c) => sum + (Number(c.rating) || 0), 0);
  const liveMaxScore = criteria.length * 5 || 50;
  const livePercentage = Math.round((liveRawScore / liveMaxScore) * 100 * 10) / 10;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[#434655] text-xs font-semibold">
            <span className="material-symbols-outlined text-sm">corporate_fare</span>
            <span>Operations & Estate</span>
            <span className="text-[#747686]">/</span>
            <span className="text-[#1d4ed8]">Group-D Performance Monitoring</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#0b1c30] tracking-tight">
            Support & Operational Staff Monthly Evaluation Workflow
          </h2>
          <p className="text-xs text-[#747686]">
            Continuous appraisal cycle governing Tier-IV personnel across university academic faculties, research labs, hostels, and administrative directorates.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={() => alert('Exporting monthly evaluation CSV summary...')}
            className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#eff4ff] text-[#0b1c30] text-xs font-semibold shadow-sm hover:bg-[#dce9ff] transition-all"
          >
            <span className="material-symbols-outlined text-base">download</span>
            <span>Export Summary (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => alert('Batch forward selected items to HOD/VP review queue.')}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-semibold shadow-sm hover:bg-[#0037b0] transition-all"
          >
            <span className="material-symbols-outlined text-base">playlist_add_check</span>
            <span>Batch Forward</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center justify-between ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <span className="font-medium">{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-xs font-bold underline ml-2">
            Dismiss
          </button>
        </div>
      )}

      {/* Phase 3 Tab Switcher & Dynamic SLA Countdown */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-[#e5eeff]">
        <div className="flex items-center gap-2 bg-[#eff4ff] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('monthly')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'monthly'
                ? 'bg-white text-[#1d4ed8] shadow-sm'
                : 'text-[#434655] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">calendar_month</span>
            <span>Monthly Reviews</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('annual')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'annual'
                ? 'bg-white text-[#1d4ed8] shadow-sm'
                : 'text-[#434655] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">analytics</span>
            <span>Annual Performance Consolidation</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#dce9ff] text-[#1d4ed8] font-bold">Phase 3</span>
          </button>
        </div>

        {/* Dynamic SLA Countdown Badge */}
        {deadlineInfo && (
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <div>
              <span className="font-bold text-[#0b1c30]">Working Days SLA: </span>
              <span className="text-[#434655]">
                {deadlineInfo.month} {deadlineInfo.year} Due 7th • Grace Period until 10th
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
              {deadlineInfo.deadlineStatus}
            </span>
          </div>
        )}
      </div>

      {activeTab === 'monthly' && (
        <>
          {/* Metric Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-[#434655] uppercase font-semibold">Total Group-D Staff</span>
              <div className="text-3xl font-bold text-[#0b1c30] mt-1">142</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#1d4ed8]">
              <span className="material-symbols-outlined text-xl">groups</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-[#747686]">
            <span className="text-[#1d4ed8] font-bold">100% active</span>
            <span>across 8 departments</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-[#434655] uppercase font-semibold">Monthly Evaluations</span>
              <div className="text-3xl font-bold text-[#0b1c30] mt-1">138</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#1d4ed8]">
              <span className="material-symbols-outlined text-xl">event_available</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-[#747686]">
            <span>Cycle: Sep 2026</span>
            <span className="text-[#1d4ed8] font-semibold">97.1% Initiated</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-[#434655] uppercase font-semibold">Pending Approval</span>
              <div className="text-3xl font-bold text-[#bb0112] mt-1">14</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-[#bb0112]">
              <span className="material-symbols-outlined text-xl">pending_actions</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-[#bb0112] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#bb0112] animate-pulse"></span>
            <span>Action Required: HOD / VP Admin</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-[#434655] uppercase font-semibold">Completed & Verified</span>
              <div className="text-3xl font-bold text-emerald-700 mt-1">124</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <span className="material-symbols-outlined text-xl">task_alt</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-[#747686]">
            <span>89.8% Processed</span>
            <span className="text-emerald-700 font-semibold">HR Synced</span>
          </div>
        </div>
      </div>

      {/* Filter & Control Deck */}
      <div className="bg-white p-4 rounded-xl shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#747686] text-base">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by Employee ID or Name..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#eff4ff] text-xs text-[#0b1c30] placeholder:text-[#747686] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none shadow-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#eff4ff] text-xs text-[#0b1c30] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none shadow-sm"
            >
              <option value="ALL">All Departments</option>
              <option value="Administration">Administration</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Security">Security</option>
              <option value="CSE Labs">Laboratory (CSE / Physics)</option>
              <option value="Housekeeping">Housekeeping</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#eff4ff] text-xs text-[#1d4ed8] font-bold focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none shadow-sm"
            >
              <option value="September 2026">September 2026</option>
              <option value="August 2026">August 2026</option>
              <option value="July 2026">July 2026</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#eff4ff] text-xs text-[#0b1c30] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none shadow-sm"
            >
              <option value="ALL">Status: All Records</option>
              <option value="DRAFT">Draft</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="HOD_REVIEW">HOD Review</option>
              <option value="VP_APPROVAL">VP Approval</option>
              <option value="HR_VERIFICATION">HR Verification</option>
              <option value="COMPLETED">Completed</option>
              <option value="RETURNED">Returned</option>
            </select>
          </div>
        </div>

        {/* Stage Buckets Quick Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 text-xs">
          <span className="text-[#434655] uppercase font-semibold text-[11px] mr-2 shrink-0">Stage Buckets:</span>
          {['ALL', 'DRAFT', 'HOD_REVIEW', 'VP_APPROVAL', 'HR_VERIFICATION', 'COMPLETED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                selectedStatus === st
                  ? 'bg-[#1d4ed8] text-white shadow-sm'
                  : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dce9ff]'
              }`}
            >
              {st === 'ALL' ? 'All (142)' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Operational Roster Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 flex items-center justify-between bg-[#eff4ff]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#1d4ed8] text-xl">table_chart</span>
            <h3 className="text-sm font-bold text-[#0b1c30]">Operational Roster & Monthly Scores</h3>
          </div>
          <span className="text-xs text-[#747686]">Showing {filteredAppraisals.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-white text-[#434655] font-semibold border-b border-[#e5eeff]">
                <th className="py-3 px-4">Employee ID</th>
                <th className="py-3 px-4">Employee Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4 text-right">Score %</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Reporting Authority</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff4ff]">
              {filteredAppraisals.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => {
                    loadDetail(item.id);
                    navigate(`/group-d/${item.id}`);
                  }}
                  className={`cursor-pointer transition-colors ${
                    selectedAppraisal?.id === item.id
                      ? 'bg-[#eff4ff]/80 font-medium'
                      : 'hover:bg-[#eff4ff]/40'
                  }`}
                >
                  <td className="py-3 px-4 font-mono font-bold text-[#1d4ed8]">{item.employeeCode}</td>
                  <td className="py-3 px-4 font-semibold text-[#0b1c30]">{item.employeeName}</td>
                  <td className="py-3 px-4 text-[#434655]">{item.departmentName}</td>
                  <td className="py-3 px-4">{item.designation}</td>
                  <td className="py-3 px-4 text-[#747686]">{item.month}</td>
                  <td className="py-3 px-4 text-right font-bold text-[#0b1c30]">{item.percentage || 0}%</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        item.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'RETURNED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-[#dce9ff] text-[#1d4ed8]'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#747686]">{item.reportingAuthorityName}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        loadDetail(item.id);
                        navigate(`/group-d/${item.id}`);
                        document.getElementById('evaluation-form')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-3 py-1 bg-[#1d4ed8] text-white rounded-md text-[11px] font-semibold hover:bg-[#0037b0] transition-colors"
                    >
                      Evaluate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Appraisal Review Form Section */}
      {selectedAppraisal && (
        <div className="space-y-4 pt-4" id="evaluation-form">
          {/* Employee Profile Header Banner */}
          <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#eff4ff] shrink-0 border border-[#e5eeff] flex items-center justify-center font-bold text-[#1d4ed8] text-xl">
                {selectedAppraisal.employeeName?.slice(0, 2).toUpperCase() || 'GD'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-[#0b1c30]">{selectedAppraisal.employeeName}</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#eff4ff] text-[#1d4ed8]">
                    ID: {selectedAppraisal.employeeCode}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#dce9ff] text-[#1d4ed8] uppercase">
                    {selectedAppraisal.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 text-xs text-[#434655]">
                  <span><strong>Dept:</strong> {selectedAppraisal.departmentName}</span>
                  <span><strong>Designation:</strong> {selectedAppraisal.designation}</span>
                  <span><strong>Cycle:</strong> {selectedAppraisal.month} {selectedAppraisal.year}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 bg-[#eff4ff] p-3 rounded-xl shrink-0">
              <div className="text-center px-2">
                <p className="text-[10px] text-[#747686] uppercase font-semibold">Self-Scored</p>
                <p className="text-base font-bold text-[#0b1c30]">45 / 50</p>
              </div>
              <div className="w-px h-6 bg-[#c4c5d7]"></div>
              <div className="text-center px-2">
                <p className="text-[10px] text-[#747686] uppercase font-semibold">Current Score</p>
                <p className="text-base font-bold text-[#1d4ed8]">{liveRawScore} / 50</p>
              </div>
              <div className="w-px h-6 bg-[#c4c5d7]"></div>
              <div className="text-center px-2">
                <p className="text-[10px] text-[#747686] uppercase font-semibold">Benchmark</p>
                <p className="text-base font-bold text-emerald-700">
                  {livePercentage >= 90 ? 'Distinction' : livePercentage >= 80 ? 'Grade A' : 'Grade B'}
                </p>
              </div>
            </div>
          </div>

          {/* Visual Workflow Timeline */}
          <AppraisalTimeline
            workflowType="GROUP_D"
            currentStatus={selectedAppraisal.status}
          />

          {/* Form and Timeline Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: 10 Criteria Inputs (Col 8) */}
            <div className="lg:col-span-8 space-y-4 bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
                <div>
                  <h4 className="text-base font-bold text-[#0b1c30]">10 Rigorous Evaluation Criteria</h4>
                  <p className="text-xs text-[#747686]">Scoring scale: 1 (Unsatisfactory) to 5 (Exemplary Performance)</p>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#eff4ff] text-[#1d4ed8] font-bold">
                  Interactive Rubric
                </span>
              </div>

              <div className="space-y-3">
                {criteria.map((c, idx) => (
                  <div key={idx} className="p-3.5 bg-[#eff4ff] rounded-xl space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-[#1d4ed8]">{c.criterion}</span>
                        <p className="text-[11px] text-[#434655]">
                          Evaluation criteria item {idx + 1} measuring institutional operational performance.
                        </p>
                      </div>

                      {/* Interactive 5-Star Rating */}
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleRatingChange(idx, star)}
                            className="focus:outline-none"
                          >
                            <span
                              className={`material-symbols-outlined text-lg cursor-pointer ${
                                star <= c.rating ? 'text-amber-500' : 'text-[#c4c5d7]'
                              }`}
                              style={{ fontVariationSettings: star <= c.rating ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              star
                            </span>
                          </button>
                        ))}
                        <span className="text-xs font-bold ml-1 text-[#0b1c30]">{c.rating}/5</span>
                      </div>
                    </div>
                    {c.remarks && (
                      <div className="bg-white p-2 rounded-lg text-[#0b1c30] text-xs">
                        <span className="font-semibold text-[#434655]">Observations:</span> {c.remarks}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Reporting Officer Assessment Comments */}
              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-bold text-[#0b1c30]">Reporting Officer Assessment Comments</label>
                <textarea
                  value={reviewerRemarks}
                  onChange={(e) => setReviewerRemarks(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#eff4ff] text-xs text-[#0b1c30] border border-[#c4c5d7] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none shadow-sm"
                  rows={3}
                  placeholder="Add confidential notes for HOD and Vice President of Administration..."
                />
              </div>

              {/* Save Scores Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveEvaluation}
                  className="px-4 py-2 bg-[#1d4ed8] text-white text-xs font-semibold rounded-lg hover:bg-[#0037b0] transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Evaluated Scores (Server Recalculate)'}
                </button>
              </div>
            </div>

            {/* Right: Score Summary Widget & Approval Timeline (Col 4) */}
            <div className="lg:col-span-4 space-y-4">
              {/* Score Gauge Card */}
              <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#0b1c30]">Monthly Score Summary</h4>
                  <span className="material-symbols-outlined text-[#1d4ed8]">analytics</span>
                </div>

                <div className="p-4 bg-[#eff4ff] rounded-xl flex items-center justify-around">
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#dce9ff]"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                      />
                      <path
                        className="text-[#1d4ed8]"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray={`${livePercentage}, 100`}
                        strokeLinecap="round"
                        strokeWidth="3.5"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-base font-bold text-[#0b1c30] leading-none">{livePercentage}%</span>
                      <span className="text-[9px] text-[#747686] uppercase font-semibold mt-0.5">Aggregated</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#747686]">Raw Points</p>
                    <p className="text-lg font-bold text-[#0b1c30]">
                      {liveRawScore} <span className="text-xs text-[#747686] font-normal">/ 50</span>
                    </p>
                    <span className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#1d4ed8] text-white">
                      {livePercentage >= 80 ? 'Grade A (Very Good)' : 'Grade B'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] text-[#434655]">
                  <div className="flex justify-between">
                    <span>Grade Distinction (&gt;90%)</span>
                    <span className="font-semibold text-[#0b1c30]">45 - 50 Pts</span>
                  </div>
                  <div className="flex justify-between text-[#1d4ed8] font-bold">
                    <span>Grade A - Very Good (80 - 89%)</span>
                    <span>40 - 44 Pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Grade B - Satisfactory (60 - 79%)</span>
                    <span>30 - 39 Pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Grade C - Needs Improvement (&lt;60%)</span>
                    <span>&lt; 30 Pts</span>
                  </div>
                </div>
              </div>

              {/* Approval Timeline */}
              <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-[#0b1c30]">Approval Timeline</h4>
                <div className="relative pl-6 space-y-5 text-xs">
                  <div className="relative">
                    <span className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                    <div className="absolute -left-3.5 top-5 w-0.5 h-6 bg-[#1d4ed8]"></div>
                    <p className="font-bold text-[#0b1c30]">Submitted by Employee</p>
                    <p className="text-[11px] text-[#747686]">28 Sep 2026 • Biometrics synced</p>
                  </div>

                  <div className="relative">
                    <span
                      className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        selectedAppraisal.status !== 'DRAFT' && selectedAppraisal.status !== 'SUBMITTED'
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-[#eff4ff] text-[#747686]'
                      }`}
                    >
                      {selectedAppraisal.status !== 'DRAFT' && selectedAppraisal.status !== 'SUBMITTED' ? '✓' : '2'}
                    </span>
                    <div className="absolute -left-3.5 top-5 w-0.5 h-6 bg-[#c4c5d7]"></div>
                    <p className="font-bold text-[#0b1c30]">HOD Reviewed</p>
                    <p className="text-[11px] text-[#747686]">Mr. A. K. Mondal</p>
                  </div>

                  <div className="relative">
                    <span
                      className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        selectedAppraisal.status === 'VP_APPROVAL'
                          ? 'bg-[#bb0112] text-white animate-pulse'
                          : selectedAppraisal.status === 'HR_VERIFICATION' || selectedAppraisal.status === 'COMPLETED'
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-[#eff4ff] text-[#747686]'
                      }`}
                    >
                      3
                    </span>
                    <div className="absolute -left-3.5 top-5 w-0.5 h-6 bg-[#c4c5d7]"></div>
                    <p className="font-bold text-[#0b1c30]">VP Administration</p>
                    <p className="text-[11px] text-[#747686]">Pending Institutional Review</p>
                  </div>

                  <div className="relative">
                    <span
                      className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        selectedAppraisal.status === 'COMPLETED'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#eff4ff] text-[#747686]'
                      }`}
                    >
                      4
                    </span>
                    <p className="font-bold text-[#747686]">HR Verification & Payroll</p>
                    <p className="text-[11px] text-[#747686]">Final archival and salary increment tagging</p>
                  </div>
                </div>
              </div>

              {/* Workflow Actions Box */}
              <div className="bg-white p-6 rounded-xl shadow-sm space-y-3">
                <h4 className="text-xs font-bold uppercase text-[#434655] tracking-wider">Workflow Actions</h4>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleWorkflowAction('HOD_RECOMMEND')}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#1d4ed8] text-white text-xs font-semibold shadow hover:bg-[#0037b0] transition-all flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base">send</span>
                    <span>Forward to VP Administration</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleWorkflowAction('VP_APPROVE')}
                    className="w-full py-2 px-4 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    <span>VP Approve Evaluation</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleWorkflowAction('HR_FINALIZE')}
                    className="w-full py-2 px-4 rounded-lg bg-[#545c72] text-white text-xs font-semibold shadow-sm hover:bg-[#3d445a] transition-all flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base">verified</span>
                    <span>HR Verification Finalize</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleWorkflowAction('HOD_RETURN')}
                    className="w-full py-2 px-4 rounded-lg bg-red-100 text-[#bb0112] text-xs font-semibold hover:bg-red-200 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base">undo</span>
                    <span>Return for Correction</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Immutable Workflow & Approval History */}
          <ApprovalHistory
            module="GROUP_D"
            recordId={selectedAppraisal.id}
            title={`Group-D Evaluation Audit Trail (${selectedAppraisal.employeeName})`}
          />
        </div>
      )}
        </>
      )}

      {/* Phase 3: Annual Performance Consolidation View */}
      {activeTab === 'annual' && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-[#e5eeff]">
            <div>
              <h3 className="text-sm font-bold text-[#0b1c30]">Operational Group-D Annual Consolidation (12-Month Fidelity)</h3>
              <p className="text-xs text-[#747686]">
                Server-aggregated 12-month metrics factoring completion fidelity, punctuality, and management retention tiers.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isConsolidating}
                onClick={handleCalculateConsolidation}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-[#0037b0] transition-all shadow-sm disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-base">refresh</span>
                <span>{isConsolidating ? 'Recalculating...' : 'Recalculate All Staff (2026-27)'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Consolidated Roster Table */}
            <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-[#e5eeff] overflow-hidden">
              <div className="p-4 bg-[#eff4ff] flex items-center justify-between">
                <span className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                  Consolidated Staff Roster ({consolidations.length} Personnel)
                </span>
                <span className="text-[11px] text-[#747686]">Cycle: AY 2026–27</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-white text-[#434655] font-semibold border-b border-[#e5eeff]">
                      <th className="py-3 px-4">Employee</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4 text-center">Completed</th>
                      <th className="py-3 px-4 text-center">Avg Score</th>
                      <th className="py-3 px-4 text-right">Weighted %</th>
                      <th className="py-3 px-4 text-center">Grade Band</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff]">
                    {consolidations.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedConsolidation(item)}
                        className={`cursor-pointer transition-colors ${
                          selectedConsolidation?.id === item.id ? 'bg-[#eff4ff]/80 font-medium' : 'hover:bg-[#eff4ff]/40'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#1d4ed8] font-mono">{item.employeeCode}</div>
                          <div className="text-[#0b1c30] font-semibold">{item.employeeName}</div>
                        </td>
                        <td className="py-3 px-4 text-[#434655]">{item.departmentName}</td>
                        <td className="py-3 px-4 text-center font-bold">
                          {item.completedMonths} / 12 mos
                        </td>
                        <td className="py-3 px-4 text-center">{item.averageScore} / 50</td>
                        <td className="py-3 px-4 text-right font-bold text-[#0b1c30]">
                          {item.weightedScore}%
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#dce9ff] text-[#1d4ed8]">
                            {item.performanceCategory}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.finalStatus === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {item.finalStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Consolidation Detail Dossier */}
            <div className="lg:col-span-4 space-y-4">
              {selectedConsolidation ? (
                <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e5eeff] space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#747686]">Annual Dossier</span>
                      <h4 className="text-base font-bold text-[#0b1c30]">{selectedConsolidation.employeeName}</h4>
                      <p className="text-xs text-[#1d4ed8] font-mono font-semibold">{selectedConsolidation.employeeCode} • {selectedConsolidation.departmentName}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        selectedConsolidation.finalStatus === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {selectedConsolidation.finalStatus}
                    </span>
                  </div>

                  {/* Score Gauge */}
                  <div className="p-4 rounded-xl bg-[#eff4ff] flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-[#434655] font-semibold">Consolidated Performance Score</div>
                      <div className="text-2xl font-black text-[#1d4ed8]">{selectedConsolidation.weightedScore}%</div>
                      <div className="text-xs text-[#0b1c30] font-medium">{selectedConsolidation.performanceCategory}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-[#747686]">12-Month Fidelity</div>
                      <div className="text-base font-bold text-[#0b1c30]">{selectedConsolidation.completedMonths} / 12 Months</div>
                      <div className="text-[10px] text-emerald-700 font-bold">0 Missed Cycles</div>
                    </div>
                  </div>

                  {/* Recommendation Card */}
                  <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <span className="material-symbols-outlined text-base">recommend</span>
                      <span>Management Retention Recommendation</span>
                    </div>
                    <p className="font-semibold text-xs">{selectedConsolidation.managementRecommendation}</p>
                  </div>

                  {/* Action box for VP Admin / Management */}
                  <div className="pt-2 border-t border-[#e5eeff] space-y-3 text-xs">
                    <label className="block text-[#434655] font-semibold">VP Admin / HR Decision Remarks</label>
                    <textarea
                      rows={3}
                      value={decisionRemarks}
                      onChange={(e) => setDecisionRemarks(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-[#eff4ff] text-xs text-[#0b1c30] focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                      placeholder="Add institutional audit endorsement remarks..."
                    />

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleFinalizeConsolidationDecision('APPROVED')}
                        className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors shadow-sm flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-base">check_circle</span>
                        <span>Approve Annual Retention</span>
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleFinalizeConsolidationDecision('REJECTED')}
                        className="w-full py-2.5 px-3 rounded-lg bg-red-100 text-[#bb0112] font-bold hover:bg-red-200 transition-colors flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-base">cancel</span>
                        <span>Return for Audit</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#747686] bg-white rounded-xl shadow-sm border border-[#e5eeff]">
                  Select an operational employee from the roster to inspect their 12-month consolidated dossier.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
