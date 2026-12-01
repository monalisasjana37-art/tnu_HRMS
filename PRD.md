# Product Requirements Document (PRD)
## The Neotia University (TNU) — HRMS Module III: Performance Management Automation System (Frontend)

**Version:** 1.0.0  
**Product Owner:** The Neotia University (Academic & HR Governance Directorate)  
**Platform:** Web Single Page Application (React 19 + TypeScript + Vite)  
**Live Frontend:** [Open TNU HRMS Module III Portal](https://monalisasjana37-art.github.io/tnu_HRMS/)  

---

## 1. Executive Summary & Problem Statement

University performance management spans three distinct workforce cohorts—**Academic Faculty**, **General Administrative Staff**, and **Group-D Support Personnel**—each governed by different statutory timelines, evaluation rubrics, and multi-tier approval chains. Manual spreadsheets and disconnected email threads create:
- Missed monthly Group-D evaluation cutoffs (Day 7 due date / Day 10 grace period)
- Uncontrolled KRA weightage totals (not summing to 100%) and unverified quarterly progress
- Opaque UGC Performance-Based Appraisal System (PBAS 2018 Gazette) self-appraisals and Evaluation Committee Meeting (ECM) scoring
- Fragmented audit trails and manual payroll increment re-entry

**Objective:** Deliver a unified, role-secured, institutional web portal that automates end-to-end performance lifecycles across all 11 university roles while maintaining strict Role-Based Access Control (RBAC), visual lifecycle transparency, and audit-ready statutory reporting.

---

## 2. Target User Personas & Scope

| Persona Role | Scope | Core Responsibilities |
|---|---|---|
| **General Employee (`EMPLOYEE` / `GENERAL`)** | Self | Draft KRA goals (100% weightage), submit Q1–Q4 self-evaluations, track annual review |
| **Group-D Staff (`EMPLOYEE` / `GROUP_D`)** | Self | Read-only visibility into monthly /50 scores, performance grade, Day 7/10 cutoffs, annual retention |
| **Faculty (`FACULTY`)** | Self | Manage academic KRAs, submit 8-category UGC PBAS self-appraisal, upload evidence, view defense summons |
| **Reporting Authority (`REPORTING_AUTHORITY`)** | Direct Reports | Review/approve/return KRAs, evaluate quarterly reviews, initiate & score Group-D 10-criteria reviews |
| **Head of Department (`HOD`)** | Department | Endorse Group-D reviews, verify assigned PBAS claims & evidence, review department benchmarks |
| **School Dean (`DEAN`)** | Assigned School (`CSE`, `ECE`) | Academic oversight of school faculty ECMs, endorse evaluation matrices & clarifications |
| **ECM Coordinator (`ECM_COORDINATOR`)** | All Academic Schools | Initiate eligible faculty dockets, assign claim verifiers, schedule defense panels & summons |
| **ECM Committee (`ECM_COMMITTEE`)** | Assigned ECM Dockets | Conduct defense evaluation and submit independent 300-point rubric scores |
| **Central HR (`HR`)** | University-Wide | Verify KRA statutory weightage, finalize Group-D cycles, compile Evaluation Matrices, sync Payroll Outbox |
| **VP Administration (`VP_ADMIN`)** | University-Wide Operational | Approve Group-D monthly appraisals and annual retention recommendations |
| **Executive Management (`MANAGEMENT`)** | University-Wide | Authorize final merit/standard increment tiers (single & batch), issue sanction letters |
| **System Admin (`ADMIN`)** | Global System | Cycle governance, system diagnostics, cryptographic audit trail & backup verification |

---

## 3. Core Functional Requirements

### FR-1: Authentication & Zero-Privilege-Escalation Shell
- Institutional login via Employee ID or Email + Password (`LoginView`).
- Authenticated identity resolution via `/auth/me` binding `role` and `employeeType` (`FACULTY`, `GROUP_D`, `GENERAL`).
- No interactive frontend role-switcher dropdowns; sidebar navigation and routes are strictly filtered by `getNavItemsForUser(role, employeeType)` and `isPathAllowedForRole(...)`.

### FR-2: Persona-Specific Dashboards
- `DashboardView` resolves to 11 specialized dashboard experiences (including splitting `EMPLOYEE` into `GeneralEmployeeDashboard` and `GroupDEmployeeDashboard`).
- Displays real-time KPI cards, visual lifecycle progress bars, role-specific action prompts, and `UpcomingDeadlinesWidget`.

### FR-3: KRA / KPI Goal Setting & Quarterly Reviews (Q1–Q4)
- Create, edit, and submit Key Result Areas with individual bounds (5%–30%) and mandatory 100% total weightage validation.
- Multi-stage KRA approval workflow: `DRAFT` → `MANAGER_REVIEW` → `HR_VERIFICATION` → (`DEAN_REVIEW` if academic policy enabled) → `APPROVED` (locked).
- Mid-year unlock request flow and dynamic Q1–Q4 quarterly review submission, manager rating (1–5), and evidence attachment.

### FR-4: Group-D Monthly Staff Appraisal & Annual Consolidation
- 10-criteria operational evaluation scored 1–5 per criterion (total `/50`, percentage, automated grade band).
- Interactive SVG radial score gauge and 4-stage approval chain: `SUBMITTED` → `HOD_REVIEW` → `VP_APPROVAL` → `HR_VERIFICATION` → `COMPLETED`.
- Day 7 statutory due date and Day 8–10 grace window indicator, plus 12-month Annual Consolidation & Retention recommendation workflow.

### FR-5: Faculty UGC PBAS Self-Appraisal & ECM Defense Lifecycle
- 10-stage visual pipeline from `ELIGIBLE` through `SELF_APPRAISAL_SUBMITTED`, `VERIFIED`, `SCHEDULED`, `FACULTY_NOTIFIED`, `IN_PROGRESS`, `SCORE_SUBMITTED`, `HR_REVIEW`, `MATRIX_READY`, to `COMPLETED`.
- 8-category PBAS accordion form (Teaching, Research, FDPs, Mentorship, Admin, Institutional, Professional Development, Awards).
- Document verification assignment desk, defense scheduling & summons view, and 300-point Committee Scoring Workspace (Teaching `/100`, Research `/100`, Student Dev `/50`, Institutional `/50`).

### FR-6: Executive Evaluation Matrix, Sanction Letters & Payroll Outbox
- Consolidated score dossier with 3-year historical comparison and UGC Band classification (`Band A+` to `Band D`).
- Management single and batch increment authorization (`merit_10`, `standard_8`, `research_special`, `hold_review`), reversal/Dean clarification loop, digital Sanction Letter viewer, and Integration Outbox sync controls.

### FR-7: Consolidated Approvals, Exceptions & Statutory Reporting
- `ApprovalsView` with role-scoped Pending Approvals queue and Centralized Exception Desk (BG-20).
- `ReportsView` featuring Executive Overview, NAAC Criterion 6.3.5 adherence metrics, UGC CAS promotion eligibility roster, and CSV/JSON data export.
- `PbasReportView` generating UGC PBAS 2018 Gazette Part A–E dossiers with client-side Print/PDF, JSON, and CSV exports.

### FR-8: Stage 5 Governance & Auditability
- Statutory Grievance Council (`Appeals`), 90-day Performance Improvement Plans (`PIP`) with milestone check-ins, and 360° Multi-Stakeholder Feedback (Student/Peer/HoD).
- `AuditLogsView` with module filtering, search, CSV export, and SHA-256 ledger integrity verification.

---

## 4. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Responsive UX** | Desktop-first institutional layout with collapsible mobile sidebar drawer (`lg:pl-64`), zero nested vertical scrollbars |
| **Static Hosting Resilience** | `HashRouter` routing, relative `BASE_URL` asset resolution, and automatic Standalone Demo API Adapter fallback on GitHub Pages |
| **Security Hygiene** | Route guards (`ProtectedRoute`), persona route enforcement (`ForbiddenView`), client-side file type/size validation (`validateUploadFile`, max 10 MB, executables blocked) |
| **Performance** | Production Vite bundle with tree-shaken Tailwind CSS v4 and lazy/fast route transitions |

---

## 5. Success Metrics
- **100% Role Coverage:** All 11 institutional roles (and 15 seeded accounts) authenticate and render scoped dashboards/navigation without runtime errors.
- **Zero Dead Screens on GitHub Pages:** Every navigation link, workflow transition, and report export functions cleanly in standalone mode.
- **Audit Traceability:** Every state transition appends workflow history and timestamped audit metadata.
