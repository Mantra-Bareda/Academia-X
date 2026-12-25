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
- **FR-8.3**: Resilient LLM backend service automatically toggling between live Gemini/OpenAI API calls and structured offline mock generators when API keys are unconfigured.

## 6. Non-Functional Requirements (NFR)
- **NFR-1 (Self-Contained Local Execution)**: Zero external database daemon requirement; runs immediately on Windows/Linux using embedded `better-sqlite3`.
- **NFR-2 (Performance & Latency)**: Page transitions <100ms; client-side SQLite queries <15ms; mock AI response latency <300ms (live LLM streaming <2.5s).
- **NFR-3 (Precision High-Tech Design)**: 100% adherence to Design 4 ("Estilo Deep Learning High-Tech"); strict dual-theme parity (Dark `#121417` default and Light `#F4F5F7`), pairing `Plus Jakarta Sans` with `Roboto Mono` tabular metrics.
- **NFR-4 (Reliability & Determinism)**: Zero dead buttons or broken links; all actions result in state mutations, modal dialogs, or API calls.
- **NFR-5 (Accessibility & Contrast)**: WCAG AA compliance (contrast ratio >= 4.5:1) across both Dark and Light themes.

## 7. Master Higher-Ed ERP Expansion Modules (Phases 1–10)

Following initial core scaffolding, AcademiaX was scaled with 110+ specialized capabilities across 10 operational modules:

### Module 9: Admissions & Student CRM (Phase 1)
- Multi-channel inquiry pipeline, brochure dispatch, and entrance merit score ranking (40% 12th + 60% JEE/Entrance).
- Quota seat matrix allocation, application fee collection gateway, and permanent student PRN issuance.

### Module 10: Timetable & Resource Allocation (Phase 2)
- Conflict-free timetable engine with lab batch partitioning (`BATCH_A1`, `BATCH_A2`).
- Smart Room IoT vacancy swapper with conflict prevention, emergency shift propagation, and live iCal calendar feed synchronization (`webcal://`).

### Module 11: Financial & Accounting Expansion (Phase 3)
- 3-installment semester fee payment schedules with real-time settlement receipts.
- Need/merit scholarship waiver concession ledger, automated ₹50/day late fee penalty accrual, and Tally Prime XML / SAP Daybook RFC exports.

### Module 12: Document Vault & Online Certificates (Phase 4)
- Instant digitally signed PDF generation for 6 certificate types (Bonafide, NOC, Character, Medium of Instruction, Fee Estimate, Course Completion).
- Cryptographic SHA-256 digital signature hashes and live verification QR seals with DigiLocker verified document vaulting.

### Module 13: Campus Services & Facilities (Phase 5)
- Hostel room allocation matrix with maintenance grievance tracking.
- Rotating nutritional mess menu with calories and automated absence rebate deduction claims (₹150/day).
- Central library ILS & OPAC search catalog with live inventory and loan renewals.
- Live campus bus GPS fleet tracking with route waypoints, vehicle telemetry, and digital bus passes.

### Module 14: Placement & Alumni Network (Phase 6)
- Tier-1, Dream, and Super Dream (> 25 LPA) recruitment drive management with branch/CGPA eligibility filters.
- Algorithmic ATS Resume Builder with real-time compatibility scorecards (0-100) and exportable layouts.
- Global Alumni Directory with 1-on-1 mentorship session booking and video consultation links.

### Module 15: Outcome-Based Education (OBE) & Degree Pathway DAG (Phase 7)
- Sub-question evaluation ledger mapping continuous assessment marks to Course Outcomes ($CO_1$ to $CO_5$) and Bloom's cognitive taxonomy.
- Continuous matrix calculation projecting direct Program Outcome attainments ($PO_1$ to $PO_{12}$, $PSO_1$, $PSO_2$) and automated NBA Tier-I/NAAC audit generation.
- Prerequisite Directed Acyclic Graph (DAG) dependency solver with cycle detection, "What-If" student course simulator, and APAAR Academic Bank of Credits (ABC) depository.

### Module 16: Cryptographic Exam Vault & Knapsack Paper Synthesizer (Phase 8)
- AES-256-GCM authenticated question bank vault preventing pre-examination leaks.
- Shamir's Secret Sharing ($k=3, n=5$) over Galois Field GF(257) with Lagrange polynomial key reconstruction across Dean, COE, and HOD custodians.
- Multi-objective dynamic programming Knapsack exam optimizer balancing marks, module coverage, Bloom's cognitive distribution, and difficulty index.
- Zero-width steganographic Unicode watermark tracking (`\u200B`, `\u200C`, `\u200D`) and Center Superintendent decrypted print desk with forensic audit logs.

### Module 17: Multi-Signal Retention Sentinel & Faculty Workload Equilibrium (Phase 9)
- Multi-channel telemetry ingestion (LMS logins, mess hall RFID swipes, attendance deficits, fee installment arrears) with exponential time-decay disengagement modeling ($R = 0.30 \cdot LMS + 0.30 \cdot Dining + 0.20 \cdot Fee + 0.20 \cdot Attendance$).
- Counselor triage radar with longitudinal student trajectory analysis and clinical case logs (`WELLNESS_CHECK`, `ACADEMIC_TUTORING`, `MEAL_INSECURITY_RELIEF`).
- Faculty cognitive workload ledger with grading multipliers and real-time AICTE statutory cap burnout radar ($>48.0\text{ h/wk}$).
- UGC/AICTE 7th Pay Commission PBAS Promotion & Tenure Dossier generator with cryptographic SHA-256 validation seals.

### Module 18: Student Welfare Micro-Grant & Campus Voucher Arbiter (Phase 10)
- Alumni and institutional micro-aid escrow pools providing dignified emergency financial lifelines.
- 4-Hour Emergency Fast-Track Protocol: Instant automated auto-approval for meal insecurity ($\le ₹2,000$), generating immediate digital dining vouchers with zero committee wait.
- Closed-loop digital campus vouchers locked to verified vendor categories (`CAMPUS_DINING`, `BOOKSTORE`, `HEALTH_CENTER`).
- Campus cashier POS register simulator with live code/QR verification, instant balance charging, and receipt generation.
- Anonymized donor transparency impact reports with average SLA turnaround times and supported student rosters.

### Module 19: Academic Assessment Engine, In-Place Attendance & Study Notes Ecosystem
- **Faculty Assessment Builder**: Simple procedure to orchestrate MCQ, Written Q&A, and Hybrid assessments with instructor model answers and customizable time limits.
- **Subject-Aware AI Written Answer Evaluator**: Tailored domain prompt routing where Language/Humanities subjects enforce grammatical and spelling precision, while Technical/STEM subjects focus on logic, concepts, and algorithms.
- **In-Place Attendance Editing**: Complete elimination of duplicate submission 409 errors; faculty can inspect and update session rosters at any time without creating conflicting records.
- **AI Topic-Wise Unit Study Notes**: Topic-aligned note generator with syllabus grounding, faculty draft/publish permissions (max 3 generations/day/unit), and student 1-time personal note generation with permanent in-place editing.
- **Daily 10-Question Hard Practice Question Sets**: 1 daily generation per unit delivering 10 challenging MCQs with comprehensive explanations permanently logged in the student's review ledger.
- **Syllabus-Grounded Academic Doubt Tutor**: Course syllabus context ingestion with strict anti-hallucination guardrails, polite refusal of non-academic topics, and a 3 queries/minute rate limit.
- **HOD & Administrator Test Participation & Readership Analytics**: Real-time identification of attempted vs unattempted student rosters with names, enrollment IDs, and performance analytics.

## 8. Success Metrics & Key Performance Indicators
- **Intervention Lead Time**: Reduce time to identify attendance shortages from 60 days (end of semester) to <24 hours.
- **Faculty Grading Velocity**: 60% reduction in assignment grading turnaround time via the split-screen rubric workbench.
- **Exam Question Quality**: 100% Bloom's taxonomy distribution compliance for internal question papers.
- **Student Doubt Resolution SLA**: 80% of common doubts resolved immediately via indexed course materials; remaining doubts answered by faculty within 24 hours.
