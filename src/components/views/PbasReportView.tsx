import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pbasReportService, ecmService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

export const PbasReportView: React.FC = () => {
  const { user } = useAuth();
  const { ecmId } = useParams<{ ecmId?: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dossier' | 'historical' | 'print-preview'>('dossier');
  const [dossier, setDossier] = useState<any>(null);
  const [history, setHistory] = useState<any>(null);
  const [ecms, setEcms] = useState<any[]>([]);
  const [selectedEcmId, setSelectedEcmId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    loadEcms();
  }, []);

  useEffect(() => {
    if (ecmId) {
      setSelectedEcmId(ecmId);
      loadDossier(ecmId);
    }
  }, [ecmId]);

  async function loadEcms() {
    setIsLoading(true);
    try {
      const ecmList = await ecmService.getECMs();
      setEcms(ecmList || []);
      const targetId = ecmId || ecmList?.[0]?.id;
      if (targetId) {
        setSelectedEcmId(targetId);
        const chosen = ecmList?.find((e: any) => e.id === targetId) || ecmList?.[0];
        await Promise.all([
          loadDossier(targetId),
          loadHistory(chosen?.facultyId || 'FAC001'),
        ]);
      }
    } catch (err) {
      console.error('Failed to load ECMs for PBAS:', err);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadDossier(ecmId: string) {
    try {
      const data = await pbasReportService.getReportDossier(ecmId);
      setDossier(data);
    } catch (err) {
      console.error('Failed to fetch PBAS dossier:', err);
    }
  }

  async function loadHistory(empId: string) {
    try {
      const data = await pbasReportService.getHistory(empId);
      setHistory(data);
    } catch (err) {
      console.error('Failed to fetch PBAS history:', err);
    }
  }

  const handleSelectEcm = async (id: string) => {
    setSelectedEcmId(id);
    navigate(`/pbas-report/${id}`);
    const chosen = ecms.find((e) => e.id === id);
    await Promise.all([
      loadDossier(id),
      loadHistory(chosen?.facultyId || 'FAC001'),
    ]);
  };

  const pA = dossier?.partA_AcademicProfile;
  const pB = dossier?.partB_CategoryApiScores;
  const pC = dossier?.partC_EvidenceAppendix || [];
  const pD = dossier?.partD_GovernanceLedger || [];
  const pE = dossier?.partE_CommitteeRecommendation;
  const meta = dossier?.reportMetadata;

  const handleExportJson = () => {
    if (!dossier) return;
    const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TNU_PBAS_${pA?.employeeCode || 'FAC001'}_2026-27.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    if (!dossier) return;
    const rows = [
      ['Faculty Name', pA?.facultyName || ''],
      ['Employee Code', pA?.employeeCode || ''],
      ['Department', pA?.departmentName || ''],
      ['Category I (Teaching)', String(pB?.categoryI_Teaching?.verifiedScore ?? 0)],
      ['Category II (Co-Curricular)', String(pB?.categoryII_CoCurricular?.verifiedScore ?? 0)],
      ['Category III (Research)', String(pB?.categoryIII_Research?.verifiedScore ?? 0)],
      ['Total Official API Score', String(pB?.consolidatedSummary?.officialPbasApiScore ?? 0)],
      ['Performance Grade', pB?.consolidatedSummary?.performanceGrade || ''],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TNU_PBAS_${pA?.employeeCode || 'FAC001'}_2026-27.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-6 md:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full">
      {/* Top Banner with University Identity & UGC Gazette Reference */}
      <div className="relative overflow-hidden rounded-xl bg-white p-6 md:p-8 shadow-sm">
        <div className="absolute -right-20 -top-24 w-96 h-96 rounded-full bg-blue-100/40 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#1d4ed8] text-white text-[11px] uppercase tracking-wider font-bold">
                UGC PBAS Gazette 2018
              </span>
              <span className="px-3 py-1 rounded-full bg-[#eff4ff] text-[#434655] text-xs font-semibold">
                Academic Year {meta?.academicYear || '2026–27'}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#eff4ff] text-[#434655] text-xs">
                Performance-Based Appraisal System
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#0b1c30] text-white flex items-center justify-center font-bold text-xl shadow-sm ring-2 ring-[#eff4ff]">
                <span className="material-symbols-outlined text-3xl">menu_book</span>
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-[#0b1c30] tracking-tight">
                    {pA?.facultyName || 'Dr. Rahul Sen'}
                  </h1>
                  <span className="px-2 py-0.5 rounded-lg bg-[#eff4ff] text-xs font-mono text-[#1d4ed8] font-bold">
                    {pA?.employeeCode || 'FAC001'}
                  </span>
                </div>
                <p className="text-xs text-[#747686] flex items-center gap-2 mt-0.5">
                  <span className="material-symbols-outlined text-base">apartment</span>
                  <span>{pA?.departmentName || 'Department of Computer Science & Engineering'}</span>
                  <span>•</span>
                  <span className="font-semibold text-[#0b1c30]">{pA?.schoolName || 'School of Engineering & Technology'}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">print</span>
              <span>Print Official Gazette PDF</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="px-4 py-2 rounded-lg bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">download</span>
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2 rounded-lg bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">table_view</span>
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Bento Metric Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Metric 1: Total Official API Score */}
        <div className="rounded-xl bg-white p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Total API Score</span>
            <span className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#1d4ed8] flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">military_tech</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#1d4ed8]">
              {pB?.consolidatedSummary.officialPbasApiScore || 222.0}
            </span>
            <span className="text-xs text-[#747686]">/ {pB?.consolidatedSummary.maxPossibleScore || 230}</span>
          </div>
          <div className="mt-3 pt-2 flex items-center justify-between text-xs text-[#747686] border-t border-[#eff4ff]">
            <span>Performance</span>
            <span className="text-emerald-700 font-bold">Outstanding</span>
          </div>
        </div>

        {/* Metric 2: Category I Teaching */}
        <div className="rounded-xl bg-white p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Category I (Teaching)</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">school</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0b1c30]">
              {pB?.categoryI_Teaching.cappedScore || 94.0}
            </span>
            <span className="text-xs text-[#747686]">/ 100 Max</span>
          </div>
          <div className="mt-3 pt-2 text-xs font-semibold text-emerald-700 flex items-center gap-1 border-t border-[#eff4ff]">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            <span>Min 80 Met (Exceeded)</span>
          </div>
        </div>

        {/* Metric 3: Category II Co-Curricular */}
        <div className="rounded-xl bg-white p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Category II (Extension)</span>
            <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">diversity_3</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0b1c30]">
              {pB?.categoryII_CoCurricular.cappedScore || 48.0}
            </span>
            <span className="text-xs text-[#747686]">/ 50 Max</span>
          </div>
          <div className="mt-3 pt-2 text-xs font-semibold text-blue-700 flex items-center gap-1 border-t border-[#eff4ff]">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            <span>Min 30 Met (Exceeded)</span>
          </div>
        </div>

        {/* Metric 4: Category III Research */}
        <div className="rounded-xl bg-white p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">Category III (Research)</span>
            <span className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">science</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-purple-700">
              {pB?.categoryIII_Research.verifiedScore || 80.0}
            </span>
            <span className="text-xs text-[#747686]">Uncapped</span>
          </div>
          <div className="mt-3 pt-2 text-xs text-[#747686] flex items-center justify-between border-t border-[#eff4ff]">
            <span>UGC-CARE / Scopus</span>
            <span className="text-purple-700 font-bold">4 Publications</span>
          </div>
        </div>

        {/* Metric 5: CAS Promotion Verdict */}
        <div className="rounded-xl bg-white p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#434655] uppercase font-semibold">CAS Promotion</span>
            <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">workspace_premium</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-xl font-bold text-emerald-700">ELIGIBLE</span>
          </div>
          <div className="mt-3 pt-2 text-xs font-bold text-emerald-700 flex items-center justify-between border-t border-[#eff4ff]">
            <span>Stage 1 → 2</span>
            <span>Level 11 (Sr. Scale)</span>
          </div>
        </div>
      </div>

      {/* Navigation Tab Bar */}
      <div className="rounded-xl bg-white p-2 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('dossier')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'dossier'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">article</span>
            <span>UGC PBAS Gazette Dossier</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('historical')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'historical'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">history</span>
            <span>Historical Trajectory (YoY)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('print-preview')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'print-preview'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-base">visibility</span>
            <span>Official Gazette Print Preview</span>
          </button>
        </div>

        {/* ECM Selector */}
        {ecms.length > 1 && (
          <select
            value={selectedEcmId}
            onChange={(e) => handleSelectEcm(e.target.value)}
            className="px-3 py-1.5 bg-[#eff4ff] border border-[#dce9ff] text-xs font-medium rounded-lg text-[#0b1c30]"
          >
            {ecms.map((e) => (
              <option key={e.id} value={e.id}>
                {e.ecmCode} — {e.faculty?.user?.name || 'Faculty Member'}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* TAB 1: FULL PBAS DOSSIER */}
      {activeTab === 'dossier' && (
        <div className="space-y-6">
          {/* Part A: General Information */}
          <div className="rounded-xl bg-white p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#eff4ff] pb-3">
              <h2 className="text-base font-bold text-[#0b1c30] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#1d4ed8]">person</span>
                <span>Part A: General Information & Academic Background</span>
              </h2>
              <span className="text-xs px-2.5 py-1 rounded bg-[#eff4ff] text-[#1d4ed8] font-mono font-semibold">
                UGC Gazette Form I
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-[#eff4ff]">
                <div className="text-[#747686]">Faculty Full Name</div>
                <div className="font-bold text-[#0b1c30] text-sm mt-0.5">{pA?.facultyName}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#eff4ff]">
                <div className="text-[#747686]">Employee Identification Code</div>
                <div className="font-mono font-bold text-[#1d4ed8] text-sm mt-0.5">{pA?.employeeCode}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#eff4ff]">
                <div className="text-[#747686]">Current Academic Designation</div>
                <div className="font-bold text-[#0b1c30] text-sm mt-0.5">{pA?.designation}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#eff4ff]">
                <div className="text-[#747686]">Department & School</div>
                <div className="font-semibold text-[#0b1c30] mt-0.5">{pA?.departmentName} ({pA?.schoolCode})</div>
              </div>
              <div className="p-3 rounded-lg bg-[#eff4ff]">
                <div className="text-[#747686]">Highest Academic Credential</div>
                <div className="font-semibold text-[#0b1c30] mt-0.5">{pA?.highestQualification}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#eff4ff]">
                <div className="text-[#747686]">Current CAS Career Stage</div>
                <div className="font-semibold text-[#0b1c30] mt-0.5">{pA?.currentCasStage}</div>
              </div>
            </div>
          </div>

          {/* Part B: Category-wise API Score Calculation */}
          <div className="rounded-xl bg-white p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#eff4ff] pb-3">
              <h2 className="text-base font-bold text-[#0b1c30] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#1d4ed8]">calculate</span>
                <span>Part B: Category-wise UGC API Score Calculation</span>
              </h2>
              <span className="text-xs text-[#747686]">Strict 2018 Gazette Regulatory Formulas</span>
            </div>

            {/* Category I Sub-activities */}
            <div className="border border-[#eff4ff] rounded-xl overflow-hidden">
              <div className="bg-[#eff4ff] px-4 py-2.5 flex items-center justify-between font-bold text-xs text-[#0b1c30]">
                <span>Category I: Teaching, Learning & Evaluation Activities (Max 100 API Points)</span>
                <span className="text-emerald-700">Claimed: {pB?.categoryI_Teaching.claimedScore} | Capped: {pB?.categoryI_Teaching.cappedScore}</span>
              </div>
              <div className="divide-y divide-[#eff4ff]">
                {pB?.categoryI_Teaching.subActivities.map((sub: any, idx: number) => (
                  <div key={idx} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-[#0b1c30]">{sub.activity}</div>
                      <div className="text-[#747686]">{sub.remarks}</div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div>Claimed: <strong>{sub.claimed}</strong></div>
                      <div>Verified: <strong className="text-emerald-700">{sub.verified} API</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category II Sub-activities */}
            <div className="border border-[#eff4ff] rounded-xl overflow-hidden">
              <div className="bg-[#eff4ff] px-4 py-2.5 flex items-center justify-between font-bold text-xs text-[#0b1c30]">
                <span>Category II: Co-Curricular, Extension & Professional Development (Max 50 API Points)</span>
                <span className="text-blue-700">Claimed: {pB?.categoryII_CoCurricular.claimedScore} | Capped: {pB?.categoryII_CoCurricular.cappedScore}</span>
              </div>
              <div className="divide-y divide-[#eff4ff]">
                {pB?.categoryII_CoCurricular.subActivities.map((sub: any, idx: number) => (
                  <div key={idx} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-[#0b1c30]">{sub.activity}</div>
                      <div className="text-[#747686]">{sub.remarks}</div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div>Claimed: <strong>{sub.claimed}</strong></div>
                      <div>Verified: <strong className="text-blue-700">{sub.verified} API</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category III Research */}
            <div className="border border-[#eff4ff] rounded-xl overflow-hidden">
              <div className="bg-[#eff4ff] px-4 py-2.5 flex items-center justify-between font-bold text-xs text-[#0b1c30]">
                <span>Category III: Research & Academic Contributions (Uncapped Formula-based)</span>
                <span className="text-purple-700">Total Verified: {pB?.categoryIII_Research.verifiedScore} API Points</span>
              </div>
              <div className="divide-y divide-[#eff4ff]">
                {pB?.categoryIII_Research.subActivities.map((sub: any, idx: number) => (
                  <div key={idx} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-[#0b1c30]">{sub.activity}</div>
                      <div className="text-[#747686]">{sub.remarks}</div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div>Count: <strong>{sub.count} items</strong></div>
                      <div>API Score: <strong className="text-purple-700">{sub.verified} API</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Part C: Evidence Documents Appendix */}
          <div className="rounded-xl bg-white p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#eff4ff] pb-3">
              <h2 className="text-base font-bold text-[#0b1c30] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#1d4ed8]">folder_open</span>
                <span>Part C: Appendix of Verified Digital Evidence & Cryptographic Hashes</span>
              </h2>
              <span className="text-xs px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold">
                {pC.length} Verified Documents
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#eff4ff] text-[#434655]">
                    <th className="p-3">Doc Code</th>
                    <th className="p-3">Evidence Claim</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Size</th>
                    <th className="p-3">Verified By</th>
                    <th className="p-3">SHA-256 Checksum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff4ff]">
                  {pC.map((doc: any, i: number) => (
                    <tr key={i} className="hover:bg-[#eff4ff]/50">
                      <td className="p-3 font-mono font-bold text-[#1d4ed8]">{doc.documentCode}</td>
                      <td className="p-3 font-medium text-[#0b1c30]">{doc.title}</td>
                      <td className="p-3 text-[#747686]">{doc.category}</td>
                      <td className="p-3 text-[#747686]">{doc.fileSizeFormatted}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                          ✓ {doc.verifiedBy}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[10px] text-[#747686] truncate max-w-[140px]" title={doc.sha256Checksum}>
                        {doc.sha256Checksum.substring(0, 16)}...
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Part D: Governance Timeline & Digital Seal */}
          <div className="rounded-xl bg-white p-6 md:p-8 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#0b1c30] flex items-center gap-2 border-b border-[#eff4ff] pb-3">
              <span className="material-symbols-outlined text-[#1d4ed8]">verified_user</span>
              <span>Part D: Institutional Endorsement Ledger & SHA-256 Cryptographic Seal</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Approval timeline */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-[#434655] uppercase tracking-wider">Statutory Approval Chain</div>
                <div className="space-y-2">
                  {pD.map((item: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg border border-[#eff4ff] flex items-start gap-3 text-xs">
                      <span className="material-symbols-outlined text-emerald-600 text-lg shrink-0 mt-0.5">check_circle</span>
                      <div>
                        <div className="font-bold text-[#0b1c30]">{item.stage}</div>
                        <div className="text-[#747686] text-[11px]">{item.actorName} ({item.actorRole}) • {new Date(item.actionDate).toLocaleDateString()}</div>
                        <div className="text-[#434655] mt-1">{item.remarks}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Digital Seal Box */}
              <div className="p-5 rounded-xl bg-[#0b1c30] text-white flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#a4a9b8] uppercase font-bold tracking-wider">Digital Seal Registry</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold">
                      VERIFIED AUTHENTIC
                    </span>
                  </div>
                  <div className="mt-3 font-mono text-xs break-all bg-white/10 p-3 rounded-lg text-emerald-300">
                    {meta?.cryptographicSeal}
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[#c4c5d7] border-t border-white/10 pt-3">
                  <div><strong>Verification Token:</strong> <code>{meta?.verificationToken}</code></div>
                  <div><strong>Registry Issuer:</strong> {meta?.institutionName}</div>
                  <div><strong>Statutory Reference:</strong> {meta?.gazetteReference}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HISTORICAL TRAJECTORY */}
      {activeTab === 'historical' && history && (
        <div className="space-y-6">
          <div className="rounded-xl bg-white p-6 md:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#0b1c30]">Year-over-Year (YoY) PBAS Performance Progression</h2>
              <p className="text-xs text-[#747686] mt-0.5">
                Evaluation of 3-year cumulative API accrual for UGC Career Advancement Scheme (CAS) Stage 2 Promotion.
              </p>
            </div>

            {/* YoY Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {history.trajectory.map((yr: any, idx: number) => (
                <div key={idx} className="rounded-xl border border-[#eff4ff] p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#eff4ff] pb-2">
                    <span className="font-bold text-sm text-[#0b1c30]">{yr.academicYear}</span>
                    <span className="px-2 py-0.5 rounded bg-[#eff4ff] text-[#1d4ed8] text-xs font-bold">
                      {yr.performanceBand}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#747686]">Cat I (Teaching):</span>
                      <strong className="text-[#0b1c30]">{yr.categoryI_Score} API</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#747686]">Cat II (Co-Curricular):</span>
                      <strong className="text-[#0b1c30]">{yr.categoryII_Score} API</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#747686]">Cat III (Research):</span>
                      <strong className="text-purple-700">{yr.categoryIII_Score} API</strong>
                    </div>
                    <div className="flex justify-between border-t border-[#eff4ff] pt-2 font-bold">
                      <span>Total API Score:</span>
                      <span className="text-[#1d4ed8] text-sm">{yr.totalApiScore}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 p-2 rounded">
                    Merit Advance: {yr.incrementAwarded}
                  </div>
                </div>
              ))}
            </div>

            {/* 3-Year Cumulative Synthesis */}
            <div className="p-5 rounded-xl bg-[#eff4ff] border border-[#dce9ff] space-y-3">
              <h3 className="font-bold text-sm text-[#0b1c30]">UGC CAS Promotion Standing (Stage 1 → Stage 2)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-[#747686]">3-Year Cumulative Score:</span>
                  <div className="text-xl font-bold text-[#1d4ed8]">{history.cumulativeStats.total3YearApiScore} API</div>
                </div>
                <div>
                  <span className="text-[#747686]">Annual Average:</span>
                  <div className="text-xl font-bold text-[#0b1c30]">{history.cumulativeStats.averageAnnualApi} API</div>
                </div>
                <div>
                  <span className="text-[#747686]">Peer-Reviewed Papers:</span>
                  <div className="text-xl font-bold text-purple-700">{history.cumulativeStats.totalPeerReviewedPapers} Published</div>
                </div>
                <div>
                  <span className="text-[#747686]">CAS Committee Verdict:</span>
                  <div className="text-sm font-bold text-emerald-700">✓ RECOMMENDED FOR STAGE 2</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRINT PREVIEW */}
      {activeTab === 'print-preview' && (
        <div className="rounded-xl bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0b1c30]">Gazette Official Document Preview</h2>
              <p className="text-xs text-[#747686]">Formatted precisely for print and statutory committee dossier binders.</p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">print</span>
              <span>Print Official Dossier</span>
            </button>
          </div>

          <div className="border border-[#eff4ff] rounded-xl p-6 space-y-4 bg-[#f8f9ff] text-xs text-[#0b1c30]">
            <div className="border-b border-[#dce9ff] pb-3 flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold">{meta?.institutionName || 'The Neotia University (TNU)'}</h3>
                <p className="text-[#434655]">{meta?.gazetteReference || 'UGC Regulations (2018 Gazette)'}</p>
              </div>
              <div className="text-right font-mono text-[11px]">
                <div>Report ID: {meta?.reportId || 'PBAS-2026-FAC001'}</div>
                <div>Academic Year: {meta?.academicYear || '2026–27'}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><strong>Faculty Name:</strong> {pA?.facultyName}</div>
              <div><strong>Employee Code:</strong> {pA?.employeeCode}</div>
              <div><strong>Department:</strong> {pA?.departmentName}</div>
              <div><strong>Designation:</strong> {pA?.designation}</div>
              <div><strong>CAS Stage:</strong> {pA?.currentCasStage} → {pA?.targetCasStage}</div>
              <div><strong>Official PBAS Score:</strong> {pB?.consolidatedSummary?.officialPbasApiScore ?? 222} / 300 ({pB?.consolidatedSummary?.performanceGrade})</div>
            </div>
            <div className="pt-2 border-t border-[#dce9ff] font-mono text-[10px] text-[#545c72] break-all">
              Cryptographic Verification Seal: {meta?.cryptographicSeal}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
