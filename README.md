# The Neotia University (TNU) — HRMS Module III Frontend
### Performance Management Automation System (SPA)

[![Deploy to GitHub Pages](https://github.com/monalisasjana37-art/tnu_HRMS/actions/workflows/deploy.yml/badge.svg)](https://github.com/monalisasjana37-art/tnu_HRMS/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live%20HRMS%20Frontend-GitHub%20Pages-1d4ed8?style=flat-square)](https://monalisasjana37-art.github.io/tnu_HRMS/)

> **[Launch Live TNU HRMS Frontend Portal →](https://monalisasjana37-art.github.io/tnu_HRMS/)**

The **TNU HRMS Module III Frontend** is an enterprise React 19 + TypeScript + Tailwind CSS v4 Single Page Application built for **The Neotia University (TNU)**. It provides persona-scoped dashboards and end-to-end digital workflows for Faculty UGC PBAS / Evaluation Committee Meetings (ECM), KRA/KPI Goal Setting & Quarterly Reviews (Q1–Q4), Group-D Monthly Appraisals, Executive Evaluation Matrices, and Stage 5 Governance (Appeals, PIPs, 360° Feedback).

---

## Live Deployment (GitHub Pages)

- **Live Frontend URL:** [https://monalisasjana37-art.github.io/tnu_HRMS/](https://monalisasjana37-art.github.io/tnu_HRMS/)
- **Hosting Mode:** Configured with a **Standalone Client-Side Demo API Adapter** (`src/services/demoApiAdapter.ts`) backed by `localStorage` so all 11 institutional roles, workflows, analytics, and report exports run interactively on static hosting without a live backend server.
- **External Backend Support:** Set `VITE_API_BASE_URL` and `VITE_STANDALONE_DEMO=false` in `.env` to connect directly to a live Express.js / PostgreSQL backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19, TypeScript 5.8 |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`), Inter & Material Symbols Outlined |
| **Routing** | React Router v7 (`HashRouter` for zero-404 static hosting) |
| **HTTP & Adapter** | Axios 1.x + Standalone Client-Side Demo Adapter |
| **Motion & Icons** | `motion`, `lucide-react` |
| **CI/CD** | GitHub Actions (`actions/deploy-pages@v4`) |

---

## Institutional Personas Supported (11 Roles)

1. **`ADMIN`** — System Administration, cycle oversight, diagnostics & backup snapshots
2. **`MANAGEMENT`** — Vice Chancellor / Governing Board final sign-off & increment authorization
3. **`DEAN`** — School-scoped (`CSE`, `ECE`) academic oversight & matrix endorsement
4. **`VP_ADMIN`** — Group-D monthly approval & annual retention recommendation
5. **`HR`** — Statutory KRA verification, Group-D finalization, matrix compilation, outbox sync
6. **`HOD`** — Departmental KRA/Group-D review & PBAS evidence verification
7. **`REPORTING_AUTHORITY`** — Direct-report KRA approval, quarterly evaluation, Group-D scoring
8. **`ECM_COORDINATOR`** — Faculty ECM docket initiation, verifier assignment, defense scheduling
9. **`ECM_COMMITTEE`** — 300-point rubric scoring across 4 UGC categories
10. **`FACULTY`** — KRA/KPI lifecycle, 8-category UGC PBAS self-appraisal, statutory reports
11. **`EMPLOYEE`** — Dual-mode portal resolving automatically to **General Staff** (`GENERAL`) or **Support Staff** (`GROUP_D`)

> **Credentials Note:** Role login usernames (Employee IDs / Institutional Emails) and passwords are stored locally outside the repository in `role_credentials.txt` inside your local HRMS folder.

---

## Local Development & Build

### Prerequisites
- Node.js `v20+` or `v22+`
- npm `v10+`

### Installation & Commands

```bash
# Install dependencies
npm install

# Start Vite development server (http://localhost:5173)
npm run dev

# Run TypeScript type check
npm run lint

# Build production static bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## Environment Variables

Copy `.env.example` to `.env` if customizing behavior:

```env
VITE_API_BASE_URL=/api
VITE_STANDALONE_DEMO=true
VITE_BASE_PATH=./
```

---

## Documentation Index

- [PRD.md](./PRD.md) — Product Requirements Document (problem statement, personas, functional & non-functional requirements, workflows, and success metrics)
- [STRUCTURE_AND_FEATURELIST.md](./STRUCTURE_AND_FEATURELIST.md) — Complete repository directory structure, route map, and granular feature inventory
