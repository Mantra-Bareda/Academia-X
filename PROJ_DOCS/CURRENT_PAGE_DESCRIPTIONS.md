# AcademiaX — Complete Page-by-Page UI/UX Architectural Inventory

This document provides an exhaustive, agent-readable structural and interactive description of every view, component, button, card, and interaction pattern currently implemented across AcademiaX.

---

## Part 1: Design System Baseline & User UX Directive

### A. The 20 Anti-Patterns to Eliminate
1. **Remove purple gradients**: No multi-color linear purple-to-pink or blue-to-magenta gradients anywhere.
2. **Fix AI glow / bloom**: Remove harsh radial glows, neon outer drop-shadows, and `box-shadow: 0 0 25px rgba(...)`.
3. **No glossy blobs**: Remove organic SVG backdrop blur blobs, floating iridescent circles, and glassmorphism milkiness.
4. **No gradient text**: All text must be solid, high-contrast, accessible typography (`#F1F5F9` dark / `#0F172A` light).
5. **No random emojis**: Replace decorative emojis with functional Lucide SVG icons.
6. **No pills above headlines**: Eliminate small capsule tags (`AICTE COMPLIANT`, `AI-CORE`, etc.) floating redundantly above `<h1>` and `<h2>`.
7. **Say what it does**: Replace abstract slogans ("Where Intelligence Meets Destiny") with explicit functional headers ("Student Semester Academic Record", "Hostel Allocation Matrix").
8. **No hype words**: Ban "cutting-edge", "revolutionary", "seamless", "next-gen", "ultra", "magic".
9. **Stop centering everything**: Left-align structured administrative data, forms, and cards. Use natural reading flow.
10. **One main button, not three**: Establish strict visual hierarchy with exactly 1 primary CTA per viewport, secondary actions styled as outline/ghost, and destructive actions as subtle muted red.
11. **No fake reviews / fake stats**: Remove vanity metric chips (`300ms response SLA`, `99.9% uptime`) that don't provide operational value.
12. **4-point grid**: Enforce strict spatial spacing using multiples of 4px (`gap-2` [8px], `gap-4` [16px], `gap-6` [24px], `p-4` [16px], `p-6` [24px]).
13. **Not every corner is a pill**: Constrain border radius to crisp, intentional tokens: `rounded-md` (6px) for badges/inputs, `rounded-lg` (8px) for buttons, `rounded-xl` (12px) for cards. Reserve `rounded-full` strictly for circular avatars and status dots.
14. **No Inter fonts**: Transition typography to crisp, distinguished fonts (e.g. `Plus Jakarta Sans` for body & headings, `Roboto Mono` / `JetBrains Mono` for tabular data, IDs, and financial figures).
15. **Ditch stat banners**: Eliminate decorative oversized metric banners across page tops. Replace with contextual, dense, inline summary cards.
16. **No tiny all-caps labels**: Replace uppercase micro-text (`TEXT-[10PX] UPPERCASE TRACKING-WIDER`) with sentence-case 12px or 13px labels for legibility.
17. **No icon box in every card**: Don't stick a rounded pastel square with an icon at the top of every card. Use semantic typography, badges, and clean tabular data instead of icon-spam.
18. **Each card should say something real**: Every card must display actionable, database-backed information, status indicators, and clear next steps.
19. **Give one thing worth looking at**: Establish a single dominant focal point per screen (e.g. live timetable grid, attendance alert progress, grade ledger, or arbiter queue).
20. **Stop the bouncing**: Eliminate jumpy spring hover effects, infinite bounce animations (`animate-bounce`, `animate-pulse`), and jarring transitions. Use subtle 150ms opacity/color transitions.

### B. Target Visual Style: Tactile Colored Minimalism & Soft Clay Evolution
- **Design Philosophy**: A hybrid of **colored minimalism**, **flat design craft**, and **claymorphism / soft UI evolution**.
  - Solid, clean surfaces with subtle, tactile inner/outer elevation.
  - Soft, matte depth instead of translucent glassy blur.
  - Generous readability and high WCAG AA/AAA contrast ratios.
- **Color Palette Requirements**:
  - **Zero eye fatigue in both Dark and Light themes**.
  - **Dark Mode**: Warm deep slate/basalt canvas (`#12161F`), primary card surface (`#19202C`), secondary card/popover (`#222B3A`), subtle border (`rgba(255, 255, 255, 0.08)` or `#2D3748`). Primary accent: Soothing Forest Sage (`#10B981` / `#34D399`), Refined Dusk Blue (`#3B82F6`), Muted Amber (`#F59E0B`), Calm Rose (`#F43F5E`).
  - **Light Mode**: Warm off-white/porcelain canvas (`#F8FAFC` or `#F7F8FA`), crisp white card surface (`#FFFFFF`), subtle border (`#E2E8F0`), soft clay elevation shadow (`0 2px 4px rgba(15, 23, 42, 0.03), 0 1px 2px rgba(15, 23, 42, 0.04)`). Deep ink typography (`#0F172A` primary, `#475569` secondary, `#94A3B8` muted).

---

## Part 2: Page-by-Page Detailed Inventory

### 1. Authentication & Entry
#### Page 1.1: Login Screen (`src/pages/auth/Login.tsx`)
- **Current Role**: Gateway authentication for all four institutional personas (`STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`).
- **Current Components**:
  - Top header with AcademiaX brand logo and theme switcher.
  - Left Hero Column: Pill tag "AICTE Compliance", headline "Institutional intelligence meets personalized learning", 3-metric banner (AICTE 75%, Bloom L1-L6, Response SLA <300ms).
  - Right Form Card: Email/Enrollment input, password field, "Remember me" checkbox, Forgot password link, Sign In primary button.
  - 1-Click Role Quick-Fill & Evaluation buttons: 4 cards for Student, Faculty, HOD, and Administrator with 1-click login action.
- **Pain Points**: Floating pill tag, marketing hype copy ("Institutional intelligence meets..."), vanity metric banner, bright green/cyan button borders.
- **Evolution Target**: Clear, functional university portal gateway. Crisp single card or left-right split explaining portal capabilities plainly. 1 primary sign-in button. Clean demo persona selector with distinct badges.

#### Page 1.2: Activate Account (`src/pages/auth/ActivateAccount.tsx`)
- **Current Role**: Token-based student/faculty account onboarding.
- **Current Components**: Token verification input, password setup, confirm password, activation button.
- **Evolution Target**: Minimalist, tactile 4-point grid form with clear password requirements and progress feedback.

#### Page 1.3: Forgot Password (`src/pages/auth/ForgotPassword.tsx`)
- **Current Role**: Password reset request with email verification token.
- **Current Components**: Email input, send reset link button, return to login link.
- **Evolution Target**: Clean, centered, distraction-free matte card.

---

### 2. Global Shell & Navigation
#### Page 2.1: Navigation Sidebar (`src/components/layout/Sidebar.tsx`)
- **Current Role**: Primary navigation rail dynamically rendering role-scoped links for Student (13 items), Faculty (4 items), HOD (5 items), and Administrator (10 items).
- **Current Components**: Brand badge at top, grouped navigation sections with category headings, icon + label buttons with active states, bottom user profile pill with avatar and logout button.
- **Pain Points**: Tiny all-caps category headers (`font-mono text-[10px] uppercase`), harsh green borders on active links (`border-[#76B900]/40`), icon box background highlights.
- **Evolution Target**: Tactile sidebar with soft clay active states, clear 13px sentence-case group labels, calm brand accents, and a refined user profile card.

#### Page 2.2: Top Header Bar (`src/components/layout/Header.tsx`)
- **Current Role**: Breadcrumbs, mobile hamburger toggle, Global AI Command Bar (Ctrl+K) trigger, Theme toggle, Notification bell, and Role switcher dropdown.
- **Current Components**: Breadcrumb path (`AcademiaX / Portal / Section`), Command Bar search trigger button, Sun/Moon theme toggle, Bell icon with unread badge, Role switcher button with colored badge.
- **Pain Points**: Pill-shaped command bar with bright cyan kbd badge, high-contrast borders in light mode.
- **Evolution Target**: Sleek 64px header, soft tactile search bar, elegant theme switcher with smooth transition, accessible role switcher menu.

#### Page 2.3: Global AI Command Bar (`src/components/ai/AICommandBar.tsx`)
- **Current Role**: Modal modal search dialog (Ctrl+K) for quick navigation, querying attendance, grades, and campus services.
- **Evolution Target**: Matte modal with soft backdrop, instant keyboard navigation, and categorized search results.

---

### 3. Student Portal Portals
#### Page 3.1: Academic Overview (`src/pages/student/StudentOverview.tsx`)
- **Current Role**: Home dashboard displaying student identity, attendance summary, pending coursework, next scheduled exam, enrolled courses, and grade card / fee receipt downloads.
- **Current Components**: Profile header card with 2 action buttons (Download Result PDF, Fee Receipt PDF), 3 metric summary cards (Attendance, Pending Coursework, Next Exam), enrolled course table with syllabus PDF links, recent doubts list.
- **Evolution Target**: Unified student academic cockpit. Single hero focal point on attendance health and upcoming academic milestones. Soft clay cards with generous breathing room.

#### Page 3.2: Attendance Telemetry (`src/pages/student/StudentAttendance.tsx`)
- **Current Role**: Real-time subject-by-subject lecture tracking against the AICTE 75% statutory requirement with medical leave margin calculator.
- **Current Components**: Aggregate attendance circular progress, subject breakdown cards with attended/conducted counts, medical certificate submission drawer, absence projection calculator.
- **Evolution Target**: Crisp data table with visual margin bars (how many classes can be safely missed or must be attended), clear status chips (Good Standing, At Risk, Critical), no neon badges.

#### Page 3.3: Enrolled Courses & Syllabus (`src/pages/student/StudentCourses.tsx`)
- **Current Role**: Course catalog with faculty instructors, unit-wise syllabus outlines, lecture credit hours, and textbook references.
- **Current Components**: Course cards grid, syllabus unit expansion accordions, downloadable lecture notes.
- **Evolution Target**: Clean card grid with course code, title, credits, instructor, and direct syllabus preview.

#### Page 3.4: Course Assignments (`src/pages/student/StudentAssignments.tsx`)
- **Current Role**: Assignment tracker with due dates, maximum marks, PDF problem attachments, and digital submission portal.
- **Current Components**: Filter tabs (All, Pending, Submitted, Evaluated), assignment cards, upload modal with file dropzone.
- **Evolution Target**: Functional assignment ledger with clear countdown status badges (Due in 2 days, Submitted, Graded), clean submission drawer.

#### Page 3.5: Exam Form & Hall Ticket (`src/pages/student/StudentExams.tsx`)
- **Current Role**: Semester exam registration, fee clearance check, examination schedule table, and official hall ticket download.
- **Current Components**: Registration status card, exam timetable table (Course, Date, Time, Room), download hall ticket button with fee prerequisite validator.
- **Evolution Target**: Clear status step indicator (Fee Clearance -> Course Registration -> Hall Ticket Generated). Clean tabular timetable with exam room directions.

#### Page 3.6: CIE Internal Marks & Results (`src/pages/student/StudentResults.tsx`)
- **Current Role**: Continuous Internal Evaluation (CIE) test marks, lab experiment rubrics, and semester GPA calculation.
- **Current Components**: CGPA / SGPA display, subject score cards, download grade card PDF.
- **Evolution Target**: Tactile transcript view with grade point averages, credit weighting, and printable official grade card preview.

#### Page 3.7: Fee Ledger & Installments (`src/pages/student/StudentFees.tsx`)
- **Current Role**: Financial ledger showing tuition, hostel, and mess dues, installment schedule, scholarship deductions, and payment gateway checkout.
- **Current Components**: Fee summary ribbon, installment breakdown table, payment checkout modal, fee receipt history.
- **Evolution Target**: High-trust financial ledger. Clear balance due hero card, installment payment milestones with due dates, 1-click Pay Installment button.

#### Page 3.8: Doubts & FAQ (`src/pages/student/StudentDoubts.tsx`)
- **Current Role**: Course discussion board where students post conceptual questions to faculty and peers.
- **Current Components**: Search bar, question submission modal, thread cards with faculty endorsements.
- **Evolution Target**: Clean discussion list with solved/unsolved filter, clean markdown formatting, and faculty answer callout.

#### Page 3.9: Document Vault & Online Certificates (`src/pages/student/DocumentVaultPortal.tsx`)
- **Current Role**: Instant issuance of Bonafide, NOC, Character, and Course Completion certificates with tamper-evident cryptographic QR verification.
- **Current Components**: Certificate request form, issued certificates grid with view/download/verify buttons, central document vault (marks cards, ID, admission letters).
- **Evolution Target**: Secure university vault interface. Split view: left certificate generator, right active certificates with QR preview modal.

#### Page 3.10: Campus Services & Living (`src/pages/student/CampusServicesPortal.tsx`)
- **Current Role**: Hostel room status, maintenance grievance ticketing, weekly mess dining menu with meal rebate calculator, library book reservation, and campus bus GPS radar.
- **Current Components**: Multi-tab interface (Hostel & Grievances, Mess Dining, Library ILS, Bus Radar).
- **Evolution Target**: Structured campus utility dashboard. Clear sub-navigation tabs, clean issue reporting form, tactile dining menu cards with today's meal highlighted.

#### Page 3.11: Career Placement & ATS Resume (`src/pages/student/PlacementPortal.tsx`)
- **Current Role**: Corporate placement drives, eligibility criteria verification, interactive ATS resume builder with real-time keyword scoring, and alumni mentorship scheduling.
- **Current Components**: Drive listings with application buttons, ATS resume editor with scoring gauge, alumni directory with 1-on-1 booking modals.
- **Evolution Target**: Professional career portal. Split-pane resume builder with live preview, clean recruitment drive cards with round status tracking.

#### Page 3.12: Degree Pathway & OBE Attainment (`src/pages/student/DegreePathwayPortal.tsx`)
- **Current Role**: Outcome-Based Education (OBE) student radar showing personal attainment across 12 Program Outcomes (POs) and degree requirement progress.
- **Current Components**: PO attainment radar chart, credit completion progress, course competency contributions, career pathway recommendations.
- **Evolution Target**: Visual academic progress hub. Interactive radar chart, clean PO achievement progress bars, and credit audit checklist.

#### Page 3.13: Emergency Welfare & Digital Voucher Wallet (`src/pages/student/StudentWelfarePortal.tsx`)
- **Current Role**: Student emergency relief application with 4-hour Fast-Track automated approval for meal insecurity ($\le ₹2,000$), closed-loop digital voucher wallet with QR code and transaction history.
- **Current Components**: Emergency relief application form with Fast-Track alert, digital vouchers grid with QR modal, redemption history log.
- **Evolution Target**: Dignified, calm emergency aid interface. Simple 1-screen application with instant feedback, tactile digital voucher wallet with clear vendor category badges and live balances.

---

### 4. Faculty Portal Portals
#### Page 4.1: Faculty Overview (`src/pages/faculty/FacultyOverview.tsx`)
- **Current Role**: Faculty cockpit showing assigned teaching courses, today's lecture schedule, quick attendance marking shortcut, and pending student evaluations.
- **Evolution Target**: Streamlined teaching workbench with today's class schedule, single primary "Log Attendance" CTA, and evaluation queue.

#### Page 4.2: Bloom's Matrix Question Builder (`src/pages/faculty/BloomMatrixBuilder.tsx`)
- **Current Role**: Examination question paper authoring tool mapping questions to Bloom's Taxonomy cognitive levels (L1 Remember through L6 Create) and Course Outcomes (COs).
- **Evolution Target**: Intuitive curriculum design interface with cognitive balance visualizer and question bank table.

#### Page 4.3: AI Rubric Evaluator (`src/pages/faculty/AssignmentEvaluator.tsx`)
- **Current Role**: Split-screen grading interface comparing student PDF submissions against grading rubrics with AI assistance and faculty override.
- **Evolution Target**: Distraction-free grading suite: left PDF viewer, right rubric scoring criteria with point sliders and feedback box.

#### Page 4.4: OBE & NBA/NAAC Accreditation Hub (`src/pages/faculty/OBEAccreditationPortal.tsx`)
- **Current Role**: Departmental CO-PO mapping matrix, direct/indirect attainment calculator, and continuous improvement action generator.
- **Evolution Target**: Professional accreditation workspace with interactive 12x6 CO-PO grid, attainment threshold sliders, and exportable compliance reports.

---

### 5. Head of Department (HOD) Portal
#### Page 5.1: HOD Intelligence & Risk Radar (`src/pages/hod/HODOverview.tsx`)
- **Current Role**: Department-wide monitoring of student academic risk, faculty syllabus pacing, exam key release requests, and facility grievance resolutions.
- **Evolution Target**: High-density executive command center. Clear departmental health metrics, interactive at-risk cohort radar, and urgent approval queues.

---

### 6. Administrator Portals
#### Page 6.1: Administrator Overview (`src/pages/admin/AdminOverview.tsx`)
- **Current Role**: Institutional health summary across admissions, fees collected, attendance averages, and quick administrative actions.
- **Evolution Target**: Clean institutional summary with key operational metrics and quick links to core administrative modules.

#### Page 6.2: Admissions & Student CRM (`src/pages/admin/AdmissionsPortal.tsx`)
- **Current Role**: Admissions pipeline with lead capture, multi-board normalized merit ranking, fee verification, and seat allotment.
- **Evolution Target**: Clean Kanban/table pipeline with applicant stages, merit score filters, and single primary "Allot Seat" action.

#### Page 6.3: Master Timetable & Smart Allocation (`src/pages/admin/TimetablePortal.tsx`)
- **Current Role**: Conflict-free classroom and lab scheduling grid with room allocation and faculty collision prevention.
- **Evolution Target**: Clear weekly schedule matrix with room/faculty conflict indicators, room swap modal, and calendar export.

#### Page 6.4: Financial Hub & Tally/SAP ERP (`src/pages/admin/FinanceHub.tsx`)
- **Current Role**: Institution-wide fee collections, installment tracking, scholarship concessions, automated late fees, and Tally Prime XML / SAP CSV export.
- **Evolution Target**: Enterprise accounting console with revenue metrics, overdue installment register, and one-click export actions.

#### Page 6.5: Certificate Registrar Portal (`src/pages/admin/CertificateRegistrarPortal.tsx`)
- **Current Role**: Registrar approval queue for student certificates, cryptographic signing, and public verification lookup.
- **Evolution Target**: High-trust registrar desk with pending approval queue, cryptographic key status, and instant signing actions.

#### Page 6.6: Campus Services Administration (`src/pages/admin/CampusServicesAdmin.tsx`)
- **Current Role**: Hostel occupancy matrix, maintenance grievance ticket management, mess dining menu editor, and bus route manager.
- **Evolution Target**: Facilities management center with block-level hostel occupancy, ticket triage board with SLA timers, and mess menu planner.

#### Page 6.7: Corporate Placement Administration (`src/pages/admin/PlacementAdmin.tsx`)
- **Current Role**: Campus placement drive coordinator, student eligibility filters, candidate round advancement, and offer letter dispatches.
- **Evolution Target**: Clean recruitment drive pipeline with applicant tracking table and candidate round advancement controls.

#### Page 6.8: Cryptographic Examination Paper Vault (`src/pages/admin/ExamVaultPortal.tsx`)
- **Current Role**: AES-256-GCM encrypted examination question papers with dual-custodian M-of-N key release (COE + HOD quorum), paper decryption, and watermarked printing.
- **Evolution Target**: High-security examination vault with custody quorum progress, tamper-evident audit log, and paper viewer.

#### Page 6.9: AI Academic Retention Sentinel (`src/pages/admin/RetentionSentinelPortal.tsx`)
- **Current Role**: At-risk student early warning engine with composite risk scoring, automated intervention dispatching, and academic workload stress calendar.
- **Evolution Target**: High-density retention cockpit with at-risk student triage list, risk factor breakdown (attendance, grades, LMS, fees), and workload stress calendar.

#### Page 6.10: Welfare Arbiter & Merchant POS (`src/pages/admin/WelfareArbiterPortal.tsx`)
- **Current Role**: Emergency micro-aid escrow pool management, 4-hour SLA triage queue, campus merchant cashier POS terminal for voucher redemption, and donor impact analytics.
- **Evolution Target**: Operational arbiter console with 4-hour SLA countdown timers, single-click adjudication, and live merchant POS checkout register with digital receipt generation.

---

### 7. Shared Portals
#### Page 7.1: AI Learning Studio (`src/pages/shared/AIStudio.tsx`)
- **Current Role**: Interactive study assistant with concept explanations, flashcards, and mock quiz generation.
- **Evolution Target**: Calm, focused study workspace with structured question prompting and clean readable notes.

---

### 8. Academic Assessment & Verified Study Ecosystem Pages

#### Page 8.1: Faculty Test & Quiz Manager (`src/pages/faculty/TestManager.tsx`)
- **Role**: Course-level assessment creation and live evaluation hub.
- **Key Capabilities**:
  - Create MCQ, Written, and Hybrid tests with custom time durations and instructions.
  - Multi-question editor with options, model answer keys, mark distributions, and explanations.
  - Test roster with active/draft badges, enrolled vs attempted metrics, and average scores.
  - Participation Analytics Modal: Displays attempted student roster with scores and feedback, and an explicit list of unattempted students with PRN, name, and section.
- **Visual Style**: Clean tabular ledger with tactile action buttons, structured question forms, and focused analytics drawer.

#### Page 8.2: Faculty Unit Notes & Question Bank Studio (`src/pages/faculty/FacultyStudyStudio.tsx`)
- **Role**: Unit syllabus viewer and textbook-grade study material authoring workspace.
- **Key Capabilities**:
  - Unit-by-unit syllabus and approved materials index.
  - AI Topic Notes Generator: Generates comprehensive, pedagogical markdown notes with exam tips.
  - Draft vs. Publish workflow (only 1 official teacher note per unit active at a time).
  - In-place Markdown Editor for real-time adjustments before publishing.
  - Readership Analytics Modal: Tracks which enrolled students have opened and read the unit notes vs students who have not yet accessed them.

#### Page 8.3: Student Test & Quiz Portal (`src/pages/student/StudentTestPortal.tsx`)
- **Role**: Active examination desk and historical score review ledger for students.
- **Key Capabilities**:
  - Active Tests list with course code, title, duration, question count, and maximum marks.
  - Focused Test-Taking Interface: Live countdown timer, question card with single-choice selection for MCQs, rich multiline textarea for written responses, and quick question jump pills.
  - Instant Submission Feedback: Instant MCQ scoring + Subject-Aware AI Evaluation of written answers (evaluating against faculty model answers with domain-specific criteria for Language vs STEM subjects).
  - Completed Test Ledger with percentage badges and question-by-question breakdown.

#### Page 8.4: Student Study Notes & Daily Practice Hub (`src/pages/student/StudentStudyHub.tsx`)
- **Role**: Official teacher notes reader, personal 1-time study notes generator/editor, and daily practice quiz runner.
- **Key Capabilities**:
  - Official Teacher Notes tab: Reads verified lecture notes published by course faculty.
  - Personal Unit Notes tab: 1-time generation per unit with hidden pedagogical system prompts; permanent in-place markdown editor allows students to add personal notes and revisions anytime.
  - Daily Practice Set (10 Hard MCQs): Generates 1 challenging 10-question practice set per unit per day. Instant grading with comprehensive explanations permanently logged in review history.
  - Syllabus-Grounded Doubt Tutor: Ingests subject curriculum, answers technical queries with syllabus grounding, and enforces a polite refusal filter on non-academic topics, protected by a 3 queries/minute rate limit.
