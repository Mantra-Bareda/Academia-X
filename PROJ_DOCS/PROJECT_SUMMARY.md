# Project Master Architecture & State: academia-x

> Single living summary file maintained in PROJ_DOCS/PROJECT_SUMMARY.md.

## 1. Directory Structure & Codebase Tree
```text
📁 PROJ_DOCS/
  📁 inputs/
    📄 __hermes_research_query.txt
    📄 design(4).md
    📄 project_synopsis.md
    📄 project_writeup.md
  📁 screenshots/
  📄 BUILD_RULES.md
  📄 IMPLEMENTATION_PLAN.md
  📄 PRD.md
  📄 RESEARCH_REPORT.md
  📄 SIMULATION_TEST_MATRIX.md
  📄 TRD.md
  📄 UI_SPEC.md
📄 .env
📄 .env.example
📄 .gitignore
```


## 3. Existing Implementation Plan (Completed Roadmap - All 12 Phases Verified)
- Phase 1: Project Scaffolding, `.env` Templates & SQLite Schema + Indian Engineering Seed Data (Verified [x])
- Phase 2: RBAC Authentication, Student Portal APIs & Closed-Loop Recovery Engine (Verified [x])
- Phase 3: Faculty, Smart Doubt Pipeline, HOD Risk Radar & Admin APIs (Verified [x])
- Phase 4: Dual-Mode AI Service & Faculty AI Workbenches (Rubric Evaluator + Bloom's Matrix) (Verified [x])
- Phase 5: Dual-Theme Design System (Dark & Light), App Shell, Auth & `Ctrl+K` Command Bar (Verified [x])
- Phase 6: Student Dashboard & Academic Portal Views (Verified [x])
- Phase 7: Student AI Studio & Lifecycle-Tracked Smart Doubt Pipeline (Verified [x])
- Phase 8: Faculty Dashboard, Fast Attendance/CIE Register & AI Material Indexing (Verified [x])
- Phase 9: Faculty AI Workbenches (Split-Screen Rubric Evaluator & Bloom's Matrix Builder) (Verified [x])
- Phase 10: HOD Department Intelligence Hub & Predictive At-Risk Student Radar (Verified [x])
- Phase 11: Administrator Institutional Console & Bulk Operations (Verified [x])
- Phase 12: Full Simulation Matrix Audit, Dual-Theme Parity & Final Packaging (Verified [x])

## 4. Existing Technical Architecture (TRD Summary)
### 1. System Architecture Diagram
```
+---------------------------------------------------------------------------------------+
|                                    CLIENT TIER                                        |
|  React 18 + Vite SPA | TypeScript | Tailwind CSS | Lucide React | Roboto Mono Font    |
|                                                                                       |
|  +--------------------+  +--------------------+  +------------------+  +-----------+  |
|  | Student Dashboard  |  | Faculty Dashboard  |  |  HOD Dashboard   |  | Admin UI  |  |
|  | (Recovery Packs,   |  | (Fast Attendance,  |  | (At-Risk Radar,  |  | (CRUD,    |  |
|  | AI Tutor, Fees,    |  | Rubric Workbench,  |  | Cohort Drift,    |  | CSV Roster|  |
|  | Gradebook, Doubts) |  | Bloom's Matrix)    |  | Trajectory Drawer|  | Policies) |  |
|  +--------------------+  +--------------------+  +------------------+  +-----------+  |
|                                                                                       |
|  [Global State / Context: AuthContext, ThemeContext, AIWorkspaceContext, ToastContext]|
+---------------------------------------------------------------------------------------+
|

### 4.1 Authentication Endpoints (`/api/auth`)
- `POST /api/auth/login`:
- Request: `{ loginId: string, password: string }` (accepts Email or Enrollment ID).
- Response: `{ token: string, user: User }`.
- `POST /api/auth/activate`:
- Request: `{ enrollmentId: string, activationCode: string, newPassword: string }`.
- Response: `{ success: boolean, message: string }`.
- `GET /api/auth/me`:
- Header: `Authorization: Bearer <token>`.
- Response: `{ user: User }`.

### 4.2 Student Endpoints (`/api/students`)
- `GET /api/students/overview`:
- Response: `{ cgpa: number, sgpa: number, overallAttendance: number, enrolledCourses: number, feeStatus: string, notifications: Notification[] }`.
- `GET /api/students/attendance`:
- Response: `{ subjects: SubjectAttendanceSummary[], aggregate: number, condonationEligibility: boolean }`.
- `GET /api/students/recovery-pack/:courseId`:
- Response: `RecoveryStudyPack`.
- `POST /api/students/recovery-pack/generate`:
- Request: `{ courseId: string, triggerReason: string }`.
- Response: `RecoveryStudyPack`.
- `GET /api/students/results`:
- Response: `{ results: CIEMarksRecord[], sgpaHistory: { semester: number, sgpa: number }[], weakUnits: string[] }`.
- `GET /api/students/fees`:
- Response: `{ fees: FeeTransaction[], currentDue: number }`.

### 4.3 Faculty Endpoints (`/api/faculty`)
- `GET /api/faculty/courses`:
- Response: `{ courses: Course[] }`.
- `GET /api/faculty/roster/:courseId`:
- Response: `{ students: (User & { attendancePct: number, cieScore: number })[] }`.
- `POST /api/faculty/attendance/batch`:
- Request: `{ courseId: string, date: string, records: { studentId: string, status: 'PRESENT' | 'ABSENT' }[] }`.
- Response: `{ success: boolean, markedCount: number, newlyShortlistedCount: number }`.
- `POST /api/faculty/cie/batch`:
- Request: `{ courseId: string, records: { studentId: string, unitTest1: number, unitTest2: number, assignmentScore: number }[] }`.
- Response: `{ success: boolean, updatedCount: number }`.
- `POST /api/faculty/resources/upload`:
- Request: `multipart/form-data` with courseId, unitNumber, title, isApprovedForAI, file.
- Response: `{ material: StudyMaterial }`.

### 4.5 Doubt Pipeline Endpoints (`/api/doubts`)
- `GET /api/doubts?courseId=...&state=...`:
- Response: `{ doubts: DoubtItem[] }`.
- `POST /api/doubts/submit`:
- Request: `{ courseId: string, unitNumber: number, questionText: string }`.
- Response: `DoubtItem` (immediately drafted with Course AI).
- `POST /api/doubts/:id/escalate`:
- Request: `{ id: string }`.
- Response: `DoubtItem` with status `ESCALATED`.
- `POST /api/doubts/:id/verify`:
- Request: `{ id: string, verifiedAnswer: string, publishFAQ: boolean }`.
- Response: `DoubtItem` with status `VERIFIED_PUBLISHED`.

### 4.6 HOD Intelligence Endpoints (`/api/hod`)
- `GET /api/hod/overview`:
- Response: `{ aggregateAttendance: number, totalStudents: number, totalFaculty: number, averageCIE: number, syllabusProgressPct: number }`.
- `GET /api/hod/risk-radar`:
- Response: `{ profiles: StudentRiskProfile[] }`.
- `POST /api/hod/interventions/log`:
- Request: `{ studentId: string, actionTaken: string, notes: string }`.
- Response: `{ success: boolean, loggedAt: string }`.
- `GET /api/hod/cohort-comparison`:
- Response: `{ sections: { section: string, attendanceAvg: number, cieAvg: number, passingRate: number }[] }`.

### 4.7 Admin Operations Endpoints (`/api/admin`)
- `GET /api/admin/users`:
- Query: `?role=...&page=1&limit=20&search=...`.
- Response: `{ users: User[], total: number }`.
- `POST /api/admin/users/csv-import`:
- Request: `multipart/form-data` with CSV file.
- Response: `{ importedCount: number, errors: string[] }`.
- `GET /api/admin/policies`:
- Response: `{ attendanceThreshold: number, condonationFloor: number, condonationFee: number, currentAcademicYear: string }`.
- `PUT /api/admin/policies`:
- Request: `{ attendanceThreshold: number, condonationFloor: number, condonationFee: number }`.
- Response: `{ success: boolean }`.
- `POST /api/admin/notifications/broadcast`:
- Request: `{ title: string, message: string, targetRole: string, priority: 'NORMAL' | 'URGENT' }`.
- Response: `{ broadcastedCount: number }`.

### 5. Database Schema (SQLite / `better-sqlite3`)
```sql
-- DDL Schema: server/db/schema.sql
CREATE TABLE IF NOT EXISTS users (
id TEXT PRIMARY KEY,
email TEXT UNIQUE NOT NULL,
enrollment_id TEXT UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
full_name TEXT NOT NULL,
role TEXT NOT NULL CHECK(role IN ('STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR')),
department TEXT NOT NULL,
semester INTEGER,
section TEXT,
avatar_url TEXT,
is_active INTEGER NOT NULL DEFAULT 1,
created_at TEXT NOT NULL DEFAULT (datetime('now'))

## 5. Existing UI Design & Tokens (UI Spec Summary)
### 2. Color Palette & Mandatory Dual-Theme Tokens
AcademiaX AI enforces **100% structural parity** between Dark and Light themes. Layouts, padding, fonts, and DOM trees are identical; only CSS variables shift via `[data-theme="light"]` persisted in `localStorage`.

### 2.1 Color Tokens Table
| Token Role | Dark Theme (Default) | Light Theme (`[data-theme="light"]`) | Purpose / Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `#0B0D10` | `#F4F5F7` (Never pure white) | Root window background |
| **Primary Surface** | `#121417` | `#E9EBEF` | Main cards, sidebar, table containers |
| **Secondary Surface** | `#1A1D23` | `#DEE1E6` | Nested cards, table headers, drawer headers |
| **Subtle Hover Surface** | `#242831` | `#D3D7DF` | Row hover, active navigation tabs |
| **Border Stroke** | `rgba(255, 255, 255, 0.08)` (`#262A33`) | `rgba(0, 0, 0, 0.12)` (`#CBD0D9`) | Crisp 1px container dividers |
| **Accent Primary** | `#76B900` (NVIDIA Lime) | `#4D8000` (Contrast AA Emerald) | Primary CTAs, recovery badges, safe indicators |
| **Accent Secondary** | `#00BFFF` (Deep Electric Cyan) | `#0077A3` (Contrast AA Ocean Cyan) | Secondary actions, AI provenance tags, links |
| **Text Primary** | `#F1F3F5` | `#181B20` | Main headings, critical metrics, high contrast |
| **Text Secondary** | `#9BA3AF` | `#525866` | Labels, subtitles, table column headers |
| **Text Muted** | `#606877` | `#828A99` | Timestamps, empty state descriptions |
| **Semantic Danger** | `#EF4444` | `#DC2626` | Attendance <65% (Detained), failed CIE, error toast |
| **Semantic Warning** | `#F59E0B` | `#D97706` | Attendance 65-74% (Condonation), pending fee |
| **Semantic Success** | `#10B981` | `#059669` | Attendance >=75% (Safe), marks submitted, verified |

### 4.1 Student Dashboard Layout (Remediation & Academic Progress Focus)
- **Top Bar**: Student name, Enrollment ID chip (`25ENG3CAI1025`), Semester V badge, ₹ fee balance indicator, Dual-Theme toggle.
- **Hero Alert Banner (Closed-Loop Telemetry)**: If any enrolled course is <75%, renders a persistent high-priority strip:
*"Shortage Alert in CS501 (72.4%). 2 lectures needed for 75%. [Generate Recovery Study Pack] [View Lectures]"*.
- **Asymmetric Grid**:
- **Left Column (40%)**:
- **Academic Gauge Widget**: Large circular gauge showing aggregate attendance (e.g. 78.4%) with dynamic color ring (Green/Amber/Red).
- **CGPA / SGPA Card**: Current CGPA `8.42`, SGPA `8.65`, earned credits `84/160`.
- **Fee Schedule Mini-Card**: Total ₹47,500, Paid ₹47,500, Balance ₹0, [Receipt] button.
- **Right Column (60%)**:
- **Subject Attendance & Remediation Table**: Enrolled courses, conducted vs. attended, AICTE status badge, and 1-click [Recovery Pack] trigger.
- **Active Doubts & FAQ Carousel**: Student's pending queries with live lifecycle pill (`AI_DRAFTED`, `ESCALATED`).
- **Quick Launch AI Studio**: Quick buttons for Personal AI Tutor, Notes Generator, and Practice Quiz.

### 4.2 Faculty Dashboard Layout (Speed Grading & Course Orchestration)
- **Top Bar**: Faculty Name, Faculty ID (`FAC-CSE-042`), Assigned Courses count, Dual-Theme toggle.
- **Top Section**: Course Selector Dropdown (e.g., *CS501 - Deep Learning (Sec A)*).
- **Asymmetric Workflows**:
- **Left Column (65%)**:
- **Fast Attendance & CIE Register**: Interactive student roster table. 1-click "Mark All Present", quick toggles for absentees, inline unit-test marks entry.
- **Resource & AI Indexing Hub**: Drag-and-drop study material uploader with instant **"Approve & Index for Course AI"** switch.
- **Right Column (35%)**:
- **Pending Action Queues**:
- *Assignment Evaluator Queue*: Submissions needing human review.
- *Escalated Doubts Queue*: Student questions awaiting faculty answer verification before FAQ publishing.
- **AI Faculty Workbench Launcher**: Large action buttons for *Question Paper Matrix Builder* and *Lecture Notes Generator*.

### 4.3 HOD Dashboard Layout (Strategic Telemetry & Risk Radar)
- **Top Bar**: Department Name (*Computer Science & Engineering*), Total Students (340), Total Faculty (18), Dual-Theme toggle.
- **Department KPI Ribbon (5 Metrics)**:
- Avg Attendance: `79.1%` (↑ 1.2% this week)
- Avg CIE Score: `34.2 / 50`
- Syllabus Coverage: `74%`
- At-Risk Students: `14` (Urgent)
- Pending Escalated Doubts: `6`
- **Two-Column Analytics Grid**:
- **Left (55%)**: **Predictive At-Risk Student Radar**: Prioritized table sorted by composite risk score. Shows student name, section, attendance %, CIE %, velocity arrow, and [Open Trajectory Drawer] button.
- **Right (45%)**: **Syllabus Progress & Faculty Load**: Interactive horizontal progress bars showing Unit 1-5 completion pacing per course against the academic calendar deadline.
- **Slide-Over Student Trajectory Drawer**: Opens on the right showing 14-day attendance slope, test history, and an intervention logging form with [Log Counseling Session].

### 4.4 Administrator Dashboard Layout (Operations & Institutional Controls)
- **Top Bar**: Institution Title (*College Administration*), Current Academic Year (2026-27), Dual-Theme toggle.
- **Tabs Navigation**: `[User Roster]` | `[CSV Bulk Import]` | `[Curriculum & Semesters]` | `[Institutional Policies]` | `[Broadcast Noticeboard]`.
- **User Roster Tab**: Searchable, filterable student and faculty table with role badges, status toggle, and edit modal.
- **CSV Import Tab**: Clean dropzone accepting CSV files with preview table and column mapping verification.
- **Policies Tab**: Form sliders and inputs for Attendance Threshold (default 75%), Condonation Floor (65%), Condonation Fee (`₹1,000`).
- **Broadcast Noticeboard**: Composer to dispatch campus announcements with priority level (`NORMAL` vs `URGENT`).

### 5. Key Interactive Components
- Displays beneath AI-generated responses in AI Tutor, Notes, and Doubts.
- Pill styling: Dark `#18222E`, border `#00BFFF44`, text `#00BFFF`, font-mono `0.75rem`.
- States:
- *Faculty-Approved*: Green checkmark icon + `Prof. Verma's Notes - Unit 3 (Approved)`.
- *Syllabus-Aligned*: Blue book icon + `AICTE CSE-501 Unit 2 Syllabus`.
- *General AI*: Muted gray icon + `General AI Reference`.
- Clicking opens a preview modal with the exact snippet indexed from the document.

## 6. Configured Environment Variables
- `PORT`
- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`
- `DATABASE_URL`
- `JWT_SECRET`


## 8. Full Existing PRD (Original & Cumulative Product Specification)
# Product Requirements Document (PRD): AcademiaX AI

## 1. Executive Summary
**AcademiaX AI** is an intelligent, high-tech College Management and Personalized Learning Platform specifically engineered for Indian higher-education institutions (B.Tech / Engineering programs). It reconciles traditional administrative Enterprise Resource Planning (ERP)—such as student records, 75% AICTE attendance compliance, ₹ tuition fee schedules, and Continuous Internal Evaluation (CIE)—with modern generative AI learning and faculty productivity tools.

Unlike conventional academic ERPs that treat AI as an afterthought or disconnected chat widget, AcademiaX AI operates on a **Closed-Loop Academic Telemetry Engine**: attendance shortages and weak exam topics automatically synthesize contextual study recovery packs, while student doubts progress through an auditable, faculty-verified provenance pipeline.

## 2. Market Problem & Competitor Gaps

### 2.1 Market Problem
- **Regulatory Burden**: Engineering colleges must enforce strict AICTE/UGC attendance mandates (mandatory 75% threshold, 65%–75% condonation window) and NBA/NAAC Outcome-Based Education (OBE) Bloom's taxonomy mappings, consuming thousands of faculty hours.
- **Administrative-Pedagogical Chasm**: Administrative records (absenteeism, test scores) remain siloed from students' actual study interventions until the student is detained or fails semester exams.
- **AI Hallucinations & Teacher Distrust**: Generic LLM chatbots provide unverified answers conflicting with university syllabi, while automated grading tools alienate faculty by removing human academic discretion.

### 2.2 Competitor Comparison & Differentiation
- **Versus Legacy Indian ERPs (MasterSoft, Camu, CollPoll)**: Existing systems feature outdated 2010s interfaces, complex multi-server databases, and zero student study remediation. AcademiaX AI introduces a zero-dependency full-stack architecture, a high-tech dual-theme dark/light UI, and instant 1-click Recovery Study Packs.
- **Versus Global Academic Software (Canvas, Blackboard, Gradescope)**: Global tools lack Indian engineering constructs (Enrollment IDs, Semester I–VIII structures, CIE/SEE splits, INR fees) and charge steep recurring cloud subscriptions. AcademiaX AI runs completely locally with realistic offline mocks and customizable Indian grading schemas.

## 3. The 7 Non-Generic USPs
1. **Closed-Loop Academic Telemetry → AI Action Engine**:
   - Automated triggers when attendance drops below 75% or internal test scores dip below 50% in a unit.
   - Instantly generates student-facing **"Recovery Study Packs"** (focused 5-minute revision notes, key formulas, and 5 targeted practice questions for missed lectures).
   - Dynamically feeds the faculty/HOD **Early-Warning Intervention Queue**.
2. **Faculty-Verified Course Provenance ("Syllabus-Grounded AI")**:
   - Faculty uploads include an explicit **"Approve & Index for Course AI"** toggle.
   - All AI Tutor, AI Notes, and Doubt Resolution responses feature clickable **Source Provenance Pills** citing the exact syllabus unit, lecture note, or verified textbook reference.
3. **Human-in-the-Loop AI Assignment Evaluator Workbench (Faculty)**:
   - Split-screen **Rubric & Evidence Inspector**: student submission on the left (with visual highlights for syntax, structure, code quality, and originality signals); criterion-by-criterion AI suggested marks and reasoning on the right.
   - Granular **Accept / Adjust / Override** controls allowing faculty to maintain final academic authority.
4. **Syllabus & Bloom's Taxonomy Matrix Builder (AI Question Paper Generator)**:
   - Interactive **Unit × Difficulty × Bloom's Level Matrix** (L1 Remember, L2 Understand, L3 Apply, L4 Analyze, L5 Evaluate, L6 Create) with real-time mark tally balancing (e.g., 50 or 100 marks total).
   - Generates three synchronized output tabs: **Formatted Question Paper**, **Detailed Marking Scheme**, and **Model Answer Key**.
5. **Lifecycle-Tracked Smart Doubt Pipeline**:
   - Formal 4-state lifecycle: `Submitted → AI Drafted from Course Material → Escalated to Faculty → Faculty Verified & Published to Class FAQ`.
   - Students can escalate with 1 click; faculty review and edit drafts in seconds; verified resolutions automatically enrich the course FAQ to prevent duplicate questions.
6. **Predictive Risk Radar & Cohort Drift Analytics (HOD & Admin)**:
   - Prioritized student risk matrix computed from attendance velocity (rate of drop over 14 days), internal test score variance, and unaddressed doubt backlogs.
   - Interactive slide-over drawer with detailed student trajectory and logged faculty interventions.
7. **Contextual Inline AI Triggers (`Ctrl+K` + Selection Actions)**:
   - Seamless shortcut palette (`Ctrl+K`) and contextual spark icons next to any low attendance cell, weak exam topic, or syllabus unit that launches the AI Workspace pre-bound to that exact subject and context.

## 4. Target User Personas & Workflows

### 4.1 Persona 1: Student (e.g., Aryan Sharma, B.Tech AI - Sem V)
- **Pain Points**: Nervous about falling below 75% attendance in Data Structures, lacks quick answers to complex unit doubts before internal midterms, confused by fee payment receipts.
- **Key Workflow**:
  1. Logs in and views academic overview gauge (e.g., 72.4% attendance alert in CSE-301).
  2. Clicks contextual **"Generate Recovery Pack"** banner to get a high-yield summary of missed lectures.
  3. Uses **Personal AI Tutor** to query unit-specific concepts with citations to Prof. Verma's lecture slides.
  4. Submits a difficult question to the **Doubt Pipeline**; receives an AI draft and tracks its escalation.
  5. Reviews semester gradebook, fee breakdown (`₹45,000` tuition, `₹2,500` exam fee), and downloads payment receipt.

### 4.2 Persona 2: Faculty (e.g., Dr. Radhika Nair, Associate Professor)
- **Pain Points**: Buried under repetitive assignment grading, tedious exam paper setting adhering to Bloom's guidelines, taking attendance manually, and answering identical student emails.
- **Key Workflow**:
  1. Opens course dashboard (e.g., AI & Machine Learning - Sem V).
  2. Uses fast-attendance matrix to mark today's lecture; system automatically flags students entering the shortage zone.
  3. Uploads Unit 3 lecture slides and toggles **"Approve & Index for Course AI"**.
  4. Launches **Bloom's Matrix Builder** to generate a balanced 50-mark Mid-Semester test with marking scheme and model key in 30 seconds.
  5. Reviews student assignment submissions via the **Split-Screen Rubric Workbench**, accepting AI-suggested marks or overriding criterion scores with 1 click.
  6. Reviews the **Escalated Doubt Queue**, approves or edits AI draft answers, and publishes them to the Class FAQ.

### 4.3 Persona 3: Head of Department (e.g., Prof. K. S. Venkatesh, HOD CSE)
- **Pain Points**: Lacks consolidated oversight of syllabus coverage across 12 faculty members, unaware of at-risk students until the final examination detention list is published.
- **Key Workflow**:
  1. Reviews Department KPI bar: aggregate attendance (78.2%), average CIE score (32.4/50), syllabus completion rate (68%).
  2. Inspects **At-Risk Student Radar**, sorting students by composite risk score.
  3. Drills down into student profile drawer (e.g., attendance drop velocity: -8% this week), logs an academic counseling intervention notice.
  4. Compares section performance across Mid-Term I vs. Mid-Term II.

### 4.4 Persona 4: Administrator (e.g., Institutional Admin Office)
- **Pain Points**: Managing annual student intakes, bulk enrollment roster imports, assigning faculty teaching allotments, configuring institutional fee rules and academic calendars.
- **Key Workflow**:
  1. Imports new student batch via CSV roster uploader with schema validation.
  2. Manages department departments, course catalogues, and faculty allocations.
  3. Configures global institutional rules (e.g., 75% attendance threshold, 65% condonation floor, condonation fee `₹1,000`).
  4. Broadcasts campus-wide notifications (e.g., Mid-Term Examination Timetable released).

## 5. Functional Requirements (FR)

### Module 1: Authentication & Role-Based Access Control (RBAC)
- **FR-1.1**: Email / Enrollment ID + Password authentication with bcrypt password hashing and signed JWT bearer tokens.
- **FR-1.2**: User activation and password reset flow with mock email/security code verification.
- **FR-1.3**: Role-based access control protecting all routes across 4 roles: `Student`, `Faculty`, `HOD`, `Administrator`.
- **FR-1.4**: Session persistence and automatic role-based redirect upon login.

### Module 2: Student Academic Portal
- **FR-2.1**: **Academic Overview**: Display Cumulative GPA (CGPA), current Semester GPA (SGPA), credit tally, and overall attendance gauge.
- **FR-2.2**: **Subject-Wise Attendance**: List of enrolled subjects with total lectures conducted, lectures attended, percentage, and AICTE status badge (`Safe >=75%`, `Condonation 65-74%`, `Detained <65%`).
- **FR-2.3**: **Attendance Simulator**: Calculate the exact number of consecutive classes required to reach 75%.
- **FR-2.4**: **Fee Management**: Semester tuition, examination, laboratory, and library fee breakdown in `₹` INR, showing status (`Paid`, `Pending`, `Partial`), payment history, and printable receipt dialog.
- **FR-2.5**: **Course Catalogue & Study Materials**: List of enrolled courses, syllabus units, and faculty-approved study notes with download/preview links.
- **FR-2.6**: **Results & Gradebook**: Unit tests, mid-semester exams, and semester grades with visual indicator of weak units.

### Module 3: Student AI Tools
- **FR-3.1**: **Closed-Loop Recovery Study Pack Generator**: 1-click button on any subject with <75% attendance or weak marks synthesizing unit summary notes, cheat sheets, and 5 revision questions.
- **FR-3.2**: **Personal AI Tutor**: Context-aware chat assistant tied to enrolled courses, supporting markdown formatting, code syntax, and **Source Provenance Pills**.
- **FR-3.3**: **AI Notes Generator**: Structured study note synthesis based on syllabus topic or uploaded document, organized by key concepts, diagrams/equations, and summaries.
- **FR-3.4**: **AI Practice Question Generator**: Custom quiz generator with configurable format (MCQs with answer explanations, short answer, coding challenges) and difficulty levels.
- **FR-3.5**: **Smart Doubt Forum**: Post questions, view instant AI-grounded draft answers, request 1-click faculty escalation, and browse approved Class FAQs.

### Module 4: Faculty Academic Management
- **FR-4.1**: **Course & Roster Management**: View assigned subjects, sections, and expandable student rosters.
- **FR-4.2**: **Fast Attendance Register**: Date-based attendance marking table with bulk mark-all-present, toggle absent, and instant shortage counter alerts.
- **FR-4.3**: **Continuous Internal Evaluation (CIE) Marks Entry**: Spreadsheets for entering assignment, quiz, and mid-term marks with automatic SGPA weight calculation.
- **FR-4.4**: **Resource Upload & AI Indexing**: Upload lecture notes (PDF/Text) with an explicit **"Approve & Index for Course AI"** toggle and unit tag.

### Module 5: Faculty AI Workbenches
- **FR-5.1**: **Lecture Notes & Slide Generator**: Generate pedagogical lecture notes and discussion prompts aligned with course syllabus topics.
- **FR-5.2**: **Question Paper Matrix Builder (Bloom's Taxonomy)**:
  - Interactive grid: Syllabus Units (Rows) × Bloom's Cognitive Levels L1–L6 (Columns).
  - Configurable total exam marks (e.g., 25, 50, 100) with real-time balancing indicator.
  - Multi-tab synchronized output: Formatted Question Paper, Marking Scheme, and Model Answer Key.
- **FR-5.3**: **Human-in-the-Loop AI Assignment Evaluator Workbench**:
  - Split-screen interface: Student Submission Viewer (with AI annotations) on left, Rubric Scoring Card on right.
  - Criteria breakdown: Technical Accuracy, Methodology, Code/Format Quality, Clarity.
  - Granular **Accept / Adjust / Override** controls for each criterion before final mark submission.
- **FR-5.4**: **Escalated Doubt Resolution Workbench**: Queue of escalated student queries with AI-suggested answers; faculty can edit, approve, and optionally toggle **"Publish to Class FAQ"**.

### Module 6: HOD Department Intelligence Hub
- **FR-6.1**: **Department Overview KPIs**: Consolidated student count, faculty count, average department attendance, syllabus completion %, and pending doubt escalations.
- **FR-6.2**: **Predictive At-Risk Student Radar**: Composite risk score calculated from:
  $$\text{Risk Score} = 0.5 \times (100 - \text{Attendance}) + 0.3 \times (100 - \text{CIE \%}) + 0.2 \times (\text{Unresolved Doubts} \times 10)$$
  Filtered by High, Medium, Low risk tiers.
- **FR-6.3**: **Student Trajectory Drawer**: Slide-over panel displaying individual attendance velocity, test trends, and intervention log where HOD/faculty record counseling notes.
- **FR-6.4**: **Faculty Workload & Syllabus Progress**: Bar charts tracking lecture delivery pacing against university calendar deadlines.
- **FR-6.5**: **Cohort Performance & Section Comparison**: Comparative analytics between sections (e.g., CSE-A vs. CSE-B) for internal examinations.

### Module 7: Administrator Institutional Console
- **FR-7.1**: **Student & Faculty Management**: Paginated user table with add, edit, deactivate, and role assignment.
- **FR-7.2**: **CSV Bulk Roster Importer**: Drag-and-drop CSV upload for batch student/faculty onboarding with column mapping and schema validation.
- **FR-7.3**: **Department & Curriculum Configuration**: Create and manage departments, semesters (I–VIII), course codes, credit allocations, and syllabus units.
- **FR-7.4**: **Institutional Policy Rules**: Configure college-wide attendance rules (default 75%, condonation minimum 65%, condonation fee `₹`), fee payment due dates, and grading scales.
- **FR-7.5**: **Campus Notification Broadcast**: Create urgent alerts and general announcements targeted by role (All, Students Only, Faculty Only).

### Module 8: Global AI Command Bar & Grounding Engine
- **FR-8.1**: Global keyboard shortcut (`Ctrl+K` / `Cmd+K`) launching a command palette to quickly jump to any student, course, tool, or initiate a contextual AI query.
- **FR-8.2**: Clickable **Source Provenance Pills** in all AI responses displaying modal previews of the indexed syllabus unit or lecture note.
- **FR-8.3**: Resilient LLM backend service automatically toggling between live OpenAI-compatible API calls (/chat/completions) and structured offline mock generators when API keys are unconfigured.

## 6. Non-Functional Requirements (NFR)
- **NFR-1 (Self-Contained Local Execution)**: Zero external database daemon requirement; runs immediately on Windows/Linux using embedded `better-sqlite3`.
- **NFR-2 (Performance & Latency)**: Page transitions <100ms; client-side SQLite queries <15ms; mock AI response latency <300ms (live LLM streaming <2.5s).
- **NFR-3 (Precision High-Tech Design)**: 100% adherence to Design 4 ("Estilo Deep Learning High-Tech"); strict dual-theme parity (Dark `#121417` default and Light `#F4F5F7`), pairing `Plus Jakarta Sans` with `Roboto Mono` tabular metrics.
- **NFR-4 (Reliability & Determinism)**: Zero dead buttons or broken links; all actions result in state mutations, modal dialogs, or API calls.
- **NFR-5 (Accessibility & Contrast)**: WCAG AA compliance (contrast ratio >= 4.5:1) across both Dark and Light themes.

## 7. Scope Boundaries & Roadmap Badges

### In-Scope (Phase 1 Local Full-Stack Deliverable)
- All 4 Role Dashboards (Student, Faculty, HOD, Administrator) with end-to-end CRUD.
- Local SQLite database with automated migration and realistic Indian college seed data.
- Dual-mode AI Service (Live OpenAI-compatible endpoint + High-Fidelity Structured Mock Engine).
- All 7 USPs (Closed-Loop Telemetry, Provenance Pills, Split-Screen Evaluator, Bloom's Matrix Builder, Doubt Pipeline, At-Risk Radar, Contextual AI Triggers).
- Dual Theme (Dark + Light) with header toggle and `localStorage` persistence.

### Out-of-Scope (Roadmap Badges Only — Future Enhancements)
- *External Multi-Node Vector DB / Enterprise Pinecone Cloud Cluster* (Handled via local semantic scoring & syllabus indexing in Phase 1).
- *Multilingual Speech/Voice Input Assistant* (Roadmap badge in UI).
- *AI Career & Placement Advisor* (Roadmap badge in Student Navigation).
- *Hostel, Transport, Library Barcodes, and Staff Payroll ERP Modules* (Explicitly excluded per specification).

## 8. Success Metrics & Key Performance Indicators
- **Intervention Lead Time**: Reduce time to identify attendance shortages from 60 days (end of semester) to <24 hours.
- **Faculty Grading Velocity**: 60% reduction in assignment grading turnaround time via the split-screen rubric workbench.
- **Exam Question Quality**: 100% Bloom's taxonomy distribution compliance for internal question papers.
- **Student Doubt Resolution SLA**: 80% of common doubts resolved immediately via indexed course materials; remaining doubts answered by faculty within 24 hours.

---

## 9. Run Instructions, Verification & Environment Setup Guide

### 9.1 Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **OS**: Windows, macOS, or Linux (cross-platform with embedded SQLite `better-sqlite3`)

### 9.2 Environment Configuration
Scaffold local configuration from `.env.example`:
```bash
cp .env.example .env
```
Key variables configured in `.env`:
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | Full-stack server listen port |
| `JWT_SECRET` | `academia_x_jwt_secret_dev_key_2026` | Bearer token HMAC signing key |
| `DATABASE_URL` | `sqlite:./data/academia_x.db` | Embedded SQLite WAL-mode database path |
| `OPENAI_API_KEY` | *(Optional)* | Live LLM key for rubric evaluation / Bloom matrix |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible gateway base URL (e.g. `http://127.0.0.1:20128/v1` for OmniRoute) |
| `OPENAI_MODEL` | `gpt-4o-mini` | Configurable model identifier (e.g. `antigravity/gemini-3.8-flash-high`) |
| `TELEGRAM_BOT_TOKEN` | *(Optional)* | Bot token for campus broadcast push notifications |
| `STRIPE_SECRET_KEY` | *(Optional)* | Secret key for online fee payment gateway |

*Note: All features execute completely offline with 100% determinism via `server/services/mockAIGenerator.ts` when optional external API keys are blank.*

### 9.3 Database Initialization & Indian Engineering Seed Data
Populate 15 SQLite tables with realistic Indian B.Tech Semester V CSE fixtures:
```bash
npm run db:seed
```

### 9.4 Automated Verification Suites
Execute the complete 24-test Simulation Matrix audit (`AUTH-01` through `UI-CTRL-K`):
```bash
npm test
```
Verify Database schema integrity independently:
```bash
npm run test:db
```
Execute the full End-to-End Playwright visual audit across all 4 roles in both Dark and Light modes:
```bash
node scripts/verify-phase-12.js
```

### 9.5 Production Build & Start
Compile client assets (Vite React) and backend server (TypeScript):
```bash
npm run build
npm start
```
The application will be live at `http://localhost:3000`.

### 9.6 Development Servers
```bash
# Terminal 1: Backend with tsx watch
npm run dev:server

# Terminal 2: Vite client dev server
npm run dev:client
```

### 9.7 Seeded Demo Personas & Credentials
All seed users share the default demo password: `Pass123!` (or 1-click Quick-Fill buttons on the Login page):

| Role | Name | Institutional Login ID | Enrollment / Faculty ID |
| :--- | :--- | :--- | :--- |
| **Student** | Aryan Sharma | `aryan.sharma@college.ac.in` | `25ENG3CAI1025` |
| **Faculty** | Dr. Radhika Nair | `radhika.nair@college.ac.in` | `FAC-CSE-042` |
| **HOD** | Prof. K. S. Venkatesh | `ks.venkatesh@college.ac.in` | `HOD-CSE-001` |
| **Administrator** | Dr. S. Ramanujan | `admin@college.ac.in` | `ADM-INST-001` |

---

## 10. Higher-Ed ERP & Student CRM Master Expansion (All 6 Phases Completed & Verified)

In November 2026, AcademiaX underwent a comprehensive higher-education ERP expansion delivering 110+ specialized capabilities across 6 operational phases:

### Phase 1: Student CRM & Admissions Pipeline
- Multi-channel inquiry lead capture, automated brochure dispatch, and admission funnel pipeline.
- Dynamic composite merit ranking (40% 12th + 60% JEE/Entrance) with automatic rank re-indexing.
- Application fee settlement receipt gateway (UPI/Cards/NetBanking).
- Category-wise seat matrix allocation (AICTE/UGC quotas), acceptance deadlines, and permanent student PRN generation.
- **Verification**: `scripts/test_admissions.ts` (8/8 tests passed), `scripts/playwright_e2e_test.ts` (Passed).

### Phase 2: Master Timetable & Smart Facilities
- Weekly timetable engine with theory vs lab batch partitioning (`BATCH_A1`, `BATCH_A2`).
- Smart Room IoT vacancy swapper with conflict guards preventing room double-booking.
- Emergency schedule shift propagation engine across department classes.
- Live iCal calendar sync feed (`webcal://`) compatible with Google Calendar and Outlook.
- **Verification**: `scripts/test_timetable.ts` (7/7 tests passed), `scripts/playwright_phase2_test.ts` (Passed).

### Phase 3: Financial Accounting, Installments & ERP Export
- 3-installment semester fee payment schedules with real-time settlement receipts.
- Need/merit scholarship waiver concession application and approval ledger crediting.
- Automated daily late fee penalty accrual (₹50/day) with administrative waiver controls.
- Single-click Tally Prime XML vouchers and SAP Daybook RFC/BAPI CSV accounting exports.
- **Verification**: `scripts/test_finance.ts` (20/20 tests passed), `scripts/playwright_phase3_test.ts` (Passed).

### Phase 4: Document Vault & Digitally Signed Certificates
- Instant PDF issuance for 6 certificate types (Bonafide, NOC, Character, Medium of Instruction, Fee Estimate, Course Completion).
- Tamper-proof cryptographic SHA-256 digital signature hashes and live verification QR seals.
- Central Document Vault with DigiLocker verification badges.
- **Verification**: `scripts/test_certificates.ts` (20/20 tests passed), `scripts/playwright_phase4_test.ts` (Passed).

### Phase 5: Campus Services & Facilities
- Master hostel room allocation matrix, roommate listings, and warden maintenance grievance desk.
- Weekly rotating nutritional mess menu with calories, and automated absence rebate deduction claims (₹150/day).
- Central library ILS & OPAC search engine, stock availability, and 14-day loan extension renewal triggers.
- Live campus bus GPS fleet telemetry with vehicle speeds, intermediate stops, and digital bus passes.
- **Verification**: `scripts/test_campus_services.ts` (18/18 tests passed), `scripts/playwright_phase5_test.ts` (Passed).

### Phase 6: Placement, ATS Resume Builder & Alumni Network
- Corporate recruitment drive management (Super Dream > 25 LPA, Dream, Tier 1) with automated branch and CGPA eligibility rules.
- Algorithmic ATS Resume Builder with real-time compatibility scoring (0-100) and clean printable layout.
- Global Alumni Directory with 1-on-1 mentorship session booking and video consultation room integration.
- Institutional placement command center for HODs and Administrators with candidate round advancement and offer issuance.
- **Verification**: `scripts/test_placement.ts` (14/14 tests passed), `scripts/playwright_phase6_test.ts` (Passed).

### Phase 7: Outcome-Based Education (OBE) & Continuous Accreditation Ledger (NEP 2020)
- Sub-question evaluation ledger (`obe_sub_questions`, `obe_student_submarks`) mapping continuous assessment questions to Course Outcomes ($CO_1$ to $CO_5$) and Bloom's Cognitive Levels (Remember, Understand, Apply, Analyze, Evaluate, Create).
- Continuous direct CO attainment calculation and Program Outcome ($PO_1$ to $PO_{12}$, $PSO_1$, $PSO_2$) projection via mathematical correlation matrix multiplication ($P_{\text{direct}} = C \times M_{\text{normalized}}$).
- Automated NBA Tier-I Criterion 3 and NAAC Criterion 2.6 self-assessment audit report with cryptographic SHA-256 evidence checksums.
- Directed Acyclic Graph (DAG) prerequisite dependency solver (`degree_pathway_prereqs`) with cycle detection, strict prerequisite blockers, and advisory corequisite alerts.
- Student "What-If" Course Simulator for interactive semester course planning with real-time prerequisite validation and credit-cap checks.
- APAAR Academic Bank of Credits (ABC) depository ledger (`abc_credit_ledger`) recording NPTEL/SWAYAM/Coursera external transfers with HOD/Dean verification.
- NEP 2020 Multi-Entry/Multi-Exit milestone tracker dynamically qualifying students for Certificate (40+ cr), Diploma (80+ cr), Bachelor's Degree (120+ cr), and Honors/Research (160 cr).
- **Backend Verification**: `scripts/test_obe.ts` (17/17 tests passed).
- **E2E Browser Verification**: `scripts/run_phase7_full_verification.ts` (Passed 100% across HOD and Student personas, screenshots saved: `obe_accreditation_verification.png`, `degree_pathway_student_verification.png`).

### Phase 8: Cryptographic Exam Vault & Knapsack Paper Synthesizer
- AES-256-GCM authenticated encryption question bank vault (`exam_question_bank`).
- Shamir's Secret Sharing ($k=3, n=5$) over Galois Field Prime GF(257) with Lagrange polynomial interpolation, preventing single-party compromise of high-stakes examination papers.
- Multi-objective dynamic programming Knapsack exam paper optimizer balancing total marks, syllabus module coverage, Bloom's taxonomy distribution, and target difficulty index.
- Zero-width steganographic Unicode watermark encoder (`\u200B`, `\u200C`, `\u200D`) and decoder uniquely binding question paper text to center codes and custodian IPs for forensic leak tracking.
- Center Superintendent secure decrypted print desk with quorum validation and audit logging (`exam_download_audit`).
- **Backend Verification**: `scripts/test_crypto_exam.ts` (16/16 tests passed).
- **E2E Browser Verification**: `scripts/run_phase8_full_verification.ts` (Passed 100% with Playwright COE/Admin flow).

### Phase 9: Multi-Signal Retention Sentinel & Faculty Workload Equilibrium
- Multi-channel campus telemetry signal ingestion (`sentinel_event_logs`) tracking LMS logins, hostel mess hall RFID dining swipes, fee payment delays, and biometric attendance.
- Exponential time-decay disengagement modeling ($R = 0.30 \cdot LMS + 0.30 \cdot Dining + 0.20 \cdot Fee + 0.20 \cdot Attendance$) detecting silent dropouts weeks before academic exams.
- Counselor triage radar with longitudinal student trajectory analysis and clinical case intervention logging (`sentinel_interventions`).
- Faculty workload equilibrium ledger (`faculty_workload_ledger`) with cognitive grading multipliers and real-time AICTE statutory cap burnout radar ($>48.0\text{ hrs/week}$).
- UGC/AICTE 7th Pay Commission PBAS Promotion & Tenure Dossier generator (`faculty_dossier_milestones`) with SHA-256 cryptographic verification seals.
- **Backend Verification**: `scripts/test_sentinel.ts` (17/17 tests passed).
- **E2E Browser Verification**: `scripts/run_phase9_full_verification.ts` (Passed 100% with Playwright Admin/Counselor flow, screenshot: `retention_sentinel_verification.png`).

### Phase 10: Student Welfare Micro-Grant & Campus Voucher Arbiter
- Alumni and institutional micro-aid escrow pools (`micro_aid_pools`) providing frictionless emergency financial relief for students in acute distress.
- 4-Hour Emergency Fast-Track Protocol: Instant automated auto-approval for meal insecurity ($\le ₹2,000$), issuing immediate closed-loop digital dining vouchers with zero committee wait.
- Closed-loop cryptographic campus digital vouchers (`campus_vouchers`) strictly restricted to approved vendor categories (`CAMPUS_DINING`, `BOOKSTORE`, `HEALTH_CENTER`).
- Web-based campus cashier POS register simulator with live QR/code verification, instant escrow debiting, and receipt generation.
- Anonymized donor transparency impact reports (`/api/welfare/donors/:poolId/impact`) detailing funds disbursed, turnaround turnaround SLA, and supported student rosters.
- **Backend Verification**: `scripts/test_welfare.ts` (16/16 tests passed).
- **E2E Browser Verification**: `scripts/run_phase10_full_verification.ts` (Passed 100% with Playwright Student & Merchant POS flows, screenshot: `welfare_voucher_verification.png`).
- **Master Verification**: `scripts/run_all_phases_master_test.ts` (Passed all 11 test suites sequentially with 100% success).

### Phase 11: Academic Assessments, In-Place Attendance & Verified Study Ecosystem
- **Faculty Assessment & Test Manager (`/api/tests`)**:
  - Simple, streamlined workflow for faculty to create unit tests (MCQ, Written Q&A, or Hybrid).
  - Configurable test duration, instructions, questions, options, and faculty model answers.
  - Interactive student testing portal (`/student/tests`) with live timer, question index navigator, and single-click submission.
- **Subject-Aware AI Grading Engine**:
  - Automatically identifies subject domain:
    - *Language / Humanities / English*: Enforces strict spelling, syntactic phrasing, and grammatical precision.
    - *Technical / Engineering / STEM*: Forgives minor typographical slips, focusing on mathematical rigor, asymptotic notation, logic, algorithms, and key concepts.
  - Evaluates student written answers against faculty model answers, returning numerical score and rubric-backed pedagogical feedback.
- **In-Place Attendance Editing & Session Resolution**:
  - Resolved duplicate submission 409 conflict (`ATTENDANCE_EXISTS`): faculty can re-inspect any recorded lecture session and submit updates seamlessly (`allowUpdate: true`).
  - Pre-populates existing student attendance states dynamically on the attendance marker interface.
- **AI Topic-Wise Unit Study Notes (`/api/study/notes`)**:
  - *Faculty Workflow*: Topic-wise note synthesis with syllabus grounding; options to save draft or publish to students; rate-limited to max 3 AI generations per day per unit.
  - *Student Workflow*: Strictly restricted to 1 AI generation per unit to prevent cost runaway; students can perform unlimited markdown editing on their personal notes afterwards.
  - *Hidden System Prompts*: Prompts run securely in server background without polluting client views.
- **Daily Practice Question Sets (10 Hard MCQs) (`/api/study/practice`)**:
  - Generates 1 daily practice quiz per unit for students (10 challenging MCQs with comprehensive step-by-step explanations).
  - All attempts, scores, and explanations are permanently saved in the student's review ledger.
- **Syllabus-Grounded Academic Doubt Tutor (`/api/study/doubts`)**:
  - Ingests unit syllabus topics to ground explanations in official coursework.
  - Strict guardrails: politely refuses non-academic or off-topic queries (movies, sports, pop culture, non-academic banter).
  - Client-side and server-side rate limit: maximum 3 doubts per minute per student.
- **HOD & Administrator Real-Time Analytics**:
  - Test Participation: Total enrolled, attempted count, average/highest/lowest scores, and explicit roster of students who **DID NOT attempt** the test (with names, PRN, email, and section).
  - Readership Analytics: Visualizes which students have opened and read the unit notes vs those who have not yet engaged.
- **Human-Crafted Tactile UI & Jargon Elimination**:
  - Purged all tech-centric developer jargon ("Cryptographic", "crypto", "phase badges") in favor of natural, high-craft institutional language.
  - Eliminated purple gradients, glossy blobs, bouncing animations, artificial emojis, and centered SaaS hero patterns.
  - Implemented 4-point tactile minimalism with calm dual-theme (Daylight and Nightfall) polarity.
- **Backend Verification**: `scripts/test_academic_assessments_and_notes.ts` (7/7 tests passed).
- **Master All-Phase Verification**: `scripts/run_all_phases_master_test.ts` (11/11 phases passed with 100% success).





