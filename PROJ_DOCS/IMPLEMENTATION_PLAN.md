# Implementation Plan: AcademiaX AI

---

## Phase 1: Project Scaffolding, `.env` Templates & SQLite Schema + Indian Engineering Seed Data

### Steps
1. Initialize full-stack TypeScript project (`package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`) with `src/` (React 18 + Vite + Lucide) and `server/` (Node.js + Express + `better-sqlite3` + `zod` + `bcryptjs` + `jsonwebtoken`).
2. Scaffold blank `.env` and `.env.example` (`PORT=3000`, `JWT_SECRET=`, `GEMINI_API_KEY=`, `OPENAI_API_KEY=`, `TELEGRAM_BOT_TOKEN=`, `STRIPE_SECRET_KEY=`, `DATABASE_URL=sqlite:./data/academia_x.db`) and add `.env` and `data/*.db*` to `.gitignore`.
3. Define all domain interfaces in `src/types/index.ts` matching `TRD.md` (`User`, `Course`, `SubjectAttendanceSummary`, `CIEMarksRecord`, `RecoveryStudyPack`, `StudyMaterial`, `DoubtItem`, `AssignmentSubmission`, `QuestionPaperOutput`, `StudentRiskProfile`, `FeeTransaction`).
4. Implement `server/db/connection.ts`, `server/db/schema.sql` (all 15 tables + indexes with WAL mode), and `server/db/seed.ts` populating realistic Indian B.Tech CSE/AI seed data (Student `25ENG3CAI1025`, Faculty `FAC-CSE-042`, HOD, Admin, 5 courses, <75% attendance shortage case, CIE marks, doubts, submissions, and `₹` fee records).

### Verification
- [x] Root `npm run build` compiles frontend and backend with exit code 0
- [x] Automated DB verification script boots SQLite, runs migrations + seed, and queries all 4 seeded user roles cleanly

---

## Phase 2: RBAC Authentication, Student Portal APIs & Closed-Loop Recovery Engine

### Steps
1. Implement `server/middleware/auth.ts` (JWT verification + role guards for `STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`), `validation.ts` (Zod), and `errorHandler.ts`.
2. Implement `/api/auth` routes (`POST /login`, `POST /activate`, `GET /me`) supporting login via Email or Enrollment ID.
3. Implement `/api/students` routes (`GET /overview`, `GET /attendance` with AICTE 75% / 65% condonation math and classes-needed simulator, `GET /results`, `GET /fees` with `₹` breakdown & receipt data).
4. Implement `server/services/telemetryService.ts` and `GET /api/students/recovery-pack/:courseId` + `POST /api/students/recovery-pack/generate` to synthesize targeted Recovery Study Packs whenever attendance `<75%` or CIE `<25/50`.

### Verification
- [x] Automated API tests verify `AUTH-01` to `AUTH-03` (login redirect payload, 403 role guard, 401 invalid password) and `STU-01` to `STU-04` (75.0% boundary, Recovery Pack generation, `₹` fees) with exit code 0

---

## Phase 3: Faculty, Smart Doubt Pipeline, HOD Risk Radar & Admin APIs

### Steps
1. Implement `/api/faculty` routes (`GET /courses`, `GET /roster/:courseId`, `POST /attendance/batch` with duplicate-date `409` protection, `POST /cie/batch`, `POST /resources/upload` with `isApprovedForAI` indexing flag).
2. Implement `/api/doubts` lifecycle routes (`GET /`, `POST /submit` -> `AI_DRAFTED`, `POST /:id/escalate` -> `ESCALATED`, `POST /:id/verify` -> `VERIFIED_PUBLISHED` with Class FAQ promotion).
3. Implement `/api/hod` intelligence routes (`GET /overview`, `GET /risk-radar` computing composite risk score & 14-day attendance velocity, `POST /interventions/log`, `GET /cohort-comparison`).
4. Implement `/api/admin` routes (`GET /users`, `POST /users`, `PATCH /users/:id`, `POST /users/csv-import`, `GET /policies`, `PUT /policies`, `POST /notifications/broadcast` with Telegram/in-app dispatch).

### Verification
- [x] Automated API tests verify `FAC-01`, `FAC-02`, `DOUBT-01` to `DOUBT-03`, `HOD-01`, `HOD-02`, and `ADM-01` to `ADM-03` with exit code 0

---

## Phase 4: Dual-Mode AI Service & Faculty AI Workbenches (Rubric Evaluator + Bloom's Matrix)

### Steps
1. Implement `server/services/aiEngine.ts` and `server/services/mockAIGenerator.ts`: automatically use live Gemini/OpenAI structured JSON APIs when `GEMINI_API_KEY` or `OPENAI_API_KEY` is set in `.env`, and fall back seamlessly to deterministic curriculum-grounded generators when keys are blank (`AI-NET-01`).
2. Implement `/api/ai` student & general routes (`POST /tutor/chat` with **Source Provenance Pills** citing `is_approved_for_ai` materials, `POST /notes/generate`, `POST /questions/generate`).
3. Implement `/api/faculty/ai` workbench routes:
   - `POST /bloom-matrix/generate` validating exact total mark balance across Unit × Bloom's Level (L1–L6) and returning synced Question Paper, Marking Scheme, and Model Answer tabs.
   - `GET /evaluator/submissions/:assignmentId` and `POST /evaluator/grade` persisting faculty `ACCEPTED` / `ADJUSTED` / `OVERRIDDEN` criterion marks.

### Verification
- [x] Automated tests verify `STU-05` (Source Provenance Pills), `FAC-03`, `FAC-04` (Rubric override), `FAC-05` (Bloom's matrix mark balance), and `AI-NET-01` offline mock fallback with exit code 0

---

## Phase 5: Dual-Theme Design System (Dark & Light), App Shell, Auth & `Ctrl+K` Command Bar

### Steps
1. Configure `src/index.html` and `src/index.css` with `Plus Jakarta Sans` + `Roboto Mono` (`tabular-nums`) and the exact Dark (`#0B0D10` / `#121417` / `#76B900` / `#00BFFF`) and Light (`[data-theme="light"]`, `#F4F5F7` / `#E9EBEF` / `#4D8000` / `#0077A3`) CSS variables from `UI_SPEC.md`.
2. Implement `ThemeContext.tsx` (persisting theme in `localStorage` with header toggle) and `AuthContext.tsx` (role-based routing + 1-click demo role quick-fill buttons on Login for fast testing).
3. Build `src/pages/auth/` (`Login`, `ActivateAccount`, `ForgotPassword`) and persistent `AppShell` (`Sidebar`, `Header` with breadcrumbs, role pill, theme switcher, notifications drawer, and `Ctrl+K` `AICommandBar.tsx`).

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script verifies Login screen, Dark/Light theme toggle (`UI-THEME-01`), and `Ctrl+K` command bar (`UI-CTRL-K`), captures `PROJ_DOCS/screenshots/phase-05.png` and `latest.png`, and kills the server cleanly

---

## Phase 6: Student Dashboard & Academic Portal Views

### Steps
1. Build `src/pages/student/StudentOverview.tsx` with the asymmetric 40%/60% layout from `UI_SPEC.md`:
   - Persistent **Shortage Alert Banner** (`<75%` attendance) with 1-click **`[Generate Recovery Study Pack]`** modal/drawer.
   - Circular **Academic Attendance Gauge**, **CGPA/SGPA Card**, and **`₹` Fee Schedule Mini-Card** with printable receipt modal.
2. Build `StudentAttendance.tsx` (subject-wise table with `SAFE` / `CONDONATION_ZONE` / `DETAINED` pills and interactive classes-needed simulator), `StudentCourses.tsx` (showing `Approved for AI` provenance badges), `StudentResults.tsx` (CIE marks + weak-topic AI triggers), and `StudentFees.tsx`.

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script logs in as Student, verifies shortage banner, Recovery Study Pack generation, attendance simulator, and `₹` fee receipt, captures `PROJ_DOCS/screenshots/phase-06.png` and `latest.png`, and kills the server

---

## Phase 7: Student AI Studio & Lifecycle-Tracked Smart Doubt Pipeline

### Steps
1. Build `src/pages/shared/AIStudio.tsx` featuring tool switcher (**Personal AI Tutor**, **AI Notes Generator**, **AI Practice Question Generator**), course/unit context selector, structured markdown/code output canvas, **Source Provenance Pill** preview modal (`AIProvenancePill.tsx`), and Copy/Export actions.
2. Build `src/pages/student/StudentDoubts.tsx` implementing `DoubtPipeline.tsx` (`Submitted → AI Drafted → Escalated → Verified & Published`), 1-click **Escalate to Faculty**, and searchable **Verified Class FAQ** tab.

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script tests AI Tutor provenance pills, Notes/Question generation, and Doubt submission + escalation, captures `PROJ_DOCS/screenshots/phase-07.png` and `latest.png`, and kills the server

---

## Phase 8: Faculty Dashboard, Fast Attendance/CIE Register & AI Material Indexing

### Steps
1. Build `src/pages/faculty/FacultyOverview.tsx` with the asymmetric 65%/35% layout from `UI_SPEC.md`:
   - Course/section selector dropdown.
   - **Fast Attendance & CIE Register** (`AttendanceMarker.tsx` & `CIEMarks.tsx`) with 1-click **"Mark All Present"**, absentee toggles, live shortage counters, and inline internal marks entry.
   - **Resource & AI Indexing Hub** allowing study material upload with the **"Approve & Index for Course AI"** toggle.
   - Right-column **Pending Action Queues** (Submissions to Grade + Escalated Doubts) and **Escalated Doubt Verification Drawer** (`Approve & Publish to Class FAQ`).

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script logs in as Faculty, marks batch attendance, approves a resource for Course AI, verifies an escalated doubt into Class FAQ, captures `PROJ_DOCS/screenshots/phase-08.png` and `latest.png`, and kills the server

---

## Phase 9: Faculty AI Workbenches (Split-Screen Rubric Evaluator & Bloom's Matrix Builder)

### Steps
1. Build `src/pages/faculty/AssignmentEvaluator.tsx` implementing the 50%/50% split-screen **Rubric & Evidence Inspector** (`UI_SPEC.md` Section 5.2): student submission + similarity badge on left, criterion-by-criterion AI suggested marks + **`[Accept]` / `[Adjust]` / `[Override]`** controls + **`[Finalize & Post Grade]`** on right.
2. Build `src/pages/faculty/BloomMatrixBuilder.tsx` implementing the interactive **Unit × Bloom's Level (L1–L6) Matrix** (`UI_SPEC.md` Section 5.3) with live target-marks balancing pill and 3 synchronized output tabs (**Question Paper**, **Marking Scheme**, **Model Answers**) + print/export button.

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script overrides a rubric mark in Assignment Evaluator and generates a balanced 50-mark exam in Bloom's Matrix Builder, captures `PROJ_DOCS/screenshots/phase-09.png` and `latest.png`, and kills the server

---

## Phase 10: HOD Department Intelligence Hub & Predictive At-Risk Student Radar

### Steps
1. Build `src/pages/hod/HODOverview.tsx` implementing the 5-metric Department KPI Ribbon and two-column analytics layout (`UI_SPEC.md` Section 4.3):
   - **Predictive At-Risk Student Radar** sorted by composite risk score with risk tier pills (`HIGH`, `MEDIUM`, `LOW`) and 14-day attendance velocity arrows.
   - **Syllabus Progress & Faculty Load** horizontal progress bars and **Cohort Section Comparison** chart.
   - **Slide-Over Student Trajectory Drawer** displaying attendance slope, CIE history, and functional **`[Log Counseling Session]`** form.

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script logs in as HOD, opens the Student Trajectory Drawer, logs a counseling intervention, captures `PROJ_DOCS/screenshots/phase-10.png` and `latest.png`, and kills the server

---

## Phase 11: Administrator Institutional Console & Bulk Operations

### Steps
1. Build `src/pages/admin/AdminOverview.tsx` with the 5 tabbed modules from `UI_SPEC.md` Section 4.4:
   - **User Roster**: Searchable/paginated Student & Faculty CRUD table with role assignment and status toggle.
   - **CSV Bulk Import**: Interactive CSV dropzone/sample-loader with column preview, row validation, and batch import.
   - **Curriculum & Semesters**: Department, semester (I–VIII), course, and syllabus unit manager.
   - **Institutional Policies**: Live form configuring AICTE attendance threshold (`75%`), condonation floor (`65%`), and condonation fee (`₹1,000`).
   - **Broadcast Noticeboard**: Campus announcement composer with priority selector (`NORMAL` / `URGENT`) and role targeting.

### Verification
- [x] `npm run build` exits with code 0
- [x] Playwright script logs in as Administrator, imports a sample CSV roster, updates institutional policy, broadcasts a notice, captures `PROJ_DOCS/screenshots/phase-11.png` and `latest.png`, and kills the server

---

## Phase 12: Full Simulation Matrix Audit, Dual-Theme Parity & Final Packaging

### Steps
1. Execute the complete `SIMULATION_TEST_MATRIX.md` automated verification suite covering all 24 test cases (`AUTH-01` through `UI-CTRL-K`).
2. Run a final end-to-end Playwright visual audit across all 4 roles in both **Dark Mode** and **Light Mode**, verifying zero dead buttons, zero console/page errors, and zero horizontal overflow, saving `PROJ_DOCS/screenshots/phase-12.png` and `latest.png`.
3. Update `PROJ_DOCS/PROJECT_SUMMARY.md` with final completed status and generate clear run instructions.

### Verification
- [x] Root `npm run build` and full test suite exit with code 0
- [x] Final Playwright audit across Student, Faculty, HOD, and Admin views in Dark and Light modes passes with zero errors and saves `PROJ_DOCS/screenshots/phase-12.png` and `latest.png`

---

## Master Higher-Ed ERP Expansion Phases (Phases 1–10) - All Verified

### Phase 1: Student CRM & Admissions Pipeline
- [x] Multi-channel inquiry pipeline, dynamic composite merit ranking (40% 12th + 60% Entrance), application fee settlement gateway, quota seat matrix, provisional allocation, and student PRN issuance.
- [x] **Verification**: `scripts/test_admissions.ts` (8/8 tests passed), `scripts/playwright_e2e_test.ts` (Passed).

### Phase 2: Master Timetable & Smart Facilities
- [x] Weekly timetable engine with lab batch partitioning (`BATCH_A1`, `BATCH_A2`), smart room IoT vacancy swapper, double-booking conflict guards, emergency schedule shift propagation, and live iCal feed sync.
- [x] **Verification**: `scripts/test_timetable.ts` (7/7 tests passed), `scripts/playwright_phase2_test.ts` (Passed).

### Phase 3: Financial & Accounting Expansion
- [x] 3-installment semester fee payment schedules, need/merit scholarship waiver concessions, automated daily late penalty accrual (₹50/day), and Tally Prime XML / SAP Daybook RFC accounting exports.
- [x] **Verification**: `scripts/test_finance.ts` (20/20 tests passed), `scripts/playwright_phase3_test.ts` (Passed).

### Phase 4: Document Vault & Digitally Signed Certificates
- [x] 6-type instant PDF certificate issuance (Bonafide, NOC, Character, Medium of Instruction, Fee Estimate, Course Completion) with SHA-256 digital signatures, verification QR seals, and DigiLocker verified document vaulting.
- [x] **Verification**: `scripts/test_certificates.ts` (20/20 tests passed), `scripts/playwright_phase4_test.ts` (Passed).

### Phase 5: Campus Living, Mess, Library & Transport
- [x] Master hostel room allocation matrix with maintenance grievance tracking, rotating nutritional mess menu with calories and absence rebates, central library ILS/OPAC search catalog, and campus bus GPS fleet tracking.
- [x] **Verification**: `scripts/test_campus_services.ts` (18/18 tests passed), `scripts/playwright_phase5_test.ts` (Passed).

### Phase 6: Placement & Alumni Network
- [x] Corporate recruitment drive management (Super Dream > 25 LPA, Dream, Tier 1), algorithmic ATS resume builder with real-time scoring (0-100), global alumni directory with 1-on-1 mentorship bookings, and institutional placement command center.
- [x] **Verification**: `scripts/test_placement.ts` (14/14 tests passed), `scripts/playwright_phase6_test.ts` (Passed).

### Phase 7: Outcome-Based Education (OBE) & Degree Pathway DAG (NEP 2020)
- [x] Continuous question-level CO/PO attainment ledger, automated NBA Tier-I/NAAC audit generation, DAG prerequisite dependency solver, Student "What-If" course simulator, and APAAR Academic Bank of Credits (ABC) depository.
- [x] **Verification**: `scripts/test_obe.ts` (17/17 tests passed), `scripts/run_phase7_full_verification.ts` (Passed).

### Phase 8: Cryptographic Exam Vault & Knapsack Synthesizer
- [x] AES-256-GCM encrypted question vault, Shamir Secret Sharing ($k=3, n=5$) over GF(257), multi-objective dynamic programming Knapsack exam paper optimizer, zero-width steganographic Unicode watermark tracking (`\u200B`, `\u200C`, `\u200D`), and Center Superintendent decrypted print desk.
- [x] **Verification**: `scripts/test_crypto_exam.ts` (16/16 tests passed), `scripts/run_phase8_full_verification.ts` (Passed).

### Phase 9: Multi-Signal Retention Sentinel & Faculty Workload Equilibrium
- [x] Multi-channel campus telemetry signal ingestion (LMS logins, mess hall RFID swipes, attendance deficits, fee installment arrears), exponential time-decay disengagement modeling ($R = 0.30 \cdot LMS + 0.30 \cdot Dining + 0.20 \cdot Fee + 0.20 \cdot Attendance$), counselor triage cases, faculty cognitive workload ledger, AICTE statutory cap burnout radar ($>48.0\text{ h/wk}$), and UGC 7th Pay Commission CAS PBAS promotion dossier generator with SHA-256 verification seals.
- [x] **Verification**: `scripts/test_sentinel.ts` (17/17 tests passed), `scripts/run_phase9_full_verification.ts` (Passed).

### Phase 10: Student Welfare Micro-Grant & Campus Voucher Arbiter
- [x] Alumni and institutional micro-aid escrow pools, 4-hour emergency fast-track protocol (meal insecurity $\le ₹2,000$ instant auto-approval), closed-loop digital campus vouchers, cashier POS terminal register with live balance debiting and receipt generation, and anonymized donor transparency impact analytics.
- [x] **Verification**: `scripts/test_welfare.ts` (16/16 tests passed), `scripts/run_phase10_full_verification.ts` (Passed).

### Phase 11: Academic Assessment Engine, In-Place Attendance & Study Notes Ecosystem
- [x] **Faculty Assessment & Test Manager**: Create MCQ, Written, and Hybrid unit assessments with model answers, timers, and instructions.
- [x] **Subject-Aware AI Grading**: Domain-specific rubric evaluation for written responses: Language/English enforces spelling and grammar; STEM focuses on conceptual logic and algorithms.
- [x] **In-Place Attendance Editing**: Full resolution of duplicate date 409 errors with seamless attendance roster editing.
- [x] **AI Topic-Wise Unit Study Notes**: Topic-aligned note generation with syllabus grounding; Faculty draft/publish permissions (max 3/day/unit) and Student 1-time personal note generation with in-place editing.
- [x] **Daily 10-Question Hard Practice Sets**: 1 set per unit per day with instant scoring and permanent step-by-step explanations saved in the student review ledger.
- [x] **Syllabus-Grounded Academic Doubt Tutor**: Course syllabus context ingestion with strict off-topic guardrails and 3 queries/minute rate limit.
- [x] **HOD & Admin Analytics**: Real-time rosters of attempted vs unattempted students with PRN, name, and section, plus unit notes readership engagement logs.
- [x] **Anti-Slop UI & Jargon Elimination**: Purged developer jargon ("Cryptographic", "crypto", "phase badges") and replaced with tactile colored minimalism and clear 4-point typography.
- [x] **Verification**: `scripts/test_academic_assessments_and_notes.ts` (7/7 tests passed).
- [x] **Master Integration Suite**: `scripts/run_all_phases_master_test.ts` (All 11 phase test suites passed with 100% success).
