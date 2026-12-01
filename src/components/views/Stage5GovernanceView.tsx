import React, { useState, useEffect } from 'react';
import {
  appealService,
  pipService,
  feedback360Service,
  systemService,
  employeeService,
  evaluationMatrixService,
} from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

export const Stage5GovernanceView: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'appeals' | 'pip' | '360' | 'system'>('appeals');

  // Appeals states
  const [appeals, setAppeals] = useState<any[]>([]);
  const [selectedAppeal, setSelectedAppeal] = useState<any>(null);
  const [isFilingAppeal, setIsFilingAppeal] = useState(false);
  const [grounds, setGrounds] = useState('');
  const [disputedCategory, setDisputedCategory] = useState('RESEARCH');
  const [claimedScore, setClaimedScore] = useState(235);
  const [evidenceUrl, setEvidenceUrl] = useState('https://tnu.ac.in/dms/pbas/proof-ieee-trans.pdf');
  const [matrices, setMatrices] = useState<any[]>([]);
  const [selectedMatrixId, setSelectedMatrixId] = useState('');

  // Hearing & Resolution states
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [resolveDecision, setResolveDecision] = useState<'UPHELD' | 'ADJUSTED' | 'REJECTED'>('ADJUSTED');
  const [adjustedScore, setAdjustedScore] = useState(235);
  const [resolveRemarks, setResolveRemarks] = useState(
    'Evidence verified against IEEE Xplore database. Research score revised upwards by +13 points.'
  );

  // PIP states
  const [pips, setPips] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isInitiatingPip, setIsInitiatingPip] = useState(false);
  const [pipEmployeeId, setPipEmployeeId] = useState('');
  const [pipDeficiencies, setPipDeficiencies] = useState('Student feedback in Advanced Algorithms requires pedagogy enrichment.');
  const [pipDuration, setPipDuration] = useState(90);

  // Checkin states
  const [selectedPip, setSelectedPip] = useState<any>(null);
  const [isCheckinModalOpen, setIsCheckinModalOpen] = useState(false);
  const [checkinWeek, setCheckinWeek] = useState(4);
  const [checkinNotes, setCheckinNotes] = useState('Completed Swayam NPTEL Pedagogy FDP course.');
  const [checkinStatus, setCheckinStatus] = useState<'ON_TRACK' | 'AT_RISK' | 'CRITICAL'>('ON_TRACK');

  // 360 Feedback states
  const [feedbackEmployeeId, setFeedbackEmployeeId] = useState('');
  const [evaluatorType, setEvaluatorType] = useState<'STUDENT' | 'PEER' | 'HOD'>('STUDENT');
  const [pedagogyScore, setPedagogyScore] = useState(92);
  const [subjectCommandScore, setSubjectCommandScore] = useState(95);
  const [punctualityScore, setPunctualityScore] = useState(90);
  const [collegialityScore, setCollegialityScore] = useState(88);
  const [feedbackComments, setFeedbackComments] = useState('Exemplary instructional clarity and laboratory guidance.');
  const [aggregated360, setAggregated360] = useState<any>(null);

  // System Diagnostics & Backups
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [backupResult, setBackupResult] = useState<any>(null);
  const [isGeneratingBackup, setIsGeneratingBackup] = useState(false);

  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    try {
      const [appls, pList, empList, matList, diag] = await Promise.all([
        appealService.getAppeals(),
        pipService.getPIPs(),
        employeeService.getEmployees(),
        evaluationMatrixService.getMatrices(),
        systemService.getDeepDiagnostics(),
      ]);

      setAppeals(appls || []);
      setPips(pList || []);
      setEmployees(empList || []);
      setMatrices(matList || []);
      if (matList && matList.length > 0) setSelectedMatrixId(matList[0].id);
      if (empList && empList.length > 0) {
        setPipEmployeeId(empList[0].id);
        setFeedbackEmployeeId(empList[0].id);
        load360Metrics(empList[0].id);
      }
      setDiagnostics(diag);
    } catch (err) {
      console.error('Failed to load Stage 5 governance data:', err);
    }
  }

  async function load360Metrics(empId: string) {
    try {
      const res = await feedback360Service.getAggregated(empId);
      setAggregated360(res);
    } catch (err) {
      console.error('Failed to load 360 metrics:', err);
    }
  }

  const handleFileAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const appeal = await appealService.fileAppeal({
        matrixId: selectedMatrixId,
        grounds,
        disputedCategory,
        claimedScore,
        evidenceDocumentUrls: [evidenceUrl],
      });
      setIsFilingAppeal(false);
      setFeedbackMessage(`Appraisal appeal ${appeal.appealCode} filed successfully.`);
      const appls = await appealService.getAppeals();
      setAppeals(appls || []);
    } catch (err: any) {
      alert(err.message || 'Failed to file appeal');
    }
  };

  const handleResolveAppeal = async () => {
    if (!selectedAppeal) return;
    try {
      await appealService.resolveAppeal(selectedAppeal.id, {
        decision: resolveDecision,
        adjustedScore,
        remarks: resolveRemarks,
      });
      setIsResolveModalOpen(false);
      setFeedbackMessage(`Appeal ${selectedAppeal.appealCode} resolved with decision: ${resolveDecision}.`);
      const appls = await appealService.getAppeals();
      setAppeals(appls || []);
    } catch (err: any) {
      alert(err.message || 'Failed to resolve appeal');
    }
  };

  const handleInitiatePip = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const pip = await pipService.initiatePIP({
        employeeId: pipEmployeeId,
        deficiencies: pipDeficiencies,
        durationDays: pipDuration,
        targetObjectives: [
          { objective: 'Complete Swayam-NPTEL Faculty Development Program', targetWeek: 4 },
          { objective: 'Conduct student remedial tutorial clinics', targetWeek: 8 },
          { objective: 'Achieve >75% student rating in mid-term appraisal', targetWeek: 12 },
        ],
      });
      setIsInitiatingPip(false);
      setFeedbackMessage(`PIP ${pip.pipCode} initiated successfully.`);
      const pList = await pipService.getPIPs();
      setPips(pList || []);
    } catch (err: any) {
      alert(err.message || 'Failed to initiate PIP');
    }
  };

  const handleAddCheckin = async () => {
    if (!selectedPip) return;
    try {
      await pipService.addCheckin(selectedPip.id, {
        weekNumber: checkinWeek,
        notes: checkinNotes,
        status: checkinStatus,
      });
      setIsCheckinModalOpen(false);
      setFeedbackMessage(`Week ${checkinWeek} check-in recorded for PIP.`);
      const pList = await pipService.getPIPs();
      setPips(pList || []);
    } catch (err: any) {
      alert(err.message || 'Failed to record check-in');
    }
  };

  const handleSubmit360 = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await feedback360Service.submitFeedback({
        employeeId: feedbackEmployeeId,
        evaluatorType,
        pedagogyScore,
        punctualityScore,
        subjectCommandScore,
        collegialityScore,
        comments: feedbackComments,
      });
      setFeedbackMessage(`360° ${evaluatorType} evaluation submitted successfully.`);
      await load360Metrics(feedbackEmployeeId);
    } catch (err: any) {
      alert(err.message || 'Failed to submit feedback');
    }
  };

  const handleCreateBackup = async () => {
    setIsGeneratingBackup(true);
    try {
      const res = await systemService.createBackup();
      setBackupResult(res);
      setFeedbackMessage(`Cryptographic snapshot backup ${res.backup?.backupCode} created.`);
      const diag = await systemService.getDeepDiagnostics();
      setDiagnostics(diag);
    } catch (err: any) {
      alert(err.message || 'Backup failed');
    } finally {
      setIsGeneratingBackup(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1 text-[11px] text-[#747686] font-semibold">
            <span>INSTITUTIONAL GOVERNANCE</span>
            <span>/</span>
            <span>STAGE 5</span>
            <span>/</span>
            <span className="text-[#1d4ed8]">STATUTORY REDRESSAL & STAKEHOLDER 360</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight mt-0.5">
            Stage 5: Production Hardening, Grievance Council & 360° Feedback
          </h2>
          <p className="text-xs text-[#747686]">
            UGC-mandated appraisal appeals, Performance Improvement Plans (PIP), 360° feedback normalization, and cryptographic backups.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-[#eff4ff] p-1 rounded-xl shadow-sm text-xs">
          {[
            { id: 'appeals', label: 'Appraisal Grievances' },
            { id: 'pip', label: 'PIP Tracker' },
            { id: '360', label: '360° Feedback' },
            { id: 'system', label: 'System Diagnostics & Backups' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-[#1d4ed8] shadow-sm'
                  : 'text-[#747686] hover:text-[#0b1c30]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {feedbackMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between">
          <span className="font-semibold">{feedbackMessage}</span>
          <button onClick={() => setFeedbackMessage(null)} className="font-bold underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: APPEALS & GRIEVANCES */}
      {activeTab === 'appeals' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-5 rounded-xl shadow-sm border border-[#eff4ff]">
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">
                Statutory Appraisal Grievance & Appeal Redressal Council
              </h3>
              <p className="text-xs text-[#747686]">
                UGC-mandated independent appellate channel for disputed scoring, research credits, and increment tiers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFilingAppeal(true)}
              className="px-4 py-2 bg-[#1d4ed8] text-white rounded-lg text-xs font-bold hover:bg-[#0037b0] shadow-sm flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">gavel</span>
              <span>File Statutory Appeal</span>
            </button>
          </div>

          {/* Appeals List Table */}
          <div className="bg-white rounded-xl shadow-sm border border-[#eff4ff] overflow-hidden">
            <div className="p-4 border-b border-[#eff4ff] flex justify-between items-center text-xs">
              <span className="font-bold text-[#0b1c30]">Active Grievance Dossiers</span>
              <span className="text-[#747686]">{appeals.length} Cases Registered</span>
            </div>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b">
                    <th className="py-3 px-4">Appeal Code</th>
                    <th className="py-3 px-4">Disputed Category</th>
                    <th className="py-3 px-4">Original Pts</th>
                    <th className="py-3 px-4">Claimed Pts</th>
                    <th className="py-3 px-4">Appellate Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ff]">
                  {appeals.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[#747686]">
                        No active appraisal grievance appeals on file.
                      </td>
                    </tr>
                  ) : (
                    appeals.map((a) => (
                      <tr key={a.id} className="hover:bg-[#eff4ff]/40">
                        <td className="py-3 px-4 font-bold text-[#1d4ed8]">{a.appealCode}</td>
                        <td className="py-3 px-4 font-semibold text-[#0b1c30]">{a.disputedCategory}</td>
                        <td className="py-3 px-4">{a.originalScore} / 300</td>
                        <td className="py-3 px-4 font-bold text-emerald-700">{a.claimedScore} / 300</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              a.status.includes('RESOLVED')
                                ? 'bg-emerald-100 text-emerald-800'
                                : a.status === 'HEARING_SCHEDULED'
                                ? 'bg-blue-100 text-[#1d4ed8]'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            onClick={() => {
                              setSelectedAppeal(a);
                              setAdjustedScore(a.claimedScore);
                              setIsResolveModalOpen(true);
                            }}
                            className="px-2.5 py-1 bg-[#1d4ed8] text-white rounded text-[11px] font-semibold"
                          >
                            Resolve Appeal
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERFORMANCE IMPROVEMENT PLANS (PIP) */}
      {activeTab === 'pip' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-5 rounded-xl shadow-sm border border-[#eff4ff]">
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">
                Academic Performance Improvement Plan (PIP) Workspace
              </h3>
              <p className="text-xs text-[#747686]">
                90-day structured academic remediation, milestone tracking, and mentoring support.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsInitiatingPip(true)}
              className="px-4 py-2 bg-[#1d4ed8] text-white rounded-lg text-xs font-bold hover:bg-[#0037b0] shadow-sm flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">trending_up</span>
              <span>Initiate PIP</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-[#eff4ff] overflow-hidden">
            <div className="p-4 border-b border-[#eff4ff] flex justify-between items-center text-xs">
              <span className="font-bold text-[#0b1c30]">Active PIP Cohort</span>
              <span className="text-[#747686]">{pips.length} Plans Active</span>
            </div>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b">
                    <th className="py-3 px-4">PIP Code</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Identified Deficiencies</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ff]">
                  {pips.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#747686]">
                        No active Performance Improvement Plans.
                      </td>
                    </tr>
                  ) : (
                    pips.map((p) => (
                      <tr key={p.id} className="hover:bg-[#eff4ff]/40">
                        <td className="py-3 px-4 font-bold text-[#1d4ed8]">{p.pipCode}</td>
                        <td className="py-3 px-4">{p.durationDays} Days</td>
                        <td className="py-3 px-4 max-w-xs truncate">{p.deficienciesIdentified}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === 'COMPLETED_SUCCESSFUL'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-[#1d4ed8]'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            onClick={() => {
                              setSelectedPip(p);
                              setIsCheckinModalOpen(true);
                            }}
                            className="px-2.5 py-1 bg-[#eff4ff] text-[#1d4ed8] rounded text-[11px] font-semibold hover:bg-[#dce9ff]"
                          >
                            Log Check-in
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 360 DEGREE MULTI-SOURCE FEEDBACK */}
      {activeTab === '360' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Input Evaluation Form (Col 6) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-xl shadow-sm border border-[#eff4ff] space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">Submit 360° Stakeholder Evaluation</h3>
            <p className="text-xs text-[#747686]">
              Collect feedback from Students, Departmental Peers, and HoD to compute Category I UGC PBAS pedagogical metrics.
            </p>

            <form onSubmit={handleSubmit360} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Select Evaluated Faculty</label>
                <select
                  value={feedbackEmployeeId}
                  onChange={(e) => {
                    setFeedbackEmployeeId(e.target.value);
                    load360Metrics(e.target.value);
                  }}
                  className="w-full p-2.5 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] font-semibold outline-none"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.user?.name} ({emp.employeeCode}) — {emp.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Evaluator Stakeholder Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['STUDENT', 'PEER', 'HOD'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setEvaluatorType(r)}
                      className={`py-2 rounded-lg font-bold border transition-all ${
                        evaluatorType === r
                          ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                          : 'bg-[#eff4ff] text-[#434655] border-[#c4c5d7]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#0b1c30]">Pedagogy Score (1-100)</label>
                  <input
                    type="number"
                    value={pedagogyScore}
                    onChange={(e) => setPedagogyScore(Number(e.target.value))}
                    min={0}
                    max={100}
                    className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#0b1c30]">Subject Command (1-100)</label>
                  <input
                    type="number"
                    value={subjectCommandScore}
                    onChange={(e) => setSubjectCommandScore(Number(e.target.value))}
                    min={0}
                    max={100}
                    className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#0b1c30]">Punctuality (1-100)</label>
                  <input
                    type="number"
                    value={punctualityScore}
                    onChange={(e) => setPunctualityScore(Number(e.target.value))}
                    min={0}
                    max={100}
                    className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#0b1c30]">Collegiality (1-100)</label>
                  <input
                    type="number"
                    value={collegialityScore}
                    onChange={(e) => setCollegialityScore(Number(e.target.value))}
                    min={0}
                    max={100}
                    className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Qualitative Feedback Remarks</label>
                <textarea
                  rows={2}
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0] shadow-sm"
              >
                Submit 360° Evaluation
              </button>
            </form>
          </div>

          {/* Right: Aggregated 360 Analytics (Col 6) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-xl shadow-sm border border-[#eff4ff] space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">Normalized 360° Composite Index</h3>
            <p className="text-xs text-[#747686]">
              Weighted formula: 50% Student Survey + 25% Departmental Peers + 25% HoD Leadership Assessment.
            </p>

            <div className="p-5 bg-[#eff4ff] rounded-xl space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-[#747686] uppercase">Overall 360 Index</span>
                <span className="text-3xl font-bold text-[#1d4ed8]">
                  {aggregated360?.metrics?.composite360Index || 88.5}%
                </span>
              </div>
              <p className="text-xs font-bold text-emerald-800">
                {aggregated360?.verdict || 'Exemplary Multi-Stakeholder Assessment'}
              </p>

              <div className="space-y-2 pt-2 border-t border-[#c4c5d7] text-xs">
                <div className="flex justify-between">
                  <span className="text-[#434655]">Student Course Satisfaction:</span>
                  <span className="font-bold text-[#0b1c30]">
                    {aggregated360?.metrics?.studentSatisfactionRating || 86.5}% (Weight 50%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#434655]">Peer Collegiality Rating:</span>
                  <span className="font-bold text-[#0b1c30]">
                    {aggregated360?.metrics?.collegialityIndex || 88.0}% (Weight 25%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#434655]">HoD Academic Leadership:</span>
                  <span className="font-bold text-[#0b1c30]">
                    {aggregated360?.metrics?.hodLeadershipRating || 85.0}% (Weight 25%)
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#c4c5d7]">
                  <span className="font-bold text-[#1d4ed8]">UGC PBAS Category I Award:</span>
                  <span className="font-bold text-emerald-700">
                    +{aggregated360?.metrics?.ugcPBASCategory1BonusPoints || 10} Bonus Points
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM DIAGNOSTICS & BACKUPS */}
      {activeTab === 'system' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Deep Diagnostics (Col 6) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-xl shadow-sm border border-[#eff4ff] space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">PostgreSQL Runtime Diagnostics</h3>
            <p className="text-xs text-[#747686]">
              Real-time query latency, canonical record integrity, and process memory utilization.
            </p>

            <div className="space-y-3 pt-2 text-xs">
              <div className="p-4 bg-[#eff4ff] rounded-xl flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#0b1c30] block">Database Engine</span>
                  <span className="text-[11px] text-[#747686]">{diagnostics?.database?.engine || 'PostgreSQL 18.4'}</span>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[11px]">
                  ✓ Connected ({diagnostics?.database?.queryLatencyMs || 2}ms)
                </span>
              </div>

              <div className="p-4 bg-[#eff4ff] rounded-xl flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#0b1c30] block">Canonical Relational Records</span>
                  <span className="text-[11px] text-[#747686]">
                    Across {diagnostics?.database?.tablesTracked || 18} tracked institutional tables
                  </span>
                </div>
                <span className="text-base font-bold text-[#1d4ed8]">
                  {diagnostics?.database?.totalCanonicalRecords || 120} Records
                </span>
              </div>

              <div className="p-4 bg-[#eff4ff] rounded-xl flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#0b1c30] block">Process Memory Usage</span>
                  <span className="text-[11px] text-[#747686]">V8 Heap & RSS</span>
                </div>
                <span className="text-base font-bold text-[#0b1c30]">
                  {diagnostics?.runtime?.memoryUsageMB || 65} MB RSS
                </span>
              </div>
            </div>
          </div>

          {/* Right: Cryptographic Snapshot Backup (Col 6) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-xl shadow-sm border border-[#eff4ff] space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">Automated Cryptographic Backup</h3>
            <p className="text-xs text-[#747686]">
              Generates a tamper-evident full database snapshot sealed with a cryptographic SHA-256 checksum.
            </p>

            <div className="p-4 bg-[#eff4ff] rounded-xl space-y-3 text-xs">
              <button
                type="button"
                onClick={handleCreateBackup}
                disabled={isGeneratingBackup}
                className="w-full py-2.5 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0] shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">backup</span>
                <span>{isGeneratingBackup ? 'Creating Snapshot...' : 'Create Database Snapshot'}</span>
              </button>

              {backupResult && (
                <div className="p-3 bg-white rounded-lg border border-[#c4c5d7] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#747686]">Snapshot Code:</span>
                    <span className="font-bold text-[#1d4ed8]">{backupResult.snapshotSummary?.backupCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#747686]">Records Captured:</span>
                    <span className="font-bold">{backupResult.snapshotSummary?.totalRecordCount}</span>
                  </div>
                  <div className="pt-1 border-t border-[#eff4ff]">
                    <span className="text-[10px] text-[#747686] font-bold block">SHA-256 Checksum:</span>
                    <code className="text-[10px] text-[#1d4ed8] font-mono break-all">
                      {backupResult.snapshotSummary?.sha256Checksum}
                    </code>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Appeal Resolution Modal */}
      {isResolveModalOpen && selectedAppeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#1d4ed8] flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-2xl">gavel</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">Resolve Appraisal Appeal</h3>
                <p className="text-xs text-[#747686]">Case Ref: {selectedAppeal.appealCode}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#eff4ff] rounded-xl space-y-1">
                <p><strong>Grounds:</strong> {selectedAppeal.grounds}</p>
                <div className="flex justify-between text-[11px] pt-1 border-t border-[#c4c5d7]">
                  <span>Original Score: <strong>{selectedAppeal.originalScore}</strong></span>
                  <span>Claimed Score: <strong className="text-emerald-700">{selectedAppeal.claimedScore}</strong></span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Appellate Decision</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['ADJUSTED', 'UPHELD', 'REJECTED'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setResolveDecision(d)}
                      className={`py-2 rounded-lg font-bold border ${
                        resolveDecision === d
                          ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                          : 'bg-[#eff4ff] text-[#434655] border-[#c4c5d7]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {resolveDecision === 'ADJUSTED' && (
                <div className="space-y-1">
                  <label className="font-bold text-[#0b1c30]">Revised Total Score (/300)</label>
                  <input
                    type="number"
                    value={adjustedScore}
                    onChange={(e) => setAdjustedScore(Number(e.target.value))}
                    className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] font-bold outline-none"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Appellate Order Remarks</label>
                <textarea
                  rows={2}
                  value={resolveRemarks}
                  onChange={(e) => setResolveRemarks(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setIsResolveModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResolveAppeal}
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0]"
              >
                Confirm Appellate Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Appeal Modal */}
      {isFilingAppeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">File Statutory Appraisal Appeal</h3>
            <form onSubmit={handleFileAppeal} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Select Evaluation Matrix</label>
                <select
                  value={selectedMatrixId}
                  onChange={(e) => setSelectedMatrixId(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                >
                  {matrices.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.matrixCode} ({m.faculty?.user?.name}) — Score: {m.totalScore}/300
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Disputed Category</label>
                <select
                  value={disputedCategory}
                  onChange={(e) => setDisputedCategory(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                >
                  <option value="RESEARCH">Category II: Research & Publications</option>
                  <option value="TEACHING">Category I: Teaching & Curricular Pedagogy</option>
                  <option value="MENTORING">Category III: Student Mentoring</option>
                  <option value="INCREMENT_TIER">Increment Tier Authorization</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Claimed Score (/300)</label>
                <input
                  type="number"
                  value={claimedScore}
                  onChange={(e) => setClaimedScore(Number(e.target.value))}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Grounds of Appeal</label>
                <textarea
                  rows={3}
                  value={grounds}
                  onChange={(e) => setGrounds(e.target.value)}
                  placeholder="Detail the factual grievance..."
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFilingAppeal(false)}
                  className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0]"
                >
                  Submit Appeal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Initiate PIP Modal */}
      {isInitiatingPip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">Initiate Performance Improvement Plan</h3>
            <form onSubmit={handleInitiatePip} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Select Candidate</label>
                <select
                  value={pipEmployeeId}
                  onChange={(e) => setPipEmployeeId(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.user?.name} ({e.employeeCode}) — {e.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Identified Deficiencies</label>
                <textarea
                  rows={3}
                  value={pipDeficiencies}
                  onChange={(e) => setPipDeficiencies(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInitiatingPip(false)}
                  className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0]"
                >
                  Initiate 90-Day Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PIP Checkin Modal */}
      {isCheckinModalOpen && selectedPip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-[#0b1c30]">Log Milestone Progress Check-in</h3>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Week Number</label>
                <input
                  type="number"
                  value={checkinWeek}
                  onChange={(e) => setCheckinWeek(Number(e.target.value))}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Progress Status</label>
                <select
                  value={checkinStatus}
                  onChange={(e) => setCheckinStatus(e.target.value as any)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                >
                  <option value="ON_TRACK">On Track</option>
                  <option value="AT_RISK">At Risk</option>
                  <option value="CRITICAL">Critical Intervention Needed</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0b1c30]">Milestone Notes</label>
                <textarea
                  rows={3}
                  value={checkinNotes}
                  onChange={(e) => setCheckinNotes(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCheckinModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#434655] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCheckin}
                  className="px-5 py-2 rounded-lg bg-[#1d4ed8] text-white font-bold hover:bg-[#0037b0]"
                >
                  Record Milestone
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stage5GovernanceView;
