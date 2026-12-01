import api from './api.ts';

// 1. Auth Service
export const authService = {
  login: async (identifier: string, password: string) => {
    const res: any = await api.post('/auth/login', { identifier, password });
    if (res.data?.token) {
      localStorage.setItem('tnu_pms_token', res.data.token);
    }
    return res.data;
  },
  getMe: async () => {
    const res: any = await api.get('/auth/me');
    return res.data;
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('tnu_pms_token');
    }
  },
  getDemoAccounts: async () => {
    const res: any = await api.get('/auth/demo-accounts');
    return res.data;
  },
};

// 2. Employee & Department Service
export const employeeService = {
  getDepartments: async () => {
    const res: any = await api.get('/departments');
    return res.data;
  },
  getEmployees: async () => {
    const res: any = await api.get('/employees');
    return res.data;
  },
  getEmployeeById: async (id: string) => {
    const res: any = await api.get(`/employees/${id}`);
    return res.data;
  },
  getPerformanceHistory: async (id: string) => {
    const res: any = await api.get(`/employees/${id}/performance-history`);
    return res.data;
  },
};

// 3. KRA Service
export const kraService = {
  getKRAs: async (params?: { employeeId?: string; status?: string }) => {
    const res: any = await api.get('/kras', { params });
    return res.data;
  },
  getAllKRAs: async (params?: { employeeId?: string; status?: string }) => {
    const res: any = await api.get('/kras', { params });
    return res.data;
  },
  getMyKRAs: async () => {
    const res: any = await api.get('/kras/my');
    return res.data;
  },
  getKRAById: async (id: string) => {
    const res: any = await api.get(`/kras/${id}`);
    return res.data;
  },
  createKRA: async (data: any) => {
    const res: any = await api.post('/kras', data);
    return res.data;
  },
  updateKRA: async (id: string, data: any) => {
    const res: any = await api.put(`/kras/${id}`, data);
    return res.data;
  },
  submitKRA: async (id: string) => {
    const res: any = await api.post(`/kras/${id}/submit`);
    return res.data;
  },
  approveKRA: async (id: string, managerRating?: number, managerComments?: string) => {
    const res: any = await api.post(`/kras/${id}/approve`, { managerRating, managerComments });
    return res.data;
  },
  hrVerifyKRA: async (id: string, action: 'VERIFY' | 'RETURN', remarks?: string) => {
    const res: any = await api.post(`/kras/${id}/hr-verify`, { action, remarks });
    return res.data;
  },
  deanEndorseKRA: async (id: string, action: 'APPROVE' | 'RETURN', comments?: string) => {
    const res: any = await api.post(`/kras/${id}/dean-endorse`, { action, comments });
    return res.data;
  },
  requestRevision: async (id: string, reason: string) => {
    const res: any = await api.post(`/kras/${id}/request-revision`, { reason });
    return res.data;
  },
  returnKRA: async (id: string, comments: string) => {
    const res: any = await api.post(`/kras/${id}/return`, { comments });
    return res.data;
  },
  validateWeightage: async () => {
    const res: any = await api.post('/kras/validate-weightage');
    return res.data;
  },
  unlockKRA: async (id: string, action: 'APPROVE' | 'REJECT' = 'APPROVE', reason?: string) => {
    const res: any = await api.post(`/kras/${id}/unlock`, { action, reason });
    return res.data;
  },
};

// 4. Quarterly Review Service
export const quarterlyReviewService = {
  getDeadlines: async () => {
    const res: any = await api.get('/quarterly-reviews/deadlines');
    return res.data;
  },
  getReviews: async (params?: { employeeId?: string; quarter?: string }) => {
    const res: any = await api.get('/quarterly-reviews', { params });
    return res.data;
  },
  getReviewById: async (id: string) => {
    const res: any = await api.get(`/quarterly-reviews/${id}`);
    return res.data;
  },
  initiateReview: async (quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4', employeeId?: string) => {
    const res: any = await api.post('/quarterly-reviews/initiate', { quarter, employeeId });
    return res.data;
  },
  submitReview: async (
    id: string,
    data: {
      employeeComments?: string;
      overallEmployeeRating?: number;
      items?: Array<{
        id: string;
        actualAchievement?: string;
        achievementPercentage?: number;
        employeeRating?: number;
        employeeComments?: string;
        evidenceUrl?: string;
        documentId?: string;
      }>;
    }
  ) => {
    const res: any = await api.post(`/quarterly-reviews/${id}/submit`, data);
    return res.data;
  },
  evaluateReview: async (
    id: string,
    data: {
      action?: 'APPROVE' | 'RETURN';
      remarks?: string;
      comments?: string;
      managerComments?: string;
      overallManagerRating?: number;
      items?: Array<{
        id: string;
        managerRating?: number;
        managerComments?: string;
      }>;
    }
  ) => {
    const res: any = await api.post(`/quarterly-reviews/${id}/evaluate`, data);
    return res.data;
  },
  deanReview: async (id: string, data: { action: 'APPROVE' | 'RETURN'; comments?: string }) => {
    const res: any = await api.post(`/quarterly-reviews/${id}/dean-review`, data);
    return res.data;
  },
};

// 5. Group-D Appraisal Service
export const groupDService = {
  getAppraisals: async (params?: { department?: string; status?: string; month?: string }) => {
    const res: any = await api.get('/group-d', { params });
    return res.data;
  },
  getAppraisalById: async (id: string) => {
    const res: any = await api.get(`/group-d/${id}`);
    return res.data;
  },
  evaluate: async (id: string, data: { criteria: any[]; reviewerRemarks?: string }) => {
    const res: any = await api.post(`/group-d/${id}/evaluate`, data);
    return res.data;
  },
  transition: async (id: string, action: string, remarks?: string) => {
    const res: any = await api.post(`/group-d/${id}/transition`, { action, remarks });
    return res.data;
  },
  getConsolidations: async (year?: number) => {
    const res: any = await api.get('/group-d/consolidation', { params: { year } });
    return res.data;
  },
  calculateConsolidations: async (data?: { employeeId?: string; year?: number; academicYear?: string }) => {
    const res: any = await api.post('/group-d/consolidation/calculate', data || {});
    return res.data;
  },
  submitConsolidationDecision: async (id: string, data: { status: string; hrRemarks?: string; managementRecommendation?: string }) => {
    const res: any = await api.post(`/group-d/consolidation/${id}/decision`, data);
    return res.data;
  },
  getSlaStatus: async (params?: { month?: string; year?: number }) => {
    const res: any = await api.get('/deadline/group-d-status', { params });
    return res.data;
  },
};

// 6. Faculty ECM Service
export const ecmService = {
  getECMs: async () => {
    const res: any = await api.get('/ecm');
    return res.data;
  },
  getFacultyECMs: async () => {
    const res: any = await api.get('/ecm');
    return res.data;
  },
  getECMById: async (id: string) => {
    const res: any = await api.get(`/ecm/${id}`);
    return res.data;
  },
  initiate: async (data: { facultyId: string; scheduledDate?: string; venue?: string; academicYear?: string }) => {
    const res: any = await api.post('/ecm/initiate', data);
    return res.data;
  },
  submitSelfAppraisal: async (id: string, data: { completionPercentage?: number; submitImmediately?: boolean; entries: any[] }) => {
    const res: any = await api.post(`/ecm/${id}/self-appraisal`, data);
    return res.data;
  },
  assignVerifier: async (id: string, data: { verifierId: string; category?: string; remarks?: string }) => {
    const res: any = await api.post(`/ecm/${id}/assign-verifier`, data);
    return res.data;
  },
  verifyClaim: async (verificationId: string, data: { action: 'VERIFY' | 'RETURN'; remarks?: string }) => {
    const res: any = await api.post(`/ecm/verifications/${verificationId}/verify`, data);
    return res.data;
  },
  scheduleDefense: async (id: string, data: { scheduledDate: string; venue: string; memberIds?: string[]; externalExperts?: string[] }) => {
    const res: any = await api.post(`/ecm/${id}/schedule`, data);
    return res.data;
  },
  notifyFaculty: async (id: string, data?: { instructions?: string; venue?: string }) => {
    const res: any = await api.post(`/ecm/${id}/notify-faculty`, data || {});
    return res.data;
  },
  conveneDefense: async (id: string) => {
    const res: any = await api.post(`/ecm/${id}/convene`, {});
    return res.data;
  },
  submitMemberScore: async (id: string, scores: {
    teachingPerformance: number;
    researchContribution: number;
    studentDevelopment: number;
    institutionalContribution: number;
    remarks?: string;
  }) => {
    const res: any = await api.post(`/ecm/${id}/member-score`, scores);
    return res.data;
  },
  getMemberScores: async (id: string) => {
    const res: any = await api.get(`/ecm/${id}/member-scores`);
    return res.data;
  },
  ratifyConsensus: async (id: string, data: { remarks?: string; externalExpertEndorsements?: string[] }) => {
    const res: any = await api.post(`/ecm/${id}/ratify`, data);
    return res.data;
  },
  hrReview: async (id: string, data?: { remarks?: string }) => {
    const res: any = await api.post(`/ecm/${id}/hr-review`, data || {});
    return res.data;
  },
  returnDocket: async (id: string, data: { remarks: string; targetStage?: string }) => {
    const res: any = await api.post(`/ecm/${id}/return`, data);
    return res.data;
  },
  submitScores: async (id: string, scores: {
    teachingPerformance: number;
    researchContribution: number;
    studentDevelopment: number;
    institutionalContribution: number;
    remarks?: string;
  }) => {
    const res: any = await api.post(`/ecm/${id}/scores`, scores);
    return res.data;
  },
};

export const facultyEcmService = ecmService;

// 7. Evaluation Matrix Service
export const evaluationMatrixService = {
  getMatrices: async () => {
    const res: any = await api.get('/evaluation-matrix');
    return res.data;
  },
  getMatrixById: async (id: string) => {
    const res: any = await api.get(`/evaluation-matrix/${id}`);
    return res.data;
  },
  submitDecision: async (id: string, data: {
    decision: 'APPROVED' | 'RETURNED' | 'CLARIFICATION_REQUESTED';
    incrementTier: string;
    remarks?: string;
  }) => {
    const res: any = await api.post(`/evaluation-matrix/${id}/decision`, data);
    return res.data;
  },
  submitBatchDecision: async (data: {
    matrixIds: string[];
    decision: 'APPROVED' | 'RETURNED' | 'CLARIFICATION_REQUESTED';
    incrementTier?: string;
    remarks?: string;
  }) => {
    const res: any = await api.post('/evaluation-matrix/batch-decision', data);
    return res.data;
  },
  returnMatrix: async (id: string, remarks: string) => {
    const res: any = await api.post(`/evaluation-matrix/${id}/return`, { remarks });
    return res.data;
  },
  clarifyMatrix: async (id: string, clarification: string) => {
    const res: any = await api.post(`/evaluation-matrix/${id}/clarify`, { clarification });
    return res.data;
  },
  getSanctionLetter: async (id: string) => {
    const res: any = await api.get(`/evaluation-matrix/${id}/sanction-letter`);
    return res.data;
  },
  submitDeanReview: async (id: string, data: {
    recommendation: 'RECOMMENDED' | 'NOT_RECOMMENDED' | 'CLARIFICATION_REQUIRED';
    remarks: string;
  }) => {
    const res: any = await api.post(`/evaluation-matrix/${id}/dean-review`, data);
    return res.data;
  },
};

// 8. Document Service
export const documentService = {
  getDocuments: async () => {
    const res: any = await api.get('/documents');
    return res.data;
  },
  upload: async (formData: FormData) => {
    const res: any = await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  verify: async (id: string, status: string, remarks?: string) => {
    const res: any = await api.post(`/documents/${id}/verify`, { status, remarks });
    return res.data;
  },
};

// 9. Approval Inbox Service
export const approvalService = {
  getMyApprovals: async () => {
    const res: any = await api.get('/approvals/my');
    return res.data;
  },
};

// 10. Reports Service
export const reportService = {
  getDashboardReports: async () => {
    const res: any = await api.get('/reports/dashboard');
    return res.data;
  },
};

// 11. Notification Service
export const notificationService = {
  getNotifications: async () => {
    const res: any = await api.get('/notifications');
    return res.data;
  },
  markAsRead: async (id: string) => {
    const res: any = await api.put(`/notifications/${id}/read`);
    return res.data;
  },
};

// 12. Audit Service
export const auditService = {
  getAuditLogs: async () => {
    const res: any = await api.get('/audit-logs');
    return res.data;
  },
  verifyIntegrity: async () => {
    const res: any = await api.get('/audit-logs/verify-integrity');
    return res.data;
  },
};

// 13. Deadline & SLA Service (Phase 3)
export const deadlineService = {
  calculateWorkingDays: async (startDate: string, workingDays = 7, academicYear = '2026-27') => {
    const res: any = await api.post('/deadline/calculate-working-days', { startDate, workingDays, academicYear });
    return res.data;
  },
  getGroupDStatus: async (month = 'September', year = 2026) => {
    const res: any = await api.get('/deadline/group-d-status', { params: { month, year } });
    return res.data;
  },
  getCurrentPolicy: async () => {
    const res: any = await api.get('/policies/current');
    return res.data;
  },
  getHolidays: async (academicYear = '2026-27') => {
    const res: any = await api.get('/holidays', { params: { academicYear } });
    return res.data;
  },
};

// 14. Group-D Annual Consolidation Service (Phase 3)
export const consolidationService = {
  getConsolidations: async (year = 2026) => {
    const res: any = await api.get('/group-d/consolidation', { params: { year } });
    return res.data;
  },
  calculateConsolidation: async (data: { employeeId?: string; year?: number; academicYear?: string }) => {
    const res: any = await api.post('/group-d/consolidation/calculate', data);
    return res.data;
  },
  finalizeDecision: async (id: string, data: { status: 'APPROVED' | 'REJECTED'; hrRemarks?: string; managementRecommendation?: string }) => {
    const res: any = await api.post(`/group-d/consolidation/${id}/decision`, data);
    return res.data;
  },
};

// 15. UGC PBAS Verification Service (Phase 3)
export const verificationService = {
  getSelfAppraisalDossier: async (ecmId: string) => {
    const res: any = await api.get(`/ecm/${ecmId}/self-appraisal`);
    return res.data;
  },
  upsertEntry: async (ecmId: string, data: any) => {
    const res: any = await api.post(`/ecm/${ecmId}/self-appraisal/entries`, data);
    return res.data;
  },
  assignVerifier: async (ecmId: string, data: { verifierId: string; category?: string; documentId?: string; remarks?: string }) => {
    const res: any = await api.post(`/ecm/${ecmId}/assign-verifier`, data);
    return res.data;
  },
  getVerifications: async (ecmId: string) => {
    const res: any = await api.get(`/ecm/${ecmId}/verifications`);
    return res.data;
  },
  verifyClaim: async (assignmentId: string, data: { status: 'VERIFIED' | 'CORRECTION_REQUIRED'; remarks: string }) => {
    const res: any = await api.post(`/ecm/verifications/${assignmentId}/verify`, data);
    return res.data;
  },
};

// 16. Outbox Sync Service (Phase 3)
export const outboxService = {
  getEvents: async (params?: { status?: string; employeeId?: string }) => {
    const res: any = await api.get('/outbox', { params });
    return res.data;
  },
  syncEvent: async (id: string) => {
    const res: any = await api.post(`/outbox/${id}/sync`);
    return res.data;
  },
  processAll: async (limit = 20) => {
    const res: any = await api.post('/outbox/process-all', { limit });
    return res.data;
  },
};

// 17. Rating Rule Service (Phase 3)
export const ratingRuleService = {
  getRules: async (type?: string) => {
    const res: any = await api.get('/rating-rules', { params: { type } });
    return res.data;
  },
  evaluate: async (appraisalType: string, score: number) => {
    const res: any = await api.post('/rating-rules/evaluate', { appraisalType, score });
    return res.data;
  },
};

// 18. Analytics Service (Phase 4)
export const analyticsService = {
  getNaacCriterion6: async () => {
    const res: any = await api.get('/analytics/naac-criterion-6');
    return res.data;
  },
  getCasEligibility: async () => {
    const res: any = await api.get('/analytics/cas-eligibility');
    return res.data;
  },
  exportData: async (format: 'csv' | 'json' = 'json') => {
    if (format === 'csv') {
      const res = await api.get('/reports/export', {
        params: { format: 'csv' },
        responseType: 'text',
      });
      return res;
    }
    const res: any = await api.get('/reports/export', { params: { format: 'json' } });
    return res.data;
  },
};

// 19. Payroll Integration Service (Phase 4)
export const payrollService = {
  dispatchSync: async (matrixId: string) => {
    const res: any = await api.post('/payroll/dispatch-sync', { matrixId });
    return res.data;
  },
  dispatchGroupD: async (consolidationId: string) => {
    const res: any = await api.post(`/payroll/group-d-dispatch/${consolidationId}`);
    return res.data;
  },
};

// 20. Cycle Service (Phase 4)
export const cycleService = {
  getCycles: async () => {
    const res: any = await api.get('/cycles');
    return res.data;
  },
  getActiveCycle: async () => {
    const res: any = await api.get('/cycles/active');
    return res.data;
  },
  closeCycle: async (id: string, remarks?: string) => {
    const res: any = await api.post(`/cycles/${id}/close`, { remarks });
    return res.data;
  },
  archiveCycle: async (id: string) => {
    const res: any = await api.post(`/cycles/${id}/archive`);
    return res.data;
  },
};

// 21. Appeal & Grievance Service (Stage 5)
export const appealService = {
  fileAppeal: async (data: any) => {
    const res: any = await api.post('/appeals', data);
    return res.data;
  },
  getAppeals: async () => {
    const res: any = await api.get('/appeals');
    return res.data;
  },
  getAppealById: async (id: string) => {
    const res: any = await api.get(`/appeals/${id}`);
    return res.data;
  },
  scheduleHearing: async (id: string, data: any) => {
    const res: any = await api.post(`/appeals/${id}/hearing`, data);
    return res.data;
  },
  resolveAppeal: async (id: string, data: any) => {
    const res: any = await api.post(`/appeals/${id}/resolve`, data);
    return res.data;
  },
};

// 22. Performance Improvement Plan Service (Stage 5)
export const pipService = {
  initiatePIP: async (data: any) => {
    const res: any = await api.post('/pips', data);
    return res.data;
  },
  getPIPs: async () => {
    const res: any = await api.get('/pips');
    return res.data;
  },
  getPIPById: async (id: string) => {
    const res: any = await api.get(`/pips/${id}`);
    return res.data;
  },
  addCheckin: async (id: string, data: any) => {
    const res: any = await api.post(`/pips/${id}/checkin`, data);
    return res.data;
  },
  finalizePIP: async (id: string, data: any) => {
    const res: any = await api.post(`/pips/${id}/finalize`, data);
    return res.data;
  },
};

// 23. 360 Degree Feedback Service (Stage 5)
export const feedback360Service = {
  submitFeedback: async (data: any) => {
    const res: any = await api.post('/feedback-360', data);
    return res.data;
  },
  getAggregated: async (employeeId: string) => {
    const res: any = await api.get(`/feedback-360/employee/${employeeId}`);
    return res.data;
  },
};

// 24. System Service (Stage 5)
export const systemService = {
  getDeepDiagnostics: async () => {
    const res: any = await api.get('/system/health/extended');
    return res.data;
  },
  createBackup: async () => {
    const res: any = await api.post('/system/backup');
    return res.data;
  },
  verifyBackup: async (id: string) => {
    const res: any = await api.get(`/system/backup/${id}/verify`);
    return res.data;
  },
};

// 25. PBAS Report Service
export const pbasReportService = {
  getReportDossier: async (ecmId: string) => {
    const res: any = await api.get(`/pbas/${ecmId}`);
    return res.data;
  },
  getHistory: async (facultyId: string) => {
    const res: any = await api.get(`/pbas/history/${facultyId}`);
    return res.data;
  },
  getPrintableHtmlUrl: (ecmId: string) => `/api/pbas/${ecmId}/html`,
};

// 26. Exception Service (BG-20)
export const exceptionService = {
  getExceptions: async () => {
    const res: any = await api.get('/exceptions');
    return res.data;
  },
};

// 27. Workflow Service (History & Deadlines)
export const workflowService = {
  getHistory: async (module: string, recordId: string) => {
    const res: any = await api.get(`/workflow-history/${module}/${recordId}`);
    return res.data;
  },
  getDeadlines: async () => {
    const res: any = await api.get('/reports/deadlines');
    return res.data;
  },
};

// 28. File Upload Validation
export const validateUploadFile = (file: File) => {
  const allowed = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/zip',
    'application/x-zip-compressed',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const blocked = ['.exe', '.sh', '.bat', '.cmd', '.js', '.vbs', '.py', '.msi', '.bin'];
  const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
  const max = 10 * 1024 * 1024; // 10 MB limit
  if (blocked.includes(ext)) {
    throw new Error('Executable and script files (.exe, .bat, .sh, etc.) are strictly prohibited.');
  }
  if (!allowed.includes(file.type)) {
    throw new Error('Unsupported file type. Allowed formats: PDF, PNG, JPG, WEBP, ZIP, DOC, DOCX.');
  }
  if (file.size > max) {
    throw new Error('File exceeds the maximum allowable size of 10 MB.');
  }
  return true;
};




