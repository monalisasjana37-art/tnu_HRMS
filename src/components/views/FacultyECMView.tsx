import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ecmService, documentService, verificationService, deadlineService, ratingRuleService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { AppraisalTimeline } from '../common/AppraisalTimeline.tsx';
import { ApprovalHistory } from '../common/ApprovalHistory.tsx';

export const FacultyECMView: React.FC = () => {
  const { user } = useAuth();
  const { id, tab } = useParams<{ id?: string; tab?: string }>();
  const navigate = useNavigate();
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<'pipeline' | 'appraisal' | 'claims' | 'schedule' | 'scoring'>('pipeline');
  const [ecmList, setEcmList] = useState<any[]>([]);
  const [activeECM, setActiveECM] = useState<any>(null);
  const [openAccordion, setOpenAccordion] = useState<number | null>(1);
  const [ratingBand, setRatingBand] = useState<string>('Very Good (Band A)');
  const [deadlineData, setDeadlineData] = useState<any>(null);
  const [verificationsList, setVerificationsList] = useState<any[]>([]);
  const [scores, setScores] = useState({
    teachingPerformance: 78,
    researchContribution: 69,
    studentDevelopment: 32,
    institutionalContribution: 43,
    remarks:
      "The committee convened and reviewed Dr. Rahul Sen's academic output for the assessment period 2026-27. Candidate exhibits sustained high-quality research in Edge & Cloud Systems, with two Q1 publications indexed in IEEE Transactions. Classroom teaching performance meets benchmark expectations with positive student appraisal feedback (4.78/5.0). His participation in institutional activities (NBA coordinator) is commendable. The committee recommends promotion to Senior Assistant Professor subject to confirmation of final patent indexing and HR vetting.",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadECMs();
    loadPhase3Data();
  }, []);

  useEffect(() => {
    if (tab === 'self-appraisal') setActiveWorkflowTab('appraisal');
    else if (tab === 'verification') setActiveWorkflowTab('claims');
    else if (tab === 'scoring') setActiveWorkflowTab('scoring');
    else if (tab === 'schedule') setActiveWorkflowTab('schedule');
    else if (tab === 'pipeline') setActiveWorkflowTab('pipeline');
  }, [tab]);

  useEffect(() => {
    if (id) {
      loadSpecificECM(id);
    }
  }, [id]);

  async function loadSpecificECM(ecmId: string) {
    try {
      const detail = await ecmService.getECMById(ecmId);
      if (detail) {
        setActiveECM(detail);
        if (detail.scoreSheet) {
          setScores({
            teachingPerformance: detail.scoreSheet.teachingPerformance || 78,
            researchContribution: detail.scoreSheet.researchContribution || 69,
            studentDevelopment: detail.scoreSheet.studentDevelopment || 32,
            institutionalContribution: detail.scoreSheet.institutionalContribution || 43,
            remarks: detail.scoreSheet.remarks || scores.remarks,
          });
        }
      }
    } catch (err) {
      console.error('Failed to load specific ECM:', err);
    }
  }

  async function loadPhase3Data() {
    try {
      const deadline = await deadlineService.calculateWorkingDays('2026-09-01T00:00:00.000Z', 7);
      setDeadlineData(deadline);
      const rating = await ratingRuleService.evaluate('FACULTY_ECM', 222);
      if (rating?.category) setRatingBand(rating.category);
    } catch (err) {
      console.error('Failed to load Phase 3 SLA & rating rules:', err);
    }
  }

  async function loadECMs() {
    try {
      const data = await ecmService.getECMs();
      setEcmList(data || []);
      const targetId = id || data?.[0]?.id;
      if (targetId) {
        await loadSpecificECM(targetId);
      }
    } catch (err) {
      console.error('Failed to load ECMs:', err);
    }
  }

  const handleTabSwitch = (target: 'pipeline' | 'appraisal' | 'claims' | 'schedule' | 'scoring') => {
    setActiveWorkflowTab(target);
    const targetId = activeECM?.id || id;
    if (targetId) {
      if (target === 'pipeline') navigate(`/faculty-ecm/${targetId}`);
      else if (target === 'appraisal') navigate(`/faculty-ecm/${targetId}/self-appraisal`);
      else if (target === 'claims') navigate(`/faculty-ecm/${targetId}/verification`);
      else if (target === 'scoring') navigate(`/faculty-ecm/${targetId}/scoring`);
      else if (target === 'schedule') navigate(`/faculty-ecm/${targetId}/schedule`);
    } else {
      navigate('/faculty-ecm');
    }
  };

  const handleScoreSubmit = async () => {
    if (!activeECM) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await ecmService.submitScores(activeECM.id, scores);
      setFeedback({
        text: `Committee score submitted to HR successfully. Total: ${res.totalScore}/300`,
        type: 'success',
      });
      await loadECMs();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Failed to submit scores', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCalculatedScore =
    Number(scores.teachingPerformance) +
    Number(scores.researchContribution) +
    Number(scores.studentDevelopment) +
    Number(scores.institutionalContribution);

  return (
    <div className="px-6 md:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#dce9ff] text-[#1d4ed8] text-[11px] uppercase tracking-wider font-bold">
              Academic Year 2026-27
            </span>
            <span className="flex items-center gap-1 text-[11px] text-[#434655] font-semibold">
              <span className="material-symbols-outlined text-sm text-[#1d4ed8]">verified</span>
              <span>UGC PBAS Regulation IV Compliance</span>
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0b1c30]">
            Faculty ECM Lifecycle & Assessment
          </h1>
          <p className="text-xs text-[#747686]">
            Evaluation Committee Meeting operational hub: verified claim rubrics, dossier vetting, and high-tier academic scoring.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const targetId = activeECM?.id || id || ecmList[0]?.id;
              if (targetId) navigate(`/pbas-report/${targetId}`);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#eff4ff] text-[#0b1c30] text-xs font-semibold hover:bg-[#dce9ff] transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-base">description</span>
            <span>View PBAS Dossier</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkflowTab('schedule')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-semibold hover:bg-[#0037b0] transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-base">calendar_month</span>
            <span>Schedule New ECM</span>
          </button>
        </div>
      </div>

      {/* Visual Workflow Timeline */}
      <AppraisalTimeline
        workflowType="ECM"
        currentStatus={activeECM?.status || 'ELIGIBLE'}
      />

      {/* Phase 3 Dynamic Academic SLA & Rating Rule Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-4 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-xl">schedule</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">UGC PBAS Statutory Timeline Engine</span>
              <span className="px-2 py-0.2 rounded text-[10px] bg-white/20 font-bold">Phase 3 Active</span>
            </div>
            <p className="text-xs text-blue-100 font-medium mt-0.5">
              7 Working Days SLA: Excludes weekends (Sat-Sun) and institutional holidays (Gandhi Jayanti, Durga Puja).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-lg shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-blue-200 block uppercase font-bold">PostgreSQL Dynamic Rating</span>
            <span className="text-xs font-bold text-emerald-300">{ratingBand}</span>
          </div>
          <div className="text-lg font-black text-white pl-2 border-l border-white/20">
            {totalCalculatedScore}/300
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <span className="font-medium">{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-xs font-bold underline ml-2">
            Dismiss
          </button>
        </div>
      )}

      {/* Top Summary Metrics Bento Bar */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-white shadow-sm flex flex-col justify-between">
          <span className="text-[11px] text-[#434655] font-semibold">Eligible Faculty</span>
          <div className="text-2xl font-bold text-[#0b1c30] mt-1">24</div>
          <span className="text-[10px] text-emerald-600 font-semibold">Total 100%</span>
        </div>
        <div className="p-4 rounded-xl bg-white shadow-sm flex flex-col justify-between">
          <span className="text-[11px] text-[#434655] font-semibold">Self-Appraisal</span>
          <div className="text-2xl font-bold text-[#bb0112] mt-1">6</div>
          <span className="text-[10px] text-[#bb0112] font-semibold">Pending</span>
        </div>
        <div className="p-4 rounded-xl bg-white shadow-sm flex flex-col justify-between">
          <span className="text-[11px] text-[#434655] font-semibold">Claim Verification</span>
          <div className="text-2xl font-bold text-[#3d445a] mt-1">5</div>
          <span className="text-[10px] text-[#747686]">Queue</span>
        </div>
        <div className="p-4 rounded-xl bg-white shadow-sm flex flex-col justify-between">
          <span className="text-[11px] text-[#434655] font-semibold">ECM Scheduled</span>
          <div className="text-2xl font-bold text-[#1d4ed8] mt-1">4</div>
          <span className="text-[10px] text-[#1d4ed8] font-semibold">Conducted Soon</span>
        </div>
        <div className="p-4 rounded-xl bg-white shadow-sm flex flex-col justify-between">
          <span className="text-[11px] text-[#434655] font-semibold">Mgt Review</span>
          <div className="text-2xl font-bold text-[#1d4ed8] mt-1">3</div>
          <span className="text-[10px] text-[#747686]">Final Sign-off</span>
        </div>
        <div className="p-4 rounded-xl bg-white shadow-sm flex flex-col justify-between">
          <span className="text-[11px] text-[#434655] font-semibold">Completed</span>
          <div className="text-2xl font-bold text-emerald-700 mt-1">18</div>
          <span className="text-[10px] text-emerald-700 font-semibold">Archived 75%</span>
        </div>
      </div>

      {/* Workflow Subtabs Navigation */}
      <div className="flex items-center gap-1.5 p-1 bg-[#eff4ff] rounded-xl overflow-x-auto shadow-inner text-xs">
        <button
          type="button"
          onClick={() => handleTabSwitch('pipeline')}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
            activeWorkflowTab === 'pipeline'
              ? 'bg-white text-[#1d4ed8] shadow-sm'
              : 'text-[#434655] hover:text-[#0b1c30]'
          }`}
        >
          <span className="material-symbols-outlined text-base">view_timeline</span>
          <span>Faculty ECM Pipeline</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch('appraisal')}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
            activeWorkflowTab === 'appraisal'
              ? 'bg-white text-[#1d4ed8] shadow-sm'
              : 'text-[#434655] hover:text-[#0b1c30]'
          }`}
        >
          <span className="material-symbols-outlined text-base">assignment</span>
          <span>Self-Appraisal Form</span>
          <span className="w-2 h-2 rounded-full bg-[#bb0112]"></span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch('claims')}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
            activeWorkflowTab === 'claims'
              ? 'bg-white text-[#1d4ed8] shadow-sm'
              : 'text-[#434655] hover:text-[#0b1c30]'
          }`}
        >
          <span className="material-symbols-outlined text-base">verified</span>
          <span>Claim Verification</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch('schedule')}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
            activeWorkflowTab === 'schedule'
              ? 'bg-white text-[#1d4ed8] shadow-sm'
              : 'text-[#434655] hover:text-[#0b1c30]'
          }`}
        >
          <span className="material-symbols-outlined text-base">groups</span>
          <span>ECM Schedule & Committee</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch('scoring')}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
            activeWorkflowTab === 'scoring'
              ? 'bg-white text-[#1d4ed8] shadow-sm'
              : 'text-[#434655] hover:text-[#0b1c30]'
          }`}
        >
          <span className="material-symbols-outlined text-base">rate_review</span>
          <span>Committee Scoring Workspace</span>
        </button>
      </div>

      {/* TAB 1: Faculty ECM Pipeline Table */}
      {activeWorkflowTab === 'pipeline' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b border-[#e5eeff]">
                  <th className="py-3 px-4">Faculty ID</th>
                  <th className="py-3 px-4">Faculty Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4 text-center">Eligibility</th>
                  <th className="py-3 px-4">ECM Date & Time</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Score</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff4ff] text-[#0b1c30]">
                {ecmList.map((row) => (
                  <tr key={row.id} className="hover:bg-[#eff4ff]/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1d4ed8]">{row.facultyCode}</td>
                    <td className="py-3.5 px-4 font-bold">{row.facultyName}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#eff4ff] font-semibold">{row.departmentCode}</span>
                    </td>
                    <td className="py-3.5 px-4 text-[#434655]">{row.designation}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1d4ed8] font-bold text-[10px]">
                        {row.eligibilityStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium">{row.scheduledDate || '04 Oct 2026, 11:00 AM'}</td>
                    <td className="py-3.5 px-4 text-[#434655]">{row.venue || 'Conf Room 2'}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#dce9ff] text-[#1d4ed8] font-bold text-[10px] uppercase">
                        {row.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#1d4ed8]">
                      {row.totalScore ? `${row.totalScore} / 300` : '--'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            loadSpecificECM(row.id);
                            setActiveWorkflowTab('appraisal');
                            navigate(`/faculty-ecm/${row.id}/self-appraisal`);
                          }}
                          className="px-2.5 py-1 rounded bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-[11px] font-semibold shadow-sm"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            loadSpecificECM(row.id);
                            setActiveWorkflowTab('scoring');
                            navigate(`/faculty-ecm/${row.id}/scoring`);
                          }}
                          className="px-2.5 py-1 rounded bg-[#1d4ed8] text-white text-[11px] font-semibold hover:bg-[#0037b0] shadow-sm"
                        >
                          Evaluate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Self-Appraisal Form (8 UGC PBAS Sections Accordion) */}
      {activeWorkflowTab === 'appraisal' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                className="w-16 h-16 rounded-xl object-cover shadow-sm ring-2 ring-[#eff4ff]"
                alt="Dr. Rahul Sen"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6pNa6ikuCgqGIbHCVXwp3FYo4S7eoqeWoQTew2R4ybjVTYmBR9OLxEOMhygOcrt1Fl8oI-PPOYVdc7QeX1iizVTvPaejn8rNQ2dO9869apMjeULMDUxjobX3_PZlxnt2mCUT5E1D-3wMDRTxMnGC1LJF2sNhALwUsTQ1EZAgWEt0Ljn84bZnNbJLjTRYMN_FAk5HyWPHLwrVOrE0FzeZkLbVjPcPFRoEtVpZ0giUaHrOEd_k3vfih"
              />
              <div>
                <h2 className="text-xl font-bold text-[#0b1c30]">Dr. Rahul Sen (FAC001)</h2>
                <p className="text-xs text-[#747686]">
                  Assistant Professor • Dept. of Computer Science & Engineering • Specialization: Distributed Systems
                </p>
                <p className="text-[11px] text-[#1d4ed8] font-semibold mt-1">Review Cycle: 2026-27 Phase 1</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-[#eff4ff] p-3 rounded-xl">
              <div className="text-center px-2">
                <span className="text-2xl font-bold text-[#1d4ed8]">82%</span>
                <p className="text-[10px] text-[#747686] uppercase font-semibold">Completed</p>
              </div>
              <div className="text-xs text-[#434655]">
                <p className="font-bold text-[#0b1c30]">7 of 8 Sections Attested</p>
                <p className="text-[#bb0112]">Pending: 1 Award Certificate</p>
              </div>
            </div>
          </div>

          {/* 8 Accordion Sections */}
          <div className="space-y-3">
            {[
              { id: 1, title: '1. Teaching & Academic Performance', sub: 'Classroom lectures, lab sessions, course curriculum delivery (UGC PBAS Cat I)', score: '95 / 100', claim: 'Conducted 420 contact hours against 360 mandated per semester. Student Feedback: 4.78/5.0.' },
              { id: 2, title: '2. Research & Publications', sub: 'Scopus/SCI indexed journals, citations, and sponsored research projects', score: '85 / 100', claim: '2 Papers in IEEE Trans on Cloud Computing. SERB DST CRG Ongoing Grant (₹28.5L).' },
              { id: 3, title: '3. Workshops / FDP / Conferences', sub: 'Faculty development programs attended/organized, keynote speeches', score: '80%', claim: 'Attended 1 AICTE 2-week FDP on Edge AI; delivered keynote at ICDS 2026.' },
              { id: 4, title: '4. Student Mentoring', sub: 'Undergraduate batches, M.Tech theses, and PhD scholar advisory', score: '100%', claim: '22 B.Tech students counselled in AY 2026-27. 2 M.Tech thesis submissions defended.' },
              { id: 5, title: '5. Administrative Responsibilities', sub: 'Lab in-charge, Examination superintendent, Committee membership', score: '75%', claim: 'Appointed Departmental NBA Sub-Committee Coordinator; In-charge Cloud Computing Lab.' },
              { id: 6, title: '6. Institutional Contribution', sub: 'University governance, admissions counseling, fest committees', score: '90%', claim: 'Participated in University Open House 2026; led technical events in Annual Convocation.' },
              { id: 7, title: '7. Professional Development', sub: 'Certifications, MOOC course completions (NPTEL, Coursera), Society memberships', score: '60%', claim: 'Active Senior Member IEEE; NPTEL Elite Gold Medal.' },
              { id: 8, title: '8. Achievements / Awards', sub: 'External recognition, best paper awards, patent publications', score: 'Pending 1 Doc', claim: 'Awarded Best Paper Presentation at IEEE Global Cloud Conference 2026.' },
            ].map((sec) => (
              <div key={sec.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === sec.id ? null : sec.id)}
                  className="w-full p-4 flex items-center justify-between bg-[#eff4ff] hover:bg-[#dce9ff] text-left transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center text-xs font-bold">
                      {sec.id}
                    </span>
                    <div>
                      <span className="text-xs font-bold text-[#0b1c30] block">{sec.title}</span>
                      <p className="text-[11px] text-[#747686]">{sec.sub}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1d4ed8] text-xs font-bold shadow-sm">
                      {sec.score}
                    </span>
                    <span className="material-symbols-outlined text-base text-[#747686]">
                      {openAccordion === sec.id ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {openAccordion === sec.id && (
                  <div className="p-5 space-y-3 text-xs bg-white">
                    <div className="p-3 bg-[#eff4ff] rounded-lg">
                      <span className="font-bold text-[#0b1c30] block mb-1">Claimed Evidence & Outputs:</span>
                      <p className="text-[#434655]">{sec.claim}</p>
                    </div>
                    <div className="flex items-center justify-between p-2.5 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base text-[#1d4ed8]">attachment</span>
                        <span className="font-semibold text-[#0b1c30]">Course_Logbook_CS301_CS402.pdf (Verified)</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        ERP Synced
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Claim Verification Console */}
      {activeWorkflowTab === 'claims' && (
        <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Institutional Claims & Artifact Verification</h3>
              <p className="text-xs text-[#747686]">HOD and IQAC vetting console for UGC PBAS documentary verification.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
              5 Dossiers in Audit Queue
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#eff4ff] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0b1c30]">Dr. Ananya Mukherjee (FAC004)</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">Needs Verification</span>
              </div>
              <p className="text-xs text-[#434655]">
                Patent filed: "Low-Power IoT Gateway for Agro-Sensors" (Ref: 202631004128). Verification requested against Indian Patent Journal.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => alert('Claim verified.')}
                  className="px-3 py-1.5 bg-[#1d4ed8] text-white rounded text-xs font-semibold hover:bg-[#0037b0]"
                >
                  Approve Claim
                </button>
                <button
                  type="button"
                  onClick={() => alert('Clarification requested.')}
                  className="px-3 py-1.5 bg-white text-[#434655] rounded text-xs font-semibold border"
                >
                  Query Faculty
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#eff4ff] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0b1c30]">Dr. Rahul Sen (FAC001)</span>
                <span className="px-2 py-0.5 rounded bg-blue-100 text-[#1d4ed8] text-[10px] font-bold">7/8 Verified</span>
              </div>
              <p className="text-xs text-[#434655]">
                All Scopus DOIs successfully matched with Scopus API indexing metrics. Awaiting final award certificate verification.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => alert('Scopus DOIs matched 100%.')}
                  className="px-3 py-1.5 bg-white text-[#1d4ed8] rounded text-xs font-semibold border"
                >
                  View Scopus Audit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ECM Schedule & Committee Panel */}
      {activeWorkflowTab === 'schedule' && (
        <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Upcoming Evaluation Committee Meetings</h3>
              <p className="text-xs text-[#747686]">Statutory university board compositions and scheduled evaluation panels.</p>
            </div>
            <button
              type="button"
              onClick={() => alert('Synced with University Google Calendar.')}
              className="px-4 py-2 bg-[#1d4ed8] text-white text-xs font-semibold rounded-lg hover:bg-[#0037b0]"
            >
              Sync Calendar
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#eff4ff] border-l-4 border-l-[#1d4ed8] space-y-2">
            <span className="text-[10px] font-mono text-[#1d4ed8] font-bold">SESSION ECM-2026-CSE-01</span>
            <h4 className="text-sm font-bold text-[#0b1c30]">CSE Faculty Promotion & Periodic Review</h4>
            <div className="flex gap-4 text-xs text-[#434655]">
              <span>📅 04 Oct 2026, 11:00 AM</span>
              <span>📍 Conference Room 2, Central Admin Block</span>
            </div>
            <p className="text-xs text-[#434655]">Candidate: <strong>Dr. Rahul Sen (FAC001)</strong></p>
            <div className="pt-2 border-t border-[#e5eeff] text-xs text-[#747686]">
              Committee: Prof. A. Bhattacharya (Chair), Dr. S. K. Mitra (HOD), Dr. P. K. Guha, Dr. N. Sengupta (IIT KGP), Ms. T. Sen (HR)
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Committee Scoring Workspace */}
      {activeWorkflowTab === 'scoring' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                className="w-14 h-14 rounded-xl object-cover shadow-sm"
                alt="Dr. Rahul Sen"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8gZT4WeV-HMIUsIzh7oHwcZhr9GvD-ewcaMlbYM0jwtCZzMr1BL2N4WVQ2Ok1MmOtCcI_FpzxFxAZa4-B-wyXDbYXVe3KX5yM3e7uayCKcTL0_c_jQYwaP-9zIsWgdwMJd-qz0j-H2IAA7MeiQZcG8C2Q8j8W6T1Cxl1aZdEvdP03rofxLDbucYh-Mxi7ohOA0_ugz6KZfwyKrc0-1sk4hxEX84qsvBZDJprF3E6ODlp0eRtkONWB"
              />
              <div>
                <h3 className="text-lg font-bold text-[#0b1c30]">Dr. Rahul Sen (FAC001)</h3>
                <p className="text-xs text-[#747686]">Assistant Professor • Dept. of Computer Science & Engineering</p>
              </div>
            </div>

            <div className="flex items-center gap-6 bg-[#eff4ff] px-6 py-3 rounded-xl shrink-0">
              <div className="text-right">
                <span className="text-[10px] text-[#747686] uppercase font-bold">Total Matrix Score</span>
                <div className="text-2xl font-bold text-[#1d4ed8]">
                  {totalCalculatedScore} <span className="text-xs text-[#747686]">/ 300</span>
                </div>
              </div>
              <div className="h-8 w-px bg-[#c4c5d7]"></div>
              <div>
                <span className="text-[10px] text-[#747686] uppercase font-bold">Final Grade</span>
                <div className="text-sm font-bold text-[#0b1c30]">Very Good (Band A)</div>
              </div>
            </div>
          </div>

          {/* 4 Rubric Category Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
              <div className="flex justify-between text-xs text-[#747686]">
                <span>Category 1</span>
                <span>Max 100</span>
              </div>
              <p className="text-xs font-bold text-[#0b1c30]">Teaching Performance</p>
              <input
                type="number"
                min="0"
                max="100"
                value={scores.teachingPerformance}
                onChange={(e) => setScores({ ...scores, teachingPerformance: Number(e.target.value) })}
                className="w-full text-2xl font-bold text-[#1d4ed8] p-2 bg-[#eff4ff] rounded-lg border outline-none"
              />
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
              <div className="flex justify-between text-xs text-[#747686]">
                <span>Category 2</span>
                <span>Max 100</span>
              </div>
              <p className="text-xs font-bold text-[#0b1c30]">Research Contribution</p>
              <input
                type="number"
                min="0"
                max="100"
                value={scores.researchContribution}
                onChange={(e) => setScores({ ...scores, researchContribution: Number(e.target.value) })}
                className="w-full text-2xl font-bold text-[#1d4ed8] p-2 bg-[#eff4ff] rounded-lg border outline-none"
              />
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
              <div className="flex justify-between text-xs text-[#747686]">
                <span>Category 3</span>
                <span>Max 50</span>
              </div>
              <p className="text-xs font-bold text-[#0b1c30]">Student Development</p>
              <input
                type="number"
                min="0"
                max="50"
                value={scores.studentDevelopment}
                onChange={(e) => setScores({ ...scores, studentDevelopment: Number(e.target.value) })}
                className="w-full text-2xl font-bold text-[#1d4ed8] p-2 bg-[#eff4ff] rounded-lg border outline-none"
              />
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
              <div className="flex justify-between text-xs text-[#747686]">
                <span>Category 4</span>
                <span>Max 50</span>
              </div>
              <p className="text-xs font-bold text-[#0b1c30]">Institutional Contribution</p>
              <input
                type="number"
                min="0"
                max="50"
                value={scores.institutionalContribution}
                onChange={(e) => setScores({ ...scores, institutionalContribution: Number(e.target.value) })}
                className="w-full text-2xl font-bold text-[#1d4ed8] p-2 bg-[#eff4ff] rounded-lg border outline-none"
              />
            </div>
          </div>

          {/* Committee Remarks and Submit */}
          <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-[#0b1c30]">Official Committee Remarks & Recommendations</h4>
            <textarea
              rows={4}
              value={scores.remarks}
              onChange={(e) => setScores({ ...scores, remarks: e.target.value })}
              className="w-full p-3 rounded-lg bg-[#eff4ff] border border-[#c4c5d7] text-xs text-[#0b1c30] outline-none"
            />
            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-[#747686]">Digital stamp verified • Ratified by Board</span>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleScoreSubmit}
                className="px-5 py-2 bg-[#bb0112] text-white text-xs font-semibold rounded-lg hover:bg-red-800 transition-colors shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Score to HR'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Immutable Workflow & Approval History */}
      {activeECM?.id && (
        <ApprovalHistory
          module="ECM"
          recordId={activeECM.id}
          title={`Faculty ECM Defense Audit Trail (${activeECM.ecmCode || 'PBAS'})`}
        />
      )}
    </div>
  );
};

