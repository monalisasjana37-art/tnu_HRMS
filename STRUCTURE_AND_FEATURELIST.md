# Repository Structure & Feature List
## The Neotia University (TNU) — HRMS Module III Frontend

**Live Frontend:** [Open TNU HRMS Module III Portal](https://monalisasjana37-art.github.io/tnu_HRMS/)

---

## 1. Repository Directory Structure

```text
tnu-hrms-frontend/
├── .github/
│   └── workflows/
│       └── deploy.yml                         # GitHub Actions workflow for GitHub Pages CI/CD
├── public/
│   └── assets/
│       ├── HRMS_Reference.png                 # UI layout reference asset
│       ├── TNU_GATE.png                       # Login hero campus gate photograph
│       ├── TNU_LOGO.png                       # Official TNU emblem (sidebar)
│       ├── TNU_LOGO_CROPPED.png               # Cropped university logo variant
│       └── tnu-logo-clean.png                 # Transparent university logo (login card)
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── AppraisalTimeline.tsx          # Multi-stage visual stepper (KRA, Group-D, ECM, Matrix)
│   │   │   ├── ApprovalHistory.tsx            # Timestamped workflow transition timeline
│   │   │   └── UpcomingDeadlinesWidget.tsx    # Active cycle deadlines & grace-period cards
│   │   ├── dashboard/
│   │   │   ├── AdminDashboard.tsx             # System Admin & CIO overview
│   │   │   ├── DeanDashboard.tsx              # School Dean scoped oversight dashboard
│   │   │   ├── ECMCommitteeDashboard.tsx      # Committee panel scoring dashboard
│   │   │   ├── ECMCoordinatorDashboard.tsx    # Secretariat scheduling & eligibility dashboard
│   │   │   ├── EmployeeDashboard.tsx          # Legacy employee wrapper
│   │   │   ├── FacultyDashboard.tsx           # Faculty 10-stage PBAS/ECM & KRA dashboard
│   │   │   ├── GeneralEmployeeDashboard.tsx   # General staff KRA & quarterly milestone view
│   │   │   ├── GroupDEmployeeDashboard.tsx    # Group-D staff read-only scorecard & grace tracker
│   │   │   ├── HODDashboard.tsx               # Department Head governance dashboard
│   │   │   ├── HRDashboard.tsx                # Central HR operations dashboard
│   │   │   ├── ManagementDashboard.tsx        # VC / Executive sign-off dashboard
│   │   │   ├── ReportingAuthorityDashboard.tsx# Direct-report manager review dashboard
│   │   │   └── VPAdminDashboard.tsx           # VP Administration Group-D endorsement view
│   │   ├── layout/
│   │   │   ├── Header.tsx                     # Fixed top bar: breadcrumbs, cycle selector, alerts, identity chip
│   │   │   └── Sidebar.tsx                    # Dark navy (#0b192c) persona-scoped navigation drawer
│   │   ├── modals/
│   │   │   └── LoginModal.tsx                 # Quick persona modal helper (gated by demo mode)
│   │   ├── routing/
│   │   │   └── ProtectedRoute.tsx             # Auth + role-route authorization guard
│   │   └── views/
│   │       ├── ApprovalsView.tsx              # Consolidated My Approvals & Exceptions Desk
│   │       ├── AuditLogsView.tsx              # Institutional audit trail & CSV export
│   │       ├── DashboardView.tsx              # Central persona & employeeType dashboard resolver
│   │       ├── EmployeesView.tsx              # Employee directory & unified performance history
│   │       ├── EvaluationMatrixView.tsx       # Executive matrix, batch sign-off, sanction letter & outbox
│   │       ├── FacultyECMView.tsx             # PBAS 8-section self-appraisal, verification, defense & scoring
│   │       ├── ForbiddenView.tsx              # 403 unauthorized route view
│   │       ├── GroupDView.tsx                 # 10-criteria monthly scoring, radial gauge & annual consolidation
│   │       ├── KRAView.tsx                    # KRA goal setting, 100% weightage check & Q1–Q4 reviews
│   │       ├── LoginView.tsx                  # Split-screen TNU institutional sign-in page
│   │       ├── NotFoundView.tsx               # 404 fallback route view
│   │       ├── NotificationsView.tsx          # Real-time notification feed & deep-link routing
│   │       ├── PbasReportView.tsx             # UGC PBAS 2018 Gazette Part A–E dossier & exports
│   │       ├── ReportsView.tsx                # Executive BI, NAAC Criterion 6.3, CAS roster & exports
│   │       ├── SettingsView.tsx               # Session telemetry, identity metadata & sign-out
│   │       └── Stage5GovernanceView.tsx       # Appeals Council, 90-day PIPs, 360° feedback & diagnostics
│   ├── config/
│   │   └── navigation.ts                      # Role-to-route navigation config & RBAC path checker
│   ├── context/
│   │   └── AuthContext.tsx                    # JWT session state, login/logout & role helpers
│   ├── services/
│   │   ├── api.ts                             # Axios instance + automatic standalone demo routing
│   │   ├── demoApiAdapter.ts                  # Stateful localStorage-backed API simulator for GitHub Pages
│   │   └── index.ts                           # 28 domain API service modules & upload validation
│   ├── utils/
│   │   └── fileValidation.ts                  # Client-side file extension/MIME/size guards
│   ├── App.tsx                                # HashRouter route table & AppLayout shell
│   ├── index.css                              # Tailwind CSS v4 entry & custom scrollbar utilities
│   └── main.tsx                               # React 19 DOM mount
├── .env.example                               # Frontend environment variable template
├── .gitignore                                 # Git exclusions (node_modules, dist, .env*, role_credentials.txt)
├── index.html                                 # Document root with SEO metadata & Google Fonts
├── package.json                               # Frontend scripts & dependencies
├── PRD.md                                     # Product Requirements Document
├── README.md                                  # Project overview, live URL & setup guide
├── STRUCTURE_AND_FEATURELIST.md               # This document
├── tsconfig.json                              # TypeScript compiler configuration
└── vite.config.ts                             # Vite build & GitHub Pages base configuration
```

---

## 2. Frontend Route Map

| Route Pattern | View Component | Access Scope |
|---|---|---|
| `/#/login` | `LoginView` | Public |
| `/#/dashboard` | `DashboardView` | All 11 Authenticated Roles |
| `/#/kras`, `/#/kras/:id`, `/#/kras/:id/quarterly/:quarter` | `KRAView` | `EMPLOYEE (GENERAL)`, `FACULTY`, `REPORTING_AUTHORITY`, `HOD`, `HR`, `ADMIN` |
| `/#/group-d`, `/#/group-d/:id` | `GroupDView` | `EMPLOYEE (GROUP_D)`, `REPORTING_AUTHORITY`, `HOD`, `VP_ADMIN`, `HR`, `MANAGEMENT`, `ADMIN` |
| `/#/faculty-ecm`, `/#/faculty-ecm/:id`, `/#/faculty-ecm/:id/:tab` | `FacultyECMView` | `FACULTY`, `HOD`, `DEAN`, `HR`, `ECM_COORDINATOR`, `ECM_COMMITTEE`, `ADMIN` |
| `/#/evaluation-matrix`, `/#/evaluation-matrix/:id` | `EvaluationMatrixView` | `DEAN`, `HR`, `ECM_COORDINATOR`, `MANAGEMENT`, `ADMIN` |
| `/#/pbas-report`, `/#/pbas-report/:ecmId` | `PbasReportView` | `FACULTY`, `HOD`, `DEAN`, `HR`, `ADMIN` |
| `/#/approvals` | `ApprovalsView` | All 11 Authenticated Roles (role-filtered queue) |
| `/#/employees` | `EmployeesView` | `REPORTING_AUTHORITY`, `HOD`, `DEAN`, `HR`, `VP_ADMIN`, `ECM_COORDINATOR`, `ADMIN` |
| `/#/reports` | `ReportsView` | `HOD`, `DEAN`, `HR`, `VP_ADMIN`, `MANAGEMENT`, `ADMIN` |
| `/#/governance` | `Stage5GovernanceView` | `FACULTY`, `MANAGEMENT`, `ADMIN` |
| `/#/audit-logs`, `/#/admin` | `AuditLogsView` | `HR`, `MANAGEMENT`, `ADMIN` |
| `/#/notifications` | `NotificationsView` | All 11 Authenticated Roles |
| `/#/settings` | `SettingsView` | All 11 Authenticated Roles |

---

## 3. Comprehensive Feature List

### A. Authentication, Security & Navigation
1. **Institutional Sign-In (`LoginView`)**: Split-screen TNU branding, Employee ID or Institutional Email login, show/hide password toggle, contextual error feedback.
2. **RBAC Route Protection (`ProtectedRoute` & `navigation.ts`)**: Dynamic sidebar filtering by `role` and `employeeType`, automatic 403 `ForbiddenView` on unauthorized route access.
3. **Authenticated Header Identity Chip (`Header`)**: Non-interactive identity badge preventing frontend role spoofing, active appraisal cycle selector, live notification badge, dynamic URL breadcrumbs.
4. **Standalone GitHub Pages Demo Engine (`demoApiAdapter.ts`)**: Full stateful simulation of all 15 TNU accounts and 28 API services persisted in `localStorage` when deployed statically.

### B. Persona Dashboards (11 Roles / 12 Specialized Views)
5. **General Employee Dashboard**: KRA weightage completion meter, Q1–Q4 lifecycle progress bar, action-required cards.
6. **Group-D Employee Dashboard**: Read-only monthly `/50` score card, performance grade badge, Day 7 / Day 10 grace window status, 4-stage approval progress.
7. **Faculty Dashboard**: 10-stage UGC PBAS/ECM visual pipeline, defense hearing summons card, KRA weightage summary.
8. **Supervisory & Leadership Dashboards**: Dedicated portals for `REPORTING_AUTHORITY`, `HOD`, `DEAN` (school-scoped), `VP_ADMIN`, `HR`, `ECM_COORDINATOR`, `ECM_COMMITTEE`, `MANAGEMENT`, and `ADMIN`.

### C. KRA / KPI & Quarterly Appraisal Module (`KRAView`)
9. **KRA Creation & 100% Weightage Enforcement**: Create/edit KRA goals (5%–30% bounds) with live 100% allocation validation.
10. **Multi-Tier KRA Approval & Unlock**: Submit to Reporting Authority, HR Statutory Verification, optional Dean endorsement, return-with-remarks, and mid-year unlock requests.
11. **Q1–Q4 Quarterly Reviews**: Dynamic quarter selector, self-rating & achievement entry, evidence document upload validation, manager evaluation & return workflow.

### D. Group-D Monthly & Annual Module (`GroupDView`)
12. **10-Criteria Evaluation Matrix (`/50`)**: Interactive 1–5 star/point scoring across Attendance, Equipment Maintenance, Speed, Safety, Teamwork, Energy Conservation, Inventory, Discipline, Emergency Readiness, and Cleanliness.
13. **Real-Time SVG Radial Gauge**: Live animated score ring and automated grade classification (`Grade Distinction`, `Grade A`, `Grade B`, `Grade C`).
14. **4-Stage Approval Chain & Annual Consolidation**: Supervisor → HOD → VP Admin → HR transitions, plus 12-month consolidation calculation and retention decision sign-off.

### E. Faculty PBAS & ECM Defense Module (`FacultyECMView` & `PbasReportView`)
15. **8-Category UGC PBAS Self-Appraisal**: Expandable accordion covering Teaching, Research, FDPs, Mentorship, Admin, Institutional, Professional Development, and Awards.
16. **Claim Verification & Defense Scheduling**: Assign verifiers, verify/flag evidence claims, schedule defense venue/date/panel, dispatch faculty summons.
17. **Committee 300-Point Scoring Workspace**: Rubric scoring across Teaching (100), Research (100), Student Development (50), and Institutional Contribution (50), plus consensus ratification.
18. **UGC PBAS 2018 Statutory Gazette Report**: Part A–E statutory dossier viewer with YoY historical trajectory, Print/PDF trigger, JSON export, and CSV export.

### F. Executive Matrix, Governance & Analytics
19. **Evaluation Matrix & Batch Sign-Off (`EvaluationMatrixView`)**: Single and batch increment authorization (`Merit +10%`, `Standard +8%`, `Special Research +5%`, `Hold`), Dean review & clarification loop, SHA-256 Sanction Letter modal, and Payroll Integration Outbox sync.
20. **Consolidated Approvals & Exceptions (`ApprovalsView`)**: Role-scoped pending approval inbox with deep links and Centralized Exception Desk.
21. **Institutional Reports & BI (`ReportsView`)**: Departmental benchmarks, UGC bell-curve rating normalization, NAAC Criterion 6.3.5 compliance metrics, CAS promotion eligibility roster, and CSV export.
22. **Stage 5 Governance (`Stage5GovernanceView`)**: Grievance Appeals filing/hearing/resolution, 90-day PIP lifecycle with check-ins, 360° feedback aggregation, and System Health & Backup snapshots.
23. **Employee Directory & Audit Trail (`EmployeesView`, `AuditLogsView`, `NotificationsView`)**: Searchable directory with multi-year performance history modal, filterable audit log table with CSV export, and deep-linked notification stream.
