import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { Sidebar } from './components/layout/Sidebar.tsx';
import { Header } from './components/layout/Header.tsx';
import { ProtectedRoute } from './components/routing/ProtectedRoute.tsx';

// Views
import { LoginView } from './components/views/LoginView.tsx';
import { DashboardView } from './components/views/DashboardView.tsx';
import { GroupDView } from './components/views/GroupDView.tsx';
import { KRAView } from './components/views/KRAView.tsx';
import { FacultyECMView } from './components/views/FacultyECMView.tsx';
import { EvaluationMatrixView } from './components/views/EvaluationMatrixView.tsx';
import { ApprovalsView } from './components/views/ApprovalsView.tsx';
import { EmployeesView } from './components/views/EmployeesView.tsx';
import { ReportsView } from './components/views/ReportsView.tsx';
import { AuditLogsView } from './components/views/AuditLogsView.tsx';
import { NotificationsView } from './components/views/NotificationsView.tsx';
import { Stage5GovernanceView } from './components/views/Stage5GovernanceView.tsx';
import { PbasReportView } from './components/views/PbasReportView.tsx';
import { SettingsView } from './components/views/SettingsView.tsx';
import { NotFoundView } from './components/views/NotFoundView.tsx';
// Main Authenticated Layout Shell
function AppLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  return (
    <div className="bg-[#f8f9ff] text-[#0b1c30] min-h-screen antialiased flex flex-col">
      {/* Sidebar Navigation (Persona-Scoped, Dark Navy & Responsive Drawer) */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Container with 256px (w-64) desktop Sidebar offset */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        {/* Top Header (Breadcrumbs, Real Cycle Selector, Live Identity Chip) */}
        <Header
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        {/* Dynamic Route View Component with natural page vertical scroll */}
        <main className="w-full pt-16 bg-[#f8f9ff] pb-12 flex-1 min-h-[calc(100vh-4rem)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* Public / Authentication Route */}
          <Route path="/login" element={<LoginView />} />

          {/* Protected Application Workspace */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Index redirect to Dashboard */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardView />} />

              {/* Group-D Monthly Staff Appraisal & Retention */}
              <Route path="/group-d" element={<GroupDView />} />
              <Route path="/group-d/:id" element={<GroupDView />} />
              <Route path="/group-d-appraisal" element={<Navigate to="/group-d" replace />} />
              <Route path="/group-d-appraisal/:id" element={<GroupDView />} />

              {/* KRA / KPI Goal Setting & Quarterly Reviews */}
              <Route path="/kras" element={<KRAView />} />
              <Route path="/kras/:id" element={<KRAView />} />
              <Route path="/kras/:id/quarterly/:quarter" element={<KRAView />} />
              <Route path="/kra-kpi-appraisal" element={<Navigate to="/kras" replace />} />

              {/* Faculty UGC PBAS / ECM Defense Lifecycle */}
              <Route path="/faculty-ecm" element={<FacultyECMView />} />
              <Route path="/faculty-ecm/:id" element={<FacultyECMView />} />
              <Route path="/faculty-ecm/:id/:tab" element={<FacultyECMView />} />

              {/* Executive Evaluation Matrix & Increment Dossiers */}
              <Route path="/evaluation-matrix" element={<EvaluationMatrixView />} />
              <Route path="/evaluation-matrix/:id" element={<EvaluationMatrixView />} />

              {/* Consolidated Approvals Action Desk */}
              <Route path="/approvals" element={<ApprovalsView />} />
              <Route path="/my-approvals" element={<Navigate to="/approvals" replace />} />

              {/* Employee Directory */}
              <Route path="/employees" element={<EmployeesView />} />

              {/* Real-time Notification Stream */}
              <Route path="/notifications" element={<NotificationsView />} />

              {/* Statutory UGC Reports & Institutional Analytics */}
              <Route path="/reports" element={<ReportsView />} />
              <Route path="/reports-and-analytics" element={<Navigate to="/reports" replace />} />

              {/* Statutory UGC PBAS 2018 Gazette Report */}
              <Route path="/pbas-report" element={<PbasReportView />} />
              <Route path="/pbas-report/:ecmId" element={<PbasReportView />} />
              <Route path="/pbas-report-generator" element={<Navigate to="/pbas-report" replace />} />

              {/* Stage 5 Governance: Grievance Appeals, PIPs, 360 Feedback */}
              <Route path="/governance" element={<Stage5GovernanceView />} />
              <Route path="/stage5-governance" element={<Navigate to="/governance" replace />} />

              {/* Cryptographic Audit Ledger */}
              <Route path="/audit-logs" element={<AuditLogsView />} />

              {/* System Administration & Settings */}
              <Route path="/admin" element={<AuditLogsView />} />
              <Route path="/settings" element={<SettingsView />} />

              {/* 404 Route Not Found */}
              <Route path="*" element={<NotFoundView />} />
            </Route>
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
