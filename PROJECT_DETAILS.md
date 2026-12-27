# AcademiaX — Project Details & Architecture Reference

**Last Updated:** 2026-12-27

---

## 1. Overview

- **Project Name:** AcademiaX (`academia-x`)
- **Summary:** A full-stack college management and AI-assisted learning web application for Indian engineering institutions, combining institutional administration (attendance, fees, exams, placements, OBE attainment, campus services) with syllabus-grounded study tools.
- **Problem It Solves:** Consolidates disconnected academic workflows—AICTE statutory attendance tracking, continuous internal evaluation (CIE), dynamic student fee ledgers, faculty test grading, student study notes/doubt resolution, accreditation attainment calculations, and campus administration—into one unified role-based platform.
- **Target Users & Roles:**
  - **Students (`STUDENT`):** Track attendance/exams/fees, take timed/subjective tests, generate unit study notes & daily quizzes, ask syllabus-bounded doubts, audit resumes, apply for placements and relief vouchers.
  - **Faculty (`FACULTY`):** Mark/edit lecture attendance batches, create MCQ & written tests with AI grading, generate/publish unit study notes and Bloom matrices, answer doubts, manage question banks and OBE attainment.
  - **Heads of Department (`HOD`):** Inspect department risk radar, cohort analytics, test/notes readership, student interventions, and manage faculty/staff sub-permissions.
  - **Administrators (`ADMINISTRATOR`):** Full institutional control across user rosters, CSV bulk imports, dynamic policies, admissions, finance/ERP exports, timetable, certificate vault, exam custody quorum, and broadcasts.
  - **Specialist Staff (`STAFF` / delegated Faculty):** Scoped access to dedicated desks (Placements/TPO, Finance/Fees, Hostel & Mess, Admissions, Certificates) controlled via per-user permission flags.

---

## 2. Deployment & Live Links

| Component | Hosting Platform | Live URL | Branch / Auto-Deploy | Keep-Alive / Uptime & Runtime Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend (SPA)** | Cloudflare Pages | `https://academia-x.pages.dev` | `main` (`Mantra-Bareda/Academia-X`, Auto-Deploy Enabled) | Always-on Cloudflare edge CDN (no sleep/cold spin-down); built via `npm run build:client` (`dist/`) with `public/_redirects` (`/* /index.html 200`) and `VITE_API_URL`. |
| **Backend API** | Cloudflare Workers | `https://academia-x-api.academiax.workers.dev` | Deployed from `main` via `wrangler.toml` (`server/worker.ts`) | Serverless edge Worker + Durable Object (`AcademiaXRuntime`) with no idle sleep penalty; runs Express routes via Node stream bridge (`dispatchToExpress`). |
| **Database** | Cloudflare Durable Objects SQLite | Bound internally (`ACADEMIA_DB_DO`) | Managed with `academia-x-api` Worker (`v1` SQLite migration) | Persistent transactional storage (`ctx.storage.sql`) via `server/db/workerSqliteAdapter.ts`; local Node mode uses `better-sqlite3` (WAL mode) at `./data/academia_x.db`. |
| **Authentication** | Self-hosted (`academia-x-api`) | Served at `/api/auth/*` | Deployed with backend | Stateless HS256 JWT (`jsonwebtoken`, 7-day expiry) + `bcryptjs` password hashes stored in `users`; always available with the backend Worker. |
| **File / Asset Storage** | Node local FS (`./uploads`) / SQLite text | Served from Worker/Node | N/A | Node runtime serves static `./uploads`; Cloudflare Worker mode uses zero-`fs` pure-JS PDF generation (`workerPdfkitShim.ts`) and SQLite persistence. |

> **Repository Visibility:** Public (`Mantra-Bareda/Academia-X`). All sensitive keys live exclusively in local `.env` (gitignored) and encrypted Cloudflare Worker secrets.

---

## 3. Key Features (Verified from Codebase)

### Implemented & Working Features

- **Public Product Landing Page (`/`):** Interactive role-preview workspace switcher (`STUDENT`, `FACULTY`, `HOD`, `ADMIN`) and live AICTE 75% attendance calculator, transitioning cleanly to `/login` when unauthenticated.
- **Role-Based Dashboards & Granular Delegation:** Distinct portals in `Sidebar` and `MainDashboard` for `STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`, and `STAFF`, plus per-account permission flags (`CAN_MANAGE_PLACEMENTS`, `CAN_MANAGE_FEES`, `CAN_MANAGE_HOSTEL_MESS`, `CAN_MANAGE_ADMISSIONS`, `CAN_MANAGE_CERTIFICATES`).
- **Batch Attendance Register & AICTE Condonation Telemetry:** Faculty mark or update lecture attendance per session (`/api/faculty/attendance/batch`); students track real-time statutory 75% compliance, safe-to-miss counts, exemption requests, and closed-loop AI Recovery Study Packs.
- **MCQ & Written Test Engine with Subject-Aware AI Evaluation (`/api/tests`):** Faculty author timed MCQ and subjective tests with model answers; MCQs auto-grade on submission while written answers are scored by `AIEngine` against model answers (enforcing spelling/grammar in language courses and logic/concepts in STEM courses).
- **AI Study Hub (`/api/study`):**
  - *Student Notes:* One-time AI unit note generation per unit (`unit_study_notes`), editable by the student without regenerating.
  - *Faculty Notes:* Up to 3 AI generations/unit/day with `DRAFT` and `PUBLISHED` toggle (only the latest published note per unit is visible to students).
  - *Daily Practice Quizzes:* 10 hard MCQs per unit/day (`student_practice_quizzes`) saved with full post-submission explanations.
  - *Syllabus-Bounded Doubts & KaTeX Math:* 3 doubts/minute sliding-window rate limit plus KaTeX/Markdown rendering (`MarkdownMathRenderer`) across notes, doubts, and tests.
- **Multi-Provider AI Engine (`server/services/aiEngine.ts`):** Uses `OPENAI_API_KEY` and `GROQ_API` fallback with dynamic `/models` discovery (5-minute cache) and automatic cross-model/provider retry on `429` or provider errors.
- **Bloom's Taxonomy Matrix & Rubric Evaluator:** Faculty generate 50-mark CO-mapped question papers (`/api/faculty/bloom-matrix/generate`) and grade assignment submissions on a split rubric view.
- **Doubt Triage & Verification Pipeline (`/api/doubts`):** Doubt submission, AI triage drafting, escalation, and faculty FAQ publishing.
- **Dynamic Fee Ledger, Scholarships & ERP Export (`/api/finance`, `/api/students/fees`):** Computes course tuition, lab fees, and conditional hostel/mess or transport charges based on student allocations, handles installment payments, fee waivers, PDF receipts, and Tally/SAP accounting exports.
- **Training & Placement Cell + Daily Resume Audit (`/api/placement`):** Drive publishing with CGPA/backlog eligibility checks, application status tracking, alumni mentorship bookings, and a once-per-day design + technical content AI resume audit.
- **Outcome-Based Education (OBE) & Degree Pathway (`/api/obe`, `/api/pathway`):** Course Outcome (CO) to Program Outcome (PO) matrix mapping, assessment sub-marks capture, attainment computation, prerequisite graphs, and Academic Bank of Credits (ABC) ledger verification.
- **Shamir-Style `(3, 5)` Quorum Exam Paper Vault (`/api/exam-crypto`):** Sealed question paper generation requiring 3-of-5 designated custodian authorizations before secure rendering, with download audit logs.
- **Retention Sentinel & Faculty Workload Ledger (`/api/sentinel`, `/api/workload`):** Cohort event ingestion, automated at-risk student scoring, intervention logging, faculty teaching workload balancing, and PBAS dossier milestones.
- **Emergency Student Relief & Digital Voucher Wallet (`/api/welfare`):** Alumni-funded micro-aid pools, fast-track micro-grant approvals, and closed-loop QR voucher verification/redemption (`campus_vouchers`).
- **Campus Living, Admissions, Timetable & Certificate Vault:** Endpoints for hostel/mess rebates, library borrow/renew, transport passes, admissions leads/seat matrix/KYC/enrollment, weekly room/slot swaps, and verifiable certificate requests/PDF generation.
- **Institutional Administration:** User CRUD, CSV bulk account provisioning, curriculum/unit editor, global policy editor, and campus notification broadcasts.

### Planned / Simulated / Optional Integration Notes

- **Password Reset OTP (`src/pages/auth/ForgotPassword.tsx`):** The UI currently simulates the 6-digit OTP verification flow client-side; no backend email/SMTP password-reset endpoint is wired yet.
- **Optional External Adapters (`STRIPE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `DATABASE_URL`):** Declared in `server/config.ts` and `.env.example`. Broadcast notifications invoke the Telegram Bot API if `TELEGRAM_BOT_TOKEN` is set (and otherwise store in-app notifications); fee payments and admissions fees update SQLite records directly without Stripe Checkout webhooks; `DATABASE_URL` specifies the SQLite path in Node mode while production runs on Cloudflare Durable Objects SQLite.
- **Cloudflare R2 Object Storage (Roadmap):** Binary file uploads in `/uploads` currently run on Node's local disk; Worker deployments operate read-only without an attached R2 bucket yet.

---

## 4. How It Works (Architecture & Flow)

1. **Client Entry & Routing:** The browser loads the React SPA (`src/main.tsx` -> `src/App.tsx`). `installApiFetchInterceptor()` rewrites relative `/api/*` and `/uploads/*` fetches to `VITE_API_URL` (or `http://localhost:3000` during local `vite` dev on port `5173`).
2. **Authentication:** Unauthenticated users land on `/` (`LandingPage`) and navigate to `/login` (`Login`) or `/activate` (`ActivateAccount`). Submitting credentials calls `POST /api/auth/login`, returning a signed HS256 JWT stored in browser state/storage and sent via `Authorization: Bearer <token>`.
3. **Worker / Node Request Dispatch:**
   - **Locally (Node.js):** `server/index.ts` boots Express directly on `PORT` (`3000`), runs `initAllTables()` against `better-sqlite3`, serves `/api/*`, and serves static `dist/`.
   - **Production (Cloudflare Workers):** `server/worker.ts` forwards incoming HTTP requests to a singleton Durable Object (`AcademiaXRuntime`), injects Worker secrets into config, initializes/seeds the Durable Object SQLite database (`ctx.storage.sql`) on first request, and executes the unmodified Express app via `dispatchToExpress` (`PassThrough` request/response stream bridge).
4. **Domain Processing & External Calls:** Express route handlers validate inputs (`zod`), verify JWT & RBAC roles/permissions (`middleware/auth.ts`), query/mutate SQLite tables synchronously, and call external LLM APIs (`AIEngine`: OpenAI -> Groq fallback) or Telegram (`fetch`) asynchronously when triggered.
5. **PDF & Math Rendering:** Server PDF routes generate downloadable PDFs using `pdfkit` in Node or the pure-JS zero-`fs` `WorkerPDFDocument` shim on Cloudflare Workers; the client renders rich AI responses using `MarkdownMathRenderer` (`katex`).

```text
+-------------------------------------------------------------------------+
|                        Browser (React 18 + Vite SPA)                    |
|   Landing / Auth (/login, /activate) -> Role Dashboards (AppShell)      |
|   src/config/api.ts: rewrites /api/* -> VITE_API_URL                    |
+------------------------------------+------------------------------------+
                                     | HTTPS (CORS: *, Authorization: Bearer JWT)
                                     v
+-------------------------------------------------------------------------+
|              Cloudflare Worker -> Durable Object (AcademiaXRuntime)     |
|   server/worker.ts: syncWorkerSecrets(env) + dispatchToExpress()        |
+------------------------------------+------------------------------------+
                                     | Express 4 Router (19 modular route groups)
          +--------------------------+--------------------------+
          |                          |                          |
          v                          v                          v
+--------------------+    +--------------------+    +--------------------+
| SQLite Database    |    | AIEngine           |    | Optional Webhooks  |
| DO ctx.storage.sql |    | 1. OpenAI (/v1)    |    | Telegram Bot API   |
| (46+ tables, 3NF)  |    | 2. Groq fallback   |    | (/bot.../sendMsg)  |
+--------------------+    +--------------------+    +--------------------+
```

---

## 5. Tech Stack

| Category | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, KaTeX (`katex`), HTML5 History API routing |
| **Styling & UI** | Tailwind CSS 3, PostCSS, Autoprefixer, `lucide-react`, `clsx`, `tailwind-merge`, custom CSS theme variables (`light` / `dark`) |
| **Backend** | Node.js, Express 4, TypeScript (`tsx` / `tsc`), `zod`, `pdfkit`, `qrcode`, `dotenv`, `cors` |
| **Database & Storage** | SQLite (`better-sqlite3` WAL mode locally; Cloudflare Durable Objects `ctx.storage.sql` via `workerSqliteAdapter.ts` in production) |
| **Authentication** | `jsonwebtoken` (HS256, 7-day expiry), `bcryptjs`, sliding-window login attempt lockouts |
| **AI & External APIs** | OpenAI-compatible REST API (`OPENAI_API_KEY`), Groq REST API (`GROQ_API`) with dynamic `/models` discovery, Telegram Bot API (`TELEGRAM_BOT_TOKEN`) |
| **Deployment & Tooling** | Wrangler 4 (`wrangler.toml`, `nodejs_compat`), Cloudflare Workers & Durable Objects, Cloudflare Pages (`public/_redirects`), Playwright (`playwright`), `concurrently` |

---

## 6. Project Structure

```text
Academia-X/
├── AGENTS.md                        # Repository rules & mandatory doc-sync policy
├── PROJECT_DETAILS.md               # Authoritative architecture, API, deployment & env docs
├── README.md                        # Quick-start project summary and local run guide
├── package.json                     # Monorepo scripts (client, server, build, test) & deps
├── wrangler.toml                    # Cloudflare Worker config, DO binding, module aliases
├── vite.config.ts                   # Vite build & /api local proxy configuration
├── tsconfig.json / tsconfig.server.json # Client & server TypeScript compiler configs
├── public/
│   └── _redirects                   # Cloudflare Pages SPA rewrite rule (/* /index.html 200)
├── src/
│   ├── App.tsx                      # Public/auth routing & role-based workspace dispatcher
│   ├── main.tsx                     # React entry point installing API fetch interceptor
│   ├── config/api.ts                # VITE_API_URL resolver & /api fetch interceptor
│   ├── context/                     # AuthContext, ThemeContext, ToastContext
│   ├── components/                  # Role UI panels (admin, ai, common, doubt, faculty, hod, layout, student, telemetry)
│   ├── pages/                       # Route views (public, auth, student, faculty, hod, admin, shared)
│   ├── services/                    # Frontend API client modules
│   ├── types/                       # Shared TypeScript interfaces (UserRole, modules)
│   └── utils/downloadHelper.ts      # Authenticated PDF/CSV download helper
├── server/
│   ├── index.ts                     # Express app setup, CORS, static serving, 19 route mounts
│   ├── worker.ts                    # Cloudflare Worker entrypoint & AcademiaXRuntime Durable Object
│   ├── config.ts                    # Typed environment variable loader
│   ├── cloudflare.d.ts              # Ambient declarations for cloudflare:workers & DO types
│   ├── db/
│   │   ├── schema.sql / schemaSql.ts # Normalized SQLite schema & Worker-safe SQL string
│   │   ├── connection.ts            # Dual-runtime SQLite selector (better-sqlite3 vs DO adapter)
│   │   ├── seed.ts / workerSeed.ts  # Idempotent demo institution seeding for Node & Worker
│   │   ├── workerSqliteAdapter.ts   # Synchronous better-sqlite3 shim backed by DO ctx.storage.sql
│   │   ├── workerIconvShim.ts       # Minimal iconv-lite shim for express/body-parser bundling
│   │   └── workerPdfkitShim.ts      # Pure-JS zero-fs PDF generator shim for Worker runtime
│   ├── middleware/                  # auth.ts (JWT, RBAC, lockouts), validation.ts, errorHandler.ts
│   ├── routes/                      # 19 domain Express routers (auth, student, faculty, hod, admin, studyHub, testManagement, placement, finance, etc.)
│   ├── services/                    # aiEngine.ts (OpenAI/Groq fallback), pdfService.ts, telemetryService.ts
│   └── test/                        # Integration & simulation test runners
└── scripts/                         # Verification & E2E Playwright scripts
```

---

## 7. Authentication & Roles

### Detected Auth Mechanisms
- **Email / Enrollment ID + Password (`POST /api/auth/login`):** Validates credentials via `zod`, enforces a 5-failed-attempt 15-minute lockout per `loginId`, verifies `bcryptjs` password hashes against `users.password_hash`, and returns a 7-day JWT + role redirect path.
- **First-Time Account Activation (`POST /api/auth/activate`):** Allows provisioned inactive/pending accounts to set a password (`>= 6` chars) using their Enrollment ID and activation code (`is_active = 1`).
- **Session Inspection (`GET /api/auth/me`):** Verifies the `Authorization: Bearer` JWT (or `?token=` query parameter for PDF downloads) via `authenticateJwt`.
- **Demo Role Switch (`POST /api/auth/demo-switch`):** Issues a JWT for the first active account matching a requested role for interactive evaluation flows.
- **Self-Registration:** **Disabled** (`ALLOW_SELF_REGISTRATION = NO`). New accounts are provisioned only by Administrators (single creation, CSV bulk import, or Admissions enrollment conversion), so no public sign-up button is exposed on `/` or `/login`.
- **OAuth / External Auth:** None implemented (no Google OAuth or Firebase Auth).

### Role-Based Access Rules
- `STUDENT`: Accesses student portal endpoints (`/api/students/*`, `/api/study/*` note generation once/unit, 10-question daily practice quizzes, 3/min doubt tutor, resume audit 1/day, test attempts, fees, welfare, placements).
- `FACULTY`: Accesses teaching endpoints (`/api/faculty/*`, `/api/tests/*`, `/api/study/*` faculty draft/publish notes up to 3/day/unit & readership analytics, `/api/doubts/*`, `/api/obe/*`, `/api/exam-crypto/*`). Also inherits any delegated `STAFF` module UI when assigned in `permissions_json`.
- `HOD`: Accesses department intelligence (`/api/hod/*`), student risk radar, interventions, faculty account management within department boundaries, test/notes readership analytics, and cross-departmental operational consoles.
- `ADMINISTRATOR`: Full institutional access across `/api/admin/*`, finance/ERP, admissions, timetable overrides, policy updates, exam vault custody, user management, CSV import, and campus broadcasts.
- `STAFF`: Dedicated operational desk driven dynamically by `user.permissions` (`CAN_MANAGE_PLACEMENTS`, `CAN_MANAGE_FEES`, `CAN_MANAGE_HOSTEL_MESS`, `CAN_MANAGE_ADMISSIONS`, `CAN_MANAGE_CERTIFICATES`).

---

## 8. Environment Variables & Secrets Required

*(Names only — never commit actual values.)*

| Variable Name | Component | Purpose |
| :--- | :--- | :--- |
| `PORT` | Local Node Backend | HTTP port Express listens on locally (defaults to `3000`). |
| `JWT_SECRET` | Local Node & Cloudflare Worker | Secret signing key for HS256 JWT authentication tokens (uses dev fallback locally if unset; configure strong 32+ char secret in production). |
| `OPENAI_API_KEY` | Local Node & Cloudflare Worker | Primary LLM API key used by `AIEngine` for grading, study notes, quizzes, doubts, and resume audits. |
| `OPENAI_BASE_URL` | Local Node & Cloudflare Worker | Base URL for primary OpenAI-compatible API endpoint (defaults to `https://api.openai.com/v1`). |
| `GROQ_API` *(or `GROQ_API_KEY`)* | Local Node & Cloudflare Worker | Fallback LLM API key used automatically if OpenAI is unset, rate-limited, or errors. |
| `GROQ_BASE_URL` | Local Node & Cloudflare Worker | Base URL for Groq OpenAI-compatible API (defaults to `https://api.groq.com/openai/v1`). |
| `TELEGRAM_BOT_TOKEN` | Local Node & Cloudflare Worker | Optional Telegram Bot token used by `/api/admin/notifications/broadcast` to dispatch institutional alerts. |
| `STRIPE_SECRET_KEY` | Local Node & Cloudflare Worker | Optional payment integration key read into `server/config.ts` (reserved for external Stripe webhooks). |
| `DATABASE_URL` | Local Node Backend | Local SQLite file URI (defaults to `sqlite:./data/academia_x.db`; Cloudflare Worker uses Durable Object `ACADEMIA_DB_DO` instead). |
| `VITE_API_URL` | Cloudflare Pages Frontend *(build-time)* | Public HTTPS origin of the deployed Cloudflare Worker (`https://academia-x-api.academiax.workers.dev`) injected into the Vite bundle so `/api/*` requests target the Worker instead of localhost. |

---

## 9. Local Setup & Run Commands

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and populate your local keys:
```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

### 3. Initialize & Seed Database
```bash
npm run db:seed
npm run db:verify
```

### 4. Development & Production Commands
```bash
# Development mode (Concurrent Express watch server on :3000 + Vite HMR client on :5173)
npm run dev

# Full production build (Vite client bundle -> dist/ + TypeScript server compile -> dist-server/)
npm run build

# Start unified production server (serves API + built frontend at http://localhost:3000)
npm start

# Run automated test suites
npm test
npm run test:db
npm run test:api

# Deploy backend Worker to Cloudflare (requires wrangler auth & secrets)
npx wrangler deploy
```

---

## 10. Changelog / Last Updated

| Date | Change Summary | Files Touched |
| :--- | :--- | :--- |
| **2026-12-27** | Refined `PROJECT_DETAILS.md` Section 2/3 uptime and planned-items notes and synced `README.md` with live Cloudflare Pages and Worker links. | `PROJECT_DETAILS.md`, `README.md` |
| **2026-12-26** | Connected GitHub monorepo to Cloudflare Pages (`https://academia-x.pages.dev`) with `VITE_API_URL=https://academia-x-api.academiax.workers.dev` and `main` auto-deploy enabled; updated live deployment table. | `PROJECT_DETAILS.md` |
| **2026-12-26** | Added `GET /` root status endpoint on Worker (`200 OK` JSON instead of 404), switched Cloudflare `workers.dev` subdomain to `academiax.workers.dev` (`https://academia-x-api.academiax.workers.dev`), and synced `PROJECT_DETAILS.md`. | `server/index.ts`, `PROJECT_DETAILS.md` |
| **2026-12-26** | Created authoritative `PROJECT_DETAILS.md` and `AGENTS.md` with permanent documentation maintenance rules synced to the live codebase and Cloudflare Worker architecture. | `PROJECT_DETAILS.md`, `AGENTS.md` |
| **2026-12-26** | Completed Cloudflare Worker Durable Object Express bridge (`dispatchToExpress`), Worker `iconv-lite`/`pdfkit` shims, DO seeding (`workerSeed.ts`), CORS updates, and live Worker deployment (`academia-x-api`). | `server/worker.ts`, `server/db/workerIconvShim.ts`, `server/db/workerPdfkitShim.ts`, `server/db/workerSeed.ts`, `server/db/connection.ts`, `server/index.ts`, `server/routes/obe.routes.ts`, `server/routes/examCrypto.routes.ts`, `wrangler.toml` |
| **2026-12-26** | Added Cloudflare Durable Objects SQLite adapter (`workerSqliteAdapter.ts`), frontend `VITE_API_URL` fetch interceptor (`src/config/api.ts`), and Cloudflare Pages SPA `_redirects`. | `src/config/api.ts`, `src/main.tsx`, `src/utils/downloadHelper.ts`, `public/_redirects`, `server/db/workerSqliteAdapter.ts`, `server/db/schemaSql.ts`, `server/cloudflare.d.ts`, `wrangler.toml` |
| **2026-12-26** | Removed embedded demo credentials from `Login.tsx` into gitignored `LOGIN_DETAILS.txt`. | `src/pages/auth/Login.tsx`, `.gitignore` |
| **2026-12-26** | Added public landing page at `/` with interactive role telemetry preview and Login-only auth routing. | `src/pages/public/LandingPage.tsx`, `src/App.tsx` |
| **2026-12-25** | Initial repository commit: full AcademiaX ERP & AI Learning Platform codebase. | `src/*`, `server/*`, `package.json`, `README.md` |
