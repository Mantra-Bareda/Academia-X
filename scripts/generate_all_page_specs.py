import os

TARGET_DIR = r"d:\Master_Folder\academia-x\PROJ_DOCS\HERMES_UI_RESEARCH"
os.makedirs(TARGET_DIR, exist_ok=True)

PAGES_DATA = [
    {
        "filename": "page_01_auth_login.md",
        "title": "Page 01: Login & Authentication Gateway (Login.tsx)",
        "content": """# Page 01: Login & Authentication Gateway (`src/pages/auth/Login.tsx`)

## 1. What to Remove
- **Remove Floating Pill**: Eliminate `[ AICTE COMPLIANT ]` capsule badge floating above the title.
- **Remove Vanity Metric Banner**: Eliminate `AICTE Rule 75%`, `Bloom Matrix L1-L6`, and `<300ms SLA` stat tiles.
- **Remove Neon & Glowing Accents**: Deprecate all `#76B900` (neon lime) and `#00BFFF` (electric cyan) borders and texts.
- **Remove Marketing Hype**: Replace abstract slogans ("Institutional intelligence meets personalized learning") with explicit functional copy ("Department of Computer Science & Engineering - Institutional Gateway").

## 2. Dominant Focal Point ("One Thing Worth Looking At")
- **The Tactile Authentication Card**: A single, grounded soft-clay authentication container (`#19202C` dark / `#FFFFFF` light) on the right side of the split layout with clear visual affordances, high-contrast inputs, and a single primary CTA.

## 3. Layout & 4-Point Grid Structure
- **Container**: Max width `1152px` (`max-w-6xl`), centered with `space-6` (24px) padding.
- **Desktop Grid**: 12-column responsive layout (`gap-8` [32px]):
  - **Left Context Column** (5 columns): Department identity, accredited program list, and real-time system operational status badge.
  - **Right Form Column** (7 columns): The master login card (`p-6 sm:p-8` [24px-32px], `rounded-xl` [16px], `shadow-clay`).
- **Mobile Reflow**: Stacks vertically with the authentication form at the top, preserving rapid thumb access to inputs.

## 4. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `44px` (`h-11`), border radius `8px` (`rounded-md`), font `Plus Jakarta Sans 14px font-medium text-white`.
- **Text**: `Sign In to Portal` (with right-arrow icon `ArrowRight 16px`).
- **Focus Ring**: `focus:ring-2 focus:ring-[#3B82F6]/40 focus:outline-none`.
- **State**: Disabled opacity 0.6 with spinner during API authentication request.

## 5. Secondary Actions & Controls
- **1-Click Demo Personas**: 4 subdued persona selection tiles (`STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`) styled with `h-10 px-3 rounded-md border border-border bg-surface-secondary/50 hover:bg-surface-secondary text-xs font-medium`.
- **Form Utilities**: "Remember Session" checkbox, "Forgot Password?" ghost link in muted text (`text-text-muted hover:text-text-primary text-xs`).

## 6. Card Architecture & Data Grounding
- **Left Column Cards**: 3 compact feature panels highlighting:
  1. *Academic Records & Attendance*: Biometric session logging and mandatory statutory threshold monitoring.
  2. *Continuous Internal Evaluation*: Internal test mark registers and semester hall tickets.
  3. *Institutional Governance*: Curriculum management, campus housing, and student emergency aid.
- **Status Indicator**: Live green dot (`#10B981` 8px circle) with text: "Institutional services operational • Unified single sign-on".

## 7. Dual-Theme Calibration
- **Dark Mode**: Canvas `#12161F`, Form Card `#19202C`, Borders `rgba(255,255,255,0.08)`, Primary text `#F1F5F9`.
- **Light Mode**: Canvas `#F8FAFC` (soft alabaster), Form Card `#FFFFFF`, Borders `#E2E8F0`, Primary text `#0F172A`. Zero eye strain under fluorescent or low light.
"""
    },
    {
        "filename": "page_02_global_shell_navigation.md",
        "title": "Page 02: Global Shell & Navigation (Sidebar.tsx, Header.tsx, AppShell.tsx)",
        "content": """# Page 02: Global Shell & Navigation (`Sidebar.tsx`, `Header.tsx`, `AppShell.tsx`, `AICommandBar.tsx`)

## 1. What to Remove
- **Remove Tiny All-Caps Labels**: Replace `text-[10px] font-mono uppercase tracking-wider` with sentence-case `text-xs font-medium`.
- **Remove Acid Lime Active Highlights**: Deprecate `#76B900` borders and text across active menu items.
- **Remove Icon Box Wrappers**: Clean, semantic inline icons without colored square backgrounds.
- **Remove Bouncing Transitions**: Instant 150ms calm color transitions for hover and active states.

## 2. Dominant Focal Point
- **The Active Section Pillar**: The selected sidebar navigation item features a tactile pressed surface (`bg-surface-secondary`), high-contrast text (`text-text-primary`), and a distinct left indicator stroke (`border-l-[3px] border-l-[#3B82F6]`).

## 3. Layout & Dimensions
- **Sidebar**: Fixed width `256px` (`w-64`), height `100vh`, border-right `1px solid var(--color-border)`.
- **Header**: Fixed height `64px` (`h-16`), sticky `top-0`, z-index `30`, border-bottom `1px solid var(--color-border)`.
- **Main Viewport**: Desktop offset `lg:pl-64`, content maximum width `1280px` (`max-w-7xl`), horizontal padding `space-6` (24px).

## 4. Header Controls & Hierarchy
- **Left**: Mobile drawer toggle button (hidden on desktop) + hierarchical breadcrumb path (`AcademiaX / Portal / Section`).
- **Right**:
  1. *Global Search Trigger*: Subtle input button displaying `Ctrl+K` command shortcut badge.
  2. *Theme Toggle*: Tactile button with Sun/Moon icon (150ms smooth rotation transition).
  3. *Notification Bell*: Icon with subdued counter badge (`#F43F5E` 6px dot).
  4. *Role Switcher Dropdown*: Clean institutional role indicator (`STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`) with calm status tint.

## 5. Sidebar Navigation Structure
- **Header**: Institutional crest + AcademiaX logotype + current academic session chip.
- **Workspace Ribbon**: Displays active persona workspace with colored border.
- **Categorized Sections**: Grouped by operational workflow:
  - *Core Operations* (Overview, Attendance, Courses, Assignments, Exams, Results, Fees)
  - *Campus Living & Services* (Hostel & Mess, Document Vault, Placement Hub, Welfare Wallet)
- **User Profile Footer**: Bottom container displaying student/faculty avatar, full name, enrollment ID, and a clean "Sign Out" button.

## 6. AI Command Bar (`Ctrl+K`)
- **Backdrop**: Subtle darkened scrim (`rgba(0,0,0,0.5)`) without blur distortion.
- **Modal**: Centered `640px` (`max-w-2xl`) soft-clay card (`rounded-xl` [16px], `border border-border`).
- **Search Input**: Clean 48px input with left search icon, placeholder "Search courses, grades, forms, or actions...".
- **Keyboard Navigation**: Up/Down arrows to navigate, Enter to select, Esc to close.
"""
    },
    {
        "filename": "page_03_student_overview.md",
        "title": "Page 03: Student Academic Cockpit (StudentOverview.tsx)",
        "content": """# Page 03: Student Academic Cockpit (`src/pages/student/StudentOverview.tsx`)

## 1. What to Remove
- **Remove Vanity Counters**: No "AI Learning Velocity" or "Response SLA <300ms" chips.
- **Remove Cluttered Action Rows**: Reduce multiple competing green/cyan buttons down to 1 primary CTA and 2 secondary actions.
- **Remove Floating Stat Banners**: Replace full-width top banners with an integrated Academic Health hero card.

## 2. Dominant Focal Point
- **The Academic Health & Attendance Hero Card**: A prominent, single card at the top displaying current aggregate attendance (e.g. `78.4%`), status relative to the AICTE 75.0% statutory threshold, and exact lecture margin readout.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px` (`h-10`), font `Plus Jakarta Sans text-sm font-medium text-white`.
- **Text**: `View Timetable & Lectures` (or `Open Current Assignment`).
- **Location**: Hero card right-hand action column.

## 4. Subdued Secondary Actions
- **Download Result Grade Card**: Subdued outline button (`border border-border bg-transparent hover:bg-surface-secondary text-xs font-mono`).
- **Download Fee Receipt**: Subdued outline button (`border border-border bg-transparent hover:bg-surface-secondary text-xs font-mono`).

## 5. Content Layout (4-Point Grid)
- **Grid Layout**: 12-column responsive layout:
  - **Left Academic Overview** (8 columns):
    1. *Attendance Telemetry Bar*: Shows current % with statutory 75.0% marker notch.
    2. *Enrolled Course Ledger*: Clean table showing course code (`CS501`), course title, credits (`4`), instructor name, and direct syllabus PDF link.
  - **Right Alerts & Milestones** (4 columns):
    1. *Next Scheduled Examination*: Date, time, seating hall (`Hall 302`), and hall ticket readiness indicator.
    2. *Pending Coursework*: Due date countdown badges (`Due in 2 days`) with submit button.

## 6. Dual-Theme Styling
- **Dark Mode**: Cards in `#19202C`, table borders `rgba(255,255,255,0.08)`, text `#F1F5F9`.
- **Light Mode**: Cards in `#FFFFFF`, table borders `#E2E8F0`, text `#0F172A`, shadows `var(--shadow-clay)`.
"""
    },
    {
        "filename": "page_04_student_attendance.md",
        "title": "Page 04: Attendance Telemetry & Margin Calculator (StudentAttendance.tsx)",
        "content": """# Page 04: Attendance Telemetry & Margin Calculator (`src/pages/student/StudentAttendance.tsx`)

## 1. What to Remove
- **Remove Neon Gauge Rings**: Replace radioactive green circles with a clean, calibrated circular or horizontal progress bar.
- **Remove Pulsing Danger Alerts**: Replace flashing red animations with stable, high-contrast status tags.
- **Remove Tiny Micro Labels**: Standardize table column headers on `text-xs font-medium text-text-secondary`.

## 2. Dominant Focal Point
- **The AICTE 75.0% Statutory Margin Telemetry Card**:
  - Displays aggregate attendance with high-contrast numerical readout (`78.4%`).
  - Displays mathematical margin: "+4 lectures above 75% threshold (You can safely miss 2 classes without penalty)" or "-3 lectures below threshold (Must attend next 6 consecutive classes to restore eligibility)".

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px`, border radius `8px`.
- **Text**: `Submit Medical Leave / Exemption Request`.
- **Location**: Top-right header of the attendance panel.

## 4. Subject Attendance Data Table
- **Columns**:
  1. *Course Code & Title*: `CS501 - Deep Learning & Neural Architectures`
  2. *Faculty Instructor*: `Dr. Radhika Nair`
  3. *Lectures Attended / Conducted*: `36 / 42` (set in `Roboto Mono`)
  4. *Current Attendance %*: `85.7%` (set in `Roboto Mono font-bold`)
  5. *Eligibility Status*: Status chip (`Good Standing` in Forest Sage `#10B981`, `Caution` in Amber `#F59E0B`, `Critical` in Rose `#F43F5E`)
  6. *Action*: Inline link `View Session Logs`.

## 5. Absence Simulation Drawer
- Modal/drawer enabling students to project future attendance by selecting projected absences across specific courses to verify that they remain safely above the 75% floor.
"""
    },
    {
        "filename": "page_05_student_courses_assignments.md",
        "title": "Page 05: Enrolled Courses & Coursework Assignments (StudentCourses.tsx, StudentAssignments.tsx)",
        "content": """# Page 05: Enrolled Courses & Coursework Assignments (`StudentCourses.tsx`, `StudentAssignments.tsx`)

## 1. What to Remove
- **Remove Decorative Pastel Icon Boxes**: No pastel rounded squares at the top of each course card.
- **Remove Vague Progress Meters**: Replace generic progress percentages with real counts (`3 of 5 Units Completed`).
- **Remove Unpaginated Long Lists**: Implement clean category tabs (`All`, `Pending Submission`, `Evaluated`).

## 2. Dominant Focal Point
- **The Active Coursework Priority Ledger**: Displays upcoming assignments ordered chronologically by due date with strict countdown timers (`Due in 36 hours`).

## 3. Course Catalog Cards (`StudentCourses.tsx`)
- **Card Structure**: 3-column grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`):
  - *Header*: Course code badge (`CS501`) + Credits pill (`4 Credits`).
  - *Title*: Full course name (`Deep Learning & Neural Architectures`).
  - *Faculty*: Instructor name with avatar and office hours.
  - *Syllabus Progress*: Visual bar showing completed units.
  - *Primary Action*: `Download Official Syllabus (PDF)`.

## 4. Coursework Assignment Desk (`StudentAssignments.tsx`)
- **Table / Card List**:
  - Assignment Title & Brief.
  - Course Code & Max Marks (`25 Marks`).
  - Submission Status Badge: `PENDING` (Amber), `SUBMITTED` (Blue), `GRADED` (Sage `#10B981`).
  - Single Primary Action: `Submit Assignment (PDF)` opening the secure upload dropzone.
"""
    },
    {
        "filename": "page_06_student_exams_results.md",
        "title": "Page 06: Exam Registration, Hall Tickets & CIE Results (StudentExams.tsx, StudentResults.tsx)",
        "content": """# Page 06: Exam Registration, Hall Tickets & CIE Results (`StudentExams.tsx`, `StudentResults.tsx`)

## 1. What to Remove
- **Remove Multiple Conflicting Download Buttons**: Exactly 1 primary CTA to download the verified Hall Ticket.
- **Remove Floating Status Pills**: Integrated status step indicator showing clearance requirements.

## 2. Dominant Focal Point: Hall Ticket Readiness Pipeline
- **Step Indicator**:
  1. *Fee Clearance*: Checked (No dues outstanding).
  2. *Attendance Eligibility*: Checked (Aggregate >= 75.0%).
  3. *Exam Form Registered*: Checked (All 5 courses enrolled).
  4. *Hall Ticket Generated*: Ready for download.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `44px`, font `Plus Jakarta Sans font-medium text-white`.
- **Text**: `Download Official Hall Ticket (PDF)`.
- **Prerequisite Validation**: If attendance <75% or fees overdue, the button is disabled with an explanatory tooltip and a link to the fee payment or medical condonation desk.

## 4. Examination Timetable Grid
- **Columns**: Date, Day, Time Window, Course Code, Subject Title, Seating Hall, Seat Number, Instructions.
- **Typography**: Dates and timings formatted in `Roboto Mono` for unambiguous reading.

## 5. Continuous Internal Evaluation (CIE) Ledger (`StudentResults.tsx`)
- **Summary Header**: Current Semester SGPA (`8.72`) and Cumulative CGPA (`8.65`).
- **Score Table**: Breakdown across CIE-1 (20), CIE-2 (20), Lab Practicals (25), Course Assignment (15), Total CIE (80).
- **Secondary Action**: `Download Official Grade Card (PDF)` compiled from database.
"""
    },
    {
        "filename": "page_07_student_fees.md",
        "title": "Page 07: Fee Ledger, Installments & Scholarships (StudentFees.tsx)",
        "content": """# Page 07: Fee Ledger, Installments & Scholarships (`src/pages/student/StudentFees.tsx`)

## 1. What to Remove
- **Remove Generic SaaS Invoice Tropes**: No vague subscription copy ("Pro Plan", "Annual Billing").
- **Remove Multiple Pay Buttons**: Exactly 1 primary CTA to settle the next upcoming installment.
- **Remove Hidden Fines**: Explicit display of automated late fee calculations and due dates.

## 2. Dominant Focal Point
- **The Outstanding Balance & Milestone Installment Card**:
  - Displays total semester fee (`₹95,000`), total paid (`₹47,500`), and next milestone due (`₹23,750 Due Dec 15, 2026`).
  - Visual installment progress tracker showing installments 1, 2, and 3.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `44px`, border radius `8px`.
- **Text**: `Pay Installment 2 (₹23,750)` with lock icon.
- **Location**: Prominently pinned to the top-right of the fee summary card.

## 4. Installment Milestones Table
- **Columns**: Installment #, Due Date, Principal Amount, Concession / Scholarship, Late Fee Surcharge, Total Payable, Status (`PAID`, `UPCOMING`, `OVERDUE`).
- **Typography**: All financial numbers rendered in `Roboto Mono font-medium` with Indian Rupee (`₹`) symbol.

## 5. Secondary Actions
- **Apply for Scholarship Waiver**: Subdued button opening the concession application modal (Merit, Sports, Socio-economic).
- **Download Fee Receipts**: Subdued table row actions downloading official digitally signed PDF receipts.
"""
    },
    {
        "filename": "page_08_student_doubts.md",
        "title": "Page 08: Academic Doubts & Faculty QA Forum (StudentDoubts.tsx)",
        "content": """# Page 08: Academic Doubts & Faculty QA Forum (`src/pages/student/StudentDoubts.tsx`)

## 1. What to Remove
- **Remove Neon Chat Bubbles**: Clean, structured thread cards instead of consumer messaging bubbles.
- **Remove AI Sparkle Overlays**: Generative summaries clearly labeled as automated reference notes, distinct from verified faculty answers.

## 2. Dominant Focal Point
- **The Question Stream**: A clean, single-column feed of conceptual course questions, searchable by subject and topic tags.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px`, text `Ask a Question`.
- **Location**: Top-right header of the discussion feed.

## 4. Question Submission Modal
- Course dropdown selector.
- Topic title input.
- Markdown question description area with code snippet formatting.
- File attachment dropzone for diagrams/equations.

## 5. Thread Card Structure
- Student/Faculty avatar with verified instructor badge.
- Timestamp and course tag (`CS501`).
- Question text in readable `Plus Jakarta Sans`.
- Faculty Verified Answer callout container (`border-l-4 border-[#10B981] bg-surface-secondary/40`).
"""
    },
    {
        "filename": "page_09_student_document_vault.md",
        "title": "Page 09: Document Vault & Instant Certificates (DocumentVaultPortal.tsx)",
        "content": """# Page 09: Document Vault & Instant Certificates (`src/pages/student/DocumentVaultPortal.tsx`)

## 1. What to Remove
- **Remove Fake Digital Seals**: Replace cartoonish gold badge graphics with authentic cryptographic proof readouts (HMAC-SHA256 signatures).
- **Remove Multiple Competing Request CTAs**: Unified certificate request drawer.

## 2. Dominant Focal Point
- **The Certificate Generation & Issuance Station**: Quick request panel for:
  - *Bonafide Certificate* (For bank loans, passport, transit pass).
  - *No Objection Certificate (NOC)* (For internships, conferences).
  - *Character Certificate* (For scholarship and job applications).
  - *Course Completion Certificate*.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px`, text `Request Certificate`.

## 4. Active Issued Certificates Ledger
- **Columns**: Certificate Type, Reference Number (`CERT-BON-2026-091`), Issue Date, Digital Signature Proof, QR Verification Code, Actions (`View PDF`, `Download PDF`, `Verify Publicly`).
- **QR Modal**: Generates high-contrast QR code linking directly to public verification URL `/api/certificates/verify/:ref`.

## 5. Central Document Vault Section
- Secure repository storing matriculation mark sheets, entrance score cards, transfer certificates, and category affidavits with upload/preview actions.
"""
    },
    {
        "filename": "page_10_student_campus_living.md",
        "title": "Page 10: Campus Living, Mess Dining & Fleet Radar (CampusServicesPortal.tsx)",
        "content": """# Page 10: Campus Living, Mess Dining & Fleet Radar (`src/pages/student/CampusServicesPortal.tsx`)

## 1. What to Remove
- **Remove 4 Levels of Deep Tab Nesting**: Clean flat horizontal sub-navigation:
  1. `Hostel Residency & Grievances`
  2. `Mess Dining & Rebates`
  3. `Library ILS Catalog`
  4. `Campus Transit GPS Radar`
- **Remove Bouncing Bus Icons**: Calibrated route map with clean checkpoint nodes.

## 2. Dominant Focal Point per Tab
- **Mess Dining Tab**: Today's active meal card (Breakfast, Lunch, Snacks, Dinner) with calories, dietary tags, and single primary CTA `Apply for Mess Absence Rebate`.
- **Hostel Tab**: Room inventory status (`Block A, Room 304, Bed 2`) with grievance ticket submission button.
- **Library Tab**: OPAC book search with real-time shelf status (`Available on Shelf 4B`).
- **Transport Tab**: Bus Route timetable with live simulated stop checkpoints and estimated arrival time.

## 3. Mess Rebate Engine
- Form allowing resident students to log leaves >= 3 days in advance with automatic deduction from next month's dining fee challan.
"""
    },
    {
        "filename": "page_11_student_career_placement.md",
        "title": "Page 11: Career Placement Drives & ATS Resume Builder (PlacementPortal.tsx)",
        "content": """# Page 11: Career Placement Drives & ATS Resume Builder (`src/pages/student/PlacementPortal.tsx`)

## 1. What to Remove
- **Remove Cluttered Multi-Column Lists**: Split screen interface: Left active drives, Right interactive ATS resume builder.
- **Remove Flashing Round Badges**: Clean step pipeline (`Registered -> Assessment -> Technical -> HR -> Offer`).

## 2. Dominant Focal Point
- **Active Corporate Recruitment Drives**:
  - Cards showing Company Name, Role, CTC Package (`18.5 LPA`), Minimum CGPA (`7.50`), and Current Application Status.
  - Primary CTA: `Apply for Drive` (validated against student's SQLite CGPA and backlog count).

## 3. Interactive ATS Resume Builder
- Form fields for Summary, Skills, Projects, Experience, and Education.
- Real-time ATS Compatibility Gauge (`Score: 92/100`) analyzing technical keyword density.
- Primary Action: `Download ATS-Compliant PDF`.

## 4. Alumni Mentorship Directory
- Roster of verified engineering alumni working at leading technology companies.
- 1-on-1 scheduling calendar modal with date and topic selection.
"""
    },
    {
        "filename": "page_12_student_degree_pathway_obe.md",
        "title": "Page 12: Degree Pathway & OBE Attainment Radar (DegreePathwayPortal.tsx)",
        "content": """# Page 12: Degree Pathway & OBE Attainment Radar (`src/pages/student/DegreePathwayPortal.tsx`)

## 1. What to Remove
- **Remove Unreadable Overlapping Radar Charts**: Clean 12-outcome attainment bar cards alongside the master radar chart.
- **Remove Vague Competency Scores**: Clear mapping showing which courses contributed to each Program Outcome (PO 1 through PO 12).

## 2. Dominant Focal Point
- **The 12 Program Outcome Attainment Grid**:
  - Visual attainment levels (Target: 70%, Current: `76.2%`).
  - PO-1: Engineering Knowledge
  - PO-2: Problem Analysis
  - PO-3: Design & Development of Solutions
  - PO-4: Conduct Investigations of Complex Problems
  - PO-5: Modern Tool Usage

## 3. Degree Audit Checklist
- Total Degree Credits Required: `160 Credits`.
- Credits Earned to Date: `98 Credits`.
- Remaining Breakdown: 32 Core Credits, 16 Professional Electives, 8 Open Electives, 6 Capstone Project.
"""
    },
    {
        "filename": "page_13_student_welfare_voucher_wallet.md",
        "title": "Page 13: Student Welfare & Digital Voucher Wallet (StudentWelfarePortal.tsx)",
        "content": """# Page 13: Student Welfare & Digital Voucher Wallet (`src/pages/student/StudentWelfarePortal.tsx`)

## 1. What to Remove
- **Remove Clinical Charity Language**: Dignified, respectful emergency assistance framing.
- **Remove Overly Complex Multi-Step Applications**: Streamlined 1-screen emergency grant application.

## 2. Dominant Focal Point
- **The Emergency Micro-Aid Application & Fast-Track Protocol**:
  - Purpose: Immediate relief for meal insecurity, urgent medicine, essential textbooks, or transit emergency.
  - Fast-Track Notice: Requests for Meal Insecurity <= ₹2,000 receive instant digital dining vouchers within 4 hours.
  - Single Primary CTA: `Submit Emergency Request`.

## 3. Digital Voucher Wallet
- **Closed-Loop Voucher Cards**:
  - Voucher Code: `AX-MEAL-8F92A1`
  - Approved Amount & Remaining Balance: `₹1,200 / ₹1,200` (in `Roboto Mono font-bold`)
  - Vendor Category: `CAMPUS_DINING` (Locked to campus cafeterias)
  - Expiry Date: `Valid for 14 Days`
  - Action: `Show Merchant QR Code` opening full-screen payment token modal.

## 4. Transaction & Redemption Ledger
- Itemized record showing exact dates, campus merchants, and amounts debited.
"""
    },
    {
        "filename": "page_14_faculty_overview_attendance.md",
        "title": "Page 14: Faculty Workbench & Lecture Attendance (FacultyOverview.tsx)",
        "content": """# Page 14: Faculty Workbench & Lecture Attendance (`src/pages/faculty/FacultyOverview.tsx`)

## 1. What to Remove
- **Remove Redundant Widgets**: Deprecate vanity counter cards that do not link to daily teaching workflows.
- **Remove Slow Individual Checkbox Toggles**: Rapid roll call entry drawer with keyboard shortcuts.

## 2. Dominant Focal Point
- **Today's Teaching Schedule**:
  - Displays today's lectures, slot timings, room allocations (`LH-302`), and batch partitions (`Batch A1`).
  - Single Primary CTA: `Log Lecture Attendance`.

## 3. Rapid Attendance Marker Drawer
- **Header**: Course Code, Section, Date, Conducted Lecture Count.
- **Bulk Action**: `Mark All Present` (1 click).
- **Student Roster**: Compact row list with student avatar, roll number, name, current percentage, and instant Present/Absent toggle button.
- **Commit CTA**: `Save & Commit Attendance Record` (instantly updates SQLite database and recalculates student eligibility margins).

## 4. Pending Evaluation Task Queue
- List of submitted student assignments and laboratory journals awaiting grading with deadline countdowns.
"""
    },
    {
        "filename": "page_15_faculty_bloom_matrix_evaluator.md",
        "title": "Page 15: Bloom's Matrix Builder & Rubric Evaluator (BloomMatrixBuilder.tsx, AssignmentEvaluator.tsx)",
        "content": """# Page 15: Bloom's Matrix Builder & Rubric Evaluator (`BloomMatrixBuilder.tsx`, `AssignmentEvaluator.tsx`)

## 1. What to Remove
- **Remove Cluttered Tabular Overlays**: Distraction-free two-pane grading suite.
- **Remove AI Sparkle Badges**: Clearly delineate AI-generated rubric suggestions from faculty-finalized criteria.

## 2. Bloom's Matrix Question Builder (`BloomMatrixBuilder.tsx`)
- **Focal Point**: The Cognitive Balance Distribution Table:
  - Questions mapped across Bloom's 6 levels: L1 Remember, L2 Understand, L3 Apply, L4 Analyze, L5 Evaluate, L6 Create.
  - Course Outcome (CO) tags for each question.
  - Difficulty weighting visualizer ensuring balanced assessment.
  - Primary CTA: `Save & Author Question Paper`.

## 3. Split-Screen Rubric Evaluator (`AssignmentEvaluator.tsx`)
- **Left Pane (60%)**: High-fidelity student PDF submission viewer with zoom and page controls.
- **Right Pane (40%)**: Structured grading rubrics with point sliders (`Problem Formulation: 5/5`, `Implementation: 8/10`, `Analysis: 5/5`), feedback text box, and single primary CTA `Commit Grade & Publish to Student`.
"""
    },
    {
        "filename": "page_16_faculty_obe_accreditation.md",
        "title": "Page 16: OBE & NBA/NAAC Accreditation Hub (OBEAccreditationPortal.tsx)",
        "content": """# Page 16: OBE & NBA/NAAC Accreditation Hub (`src/pages/faculty/OBEAccreditationPortal.tsx`)

## 1. What to Remove
- **Remove Manual Calculation Spreadsheets**: Automated attainment calculator replacing error-prone offline Excel templates.
- **Remove Cluttered Multi-Color Grids**: Clean monochrome grid with subtle green tints for met targets and amber for gaps.

## 2. Dominant Focal Point
- **The 12x6 Course Outcome to Program Outcome Attainment Matrix**:
  - Interactive grid mapping course outcomes (CO1 - CO6) to engineering program outcomes (PO1 - PO12).
  - Cell values represent correlation strength (1: Low, 2: Medium, 3: High).

## 3. Attainment Calculator Engine
- Calculates Direct Attainment (80% weight from Internal CIE and External SEE) + Indirect Attainment (20% weight from student course exit surveys).
- Program Target Threshold: `2.0 / 3.0` (66.7%).
- Single Primary CTA: `Run Attainment Computation`.

## 4. Continuous Improvement Action Plan
- Highlights underperforming program outcomes (e.g., PO-4 Research Investigations) and auto-generates pedagogical remediation recommendations for NBA accreditation self-assessment reports (SAR).
"""
    },
    {
        "filename": "page_17_hod_intelligence_risk_radar.md",
        "title": "Page 17: HOD Intelligence Hub & Retention Risk Radar (HODOverview.tsx)",
        "content": """# Page 17: HOD Intelligence Hub & Retention Risk Radar (`src/pages/hod/HODOverview.tsx`)

## 1. What to Remove
- **Remove Cluttered Unactionable Widgets**: High-density executive command center focused exclusively on departmental health, student risk, and urgent approvals.

## 2. Dominant Focal Point
- **The Departmental At-Risk Student Triage Radar**:
  - Ranks students by composite academic risk score.
  - Multi-signal factors: Attendance shortfall (<75%), failing CIE marks (<40%), missing coursework submissions, and overdue fee milestones.
  - Primary Action per row: `Dispatch Counselor Intervention` or `Schedule HOD Academic Review`.

## 3. Urgent HOD Approvals Queue
- Faculty syllabus pace adjustments.
- Student medical leave and condonation approvals.
- Cryptographic examination paper dual-custodian key release requests.

## 4. Faculty Teaching Load & Burnout Tracker
- Displays weekly lecture/lab teaching hours per professor, ensuring compliance with UGC/AICTE norms.
"""
    },
    {
        "filename": "page_18_admin_overview_admissions.md",
        "title": "Page 18: Administrator Overview & Admissions CRM (AdminOverview.tsx, AdmissionsPortal.tsx)",
        "content": """# Page 18: Administrator Overview & Admissions CRM (`AdminOverview.tsx`, `AdmissionsPortal.tsx`)

## 1. What to Remove
- **Remove Disconnected Funnel Charts**: Clean, unified applicant pipeline stage view.
- **Remove Unnormalized Raw Scores**: Automated multi-board normalization engine.

## 2. Dominant Focal Point: The Admissions Pipeline
- **Pipeline Stages**:
  `Inquiry Received (240) -> Application Submitted (180) -> Merit Ranked (150) -> Provisional Seat Offered (90) -> Enrolled PRN (78)`

## 3. Dynamic Merit List & Ranking Table
- **Columns**: Merit Rank, Applicant Name, Application ID, Category (General, OBC, SC, ST, EWS), Normalization Score (10th/12th + Entrance Percentile), Composite Rank, Seat Status.
- **Single Primary CTA per row**: `Allot Provisional Seat`.

## 4. Verification & Enrollment Desk
- KYC and affidavit review drawer with one-click `Verify & Generate Permanent Registration Number (PRN)`.
"""
    },
    {
        "filename": "page_19_admin_timetable_facilities.md",
        "title": "Page 19: Master Timetable & Conflict-Free Facilities (TimetablePortal.tsx)",
        "content": """# Page 19: Master Timetable & Conflict-Free Facilities (`src/pages/admin/TimetablePortal.tsx`)

## 1. What to Remove
- **Remove Static Image Schedules**: Fully interactive weekly scheduling matrix.
- **Remove Manual Conflict Checking**: Automated collision engine alerting in real-time.

## 2. Dominant Focal Point
- **The Weekly Master Timetable Matrix**:
  - Horizontal axis: Days of week (Monday through Saturday).
  - Vertical axis: Time periods (09:00 to 17:00).
  - Slots display Course Code, Faculty Name, Classroom/Lab ID, and Batch.

## 3. Conflict Guard System
- Real-time detection of:
  - Faculty double-booking (Same professor assigned to two classes simultaneously).
  - Room double-booking (Two courses assigned to the same hall).
  - Capacity violations (Class size > Room seating capacity).

## 4. Primary Actions
- `Resolve Room Conflict` (Side-by-side room swapper modal).
- `Export Master iCalendar (.ics)` for Outlook / Google Calendar synchronization.
"""
    },
    {
        "filename": "page_20_admin_finance_hub_erp.md",
        "title": "Page 20: Financial Hub & Tally/SAP ERP Export (FinanceHub.tsx)",
        "content": """# Page 20: Financial Hub & Tally/SAP ERP Export (`src/pages/admin/FinanceHub.tsx`)

## 1. What to Remove
- **Remove Manual Reconciliation Spreadsheets**: Automated ledger synchronization with Tally Prime and SAP ERP.
- **Remove Disorganized Late Fee Tables**: Transparent chronological installment schedules.

## 2. Dominant Focal Point
- **The Institutional Fee Revenue & Ledger Console**:
  - Total Annual Budgeted Fees: `₹14.25 Crores`
  - Total Fees Realized to Date: `₹11.80 Crores`
  - Overdue Receivables: `₹2.45 Crores`
  - Automated Late Fee Surcharges: `₹8.50 Lakhs`

## 3. Primary CTAs (Enterprise Exports)
- `Export Tally Prime XML Ledger`: Generates validated XML file formatted for Tally Prime accounting import.
- `Export SAP Daybook CSV`: Generates SAP-compliant transaction daybook format.

## 4. Student Installment & Concession Management
- Filterable register of all students with overdue installments.
- One-click dispatch of formal fee notices via email and SMS.
- Scholarship concession approval desk.
"""
    },
    {
        "filename": "page_21_admin_certificate_registrar.md",
        "title": "Page 21: Certificate Registrar & Cryptographic Authority (CertificateRegistrarPortal.tsx)",
        "content": """# Page 21: Certificate Registrar & Cryptographic Authority (`src/pages/admin/CertificateRegistrarPortal.tsx`)

## 1. What to Remove
- **Remove Unsigned Paper Certificates**: 100% digital, cryptographic issuance with tamper-evident SHA-256 signatures and QR verification.

## 2. Dominant Focal Point
- **The Registrar Approval & Digital Signing Queue**:
  - Displays pending student certificate requests.
  - Single Primary CTA: `Digitally Sign & Approve Certificate`.

## 3. Certificate Details & Public Registry
- Institutional Signing Key Status (`Active / Secure`).
- Public verification lookup allowing third-party employers and foreign universities to verify certificates via reference ID or QR code.
"""
    },
    {
        "filename": "page_22_admin_exam_vault_crypto.md",
        "title": "Page 22: Cryptographic Examination Paper Vault (ExamVaultPortal.tsx)",
        "content": """# Page 22: Cryptographic Examination Paper Vault (`src/pages/admin/ExamVaultPortal.tsx`)

## 1. What to Remove
- **Remove Unencrypted Paper Storage**: Full AES-256-GCM encryption with immutable SHA-256 paper fingerprints.
- **Remove Single-Person Access**: Dual-custodian M-of-N key quorum requirement.

## 2. Dominant Focal Point
- **The Dual-Custodian Quorum Progress Console**:
  - Requires simultaneous authorization from both the **Controller of Examinations (COE)** and the **Department Head (HOD)**.
  - Visual Quorum Progress Bar: `[ Key 1: COE Approved ] [ Key 2: Pending HOD ]`.

## 3. Decryption & Printing Station
- Once the dual-key quorum is satisfied:
  - Primary CTA: `Decrypt Examination Paper for Secure Print`.
  - Dynamic Security Watermarking: Prints paper with authorized officer's name, timestamp, and machine IP address across every page.
  - Immutable Audit Trail: Logs every print and decryption event with cryptographic proof.
"""
    },
    {
        "filename": "page_23_admin_retention_sentinel.md",
        "title": "Page 23: Retention Sentinel & Academic Workload Stress (RetentionSentinelPortal.tsx)",
        "content": """# Page 23: Retention Sentinel & Academic Workload Stress (`src/pages/admin/RetentionSentinelPortal.tsx`)

## 1. What to Remove
- **Remove Lagging Failure Indicators**: Replaces end-of-semester failure reporting with proactive, early-warning signals during week 4 through week 8.

## 2. Dominant Focal Point
- **The Academic Workload Stress Calendar**:
  - Calendar heatmap visualizing assignment submission deadlines, mid-term tests, and laboratory vivas across all courses.
  - Flags "Collision Bottlenecks" where students face >3 major evaluations in a 48-hour window.

## 3. At-Risk Student Triage Workspace
- Student Roster sorted by composite risk:
  - *Attendance Deficit Factor*
  - *Internal Marks Deficit Factor*
  - *LMS Engagement Drop Factor*
  - *Fee Arrears Factor*
- Primary CTA: `Dispatch Counseling Intervention` (Peer Tutoring, Dean Consultation, Academic Probation Support).
"""
    },
    {
        "filename": "page_24_admin_welfare_arbiter_pos.md",
        "title": "Page 24: Welfare Arbiter & Merchant POS Cashier (WelfareArbiterPortal.tsx)",
        "content": """# Page 24: Welfare Arbiter & Merchant POS Cashier (`src/pages/admin/WelfareArbiterPortal.tsx`)

## 1. What to Remove
- **Remove Slow Bureaucratic Relief Processes**: Automated 4-hour statutory SLA tracking.
- **Remove Open Cash Disbursements**: Closed-loop digital campus vouchers preventing non-essential expenditure.

## 2. Dominant Focal Point
- **The 4-Hour SLA Emergency Grant Triage Queue**:
  - Live countdown timers showing hours/minutes remaining until statutory review SLA expires.
  - Primary CTA: `Approve Grant & Disburse Digital Voucher`.

## 3. Campus Merchant POS Cashier Register
- Terminal for cafeteria, bookstore, and medical center cashiers:
  - Voucher Code Input / QR Scanner.
  - Live Balance Verification (`₹1,200 Available`).
  - Closed-loop Category Enforcement: Rejects dining vouchers at bookstores or vice-versa.
  - Partial Debit Processing (`Debit ₹450 -> Remaining Balance ₹750`).
  - Single Primary Action: `Process Charge & Print Digital Receipt`.

## 4. Alumni Escrow Pools & Donor Transparency
- Real-time ledger of alumni emergency aid pools.
- Anonymized donor impact reports showing direct student relief statistics.
"""
    },
    {
        "filename": "page_25_shared_ai_studio.md",
        "title": "Page 25: AI Learning Studio & Concept Workspace (AIStudio.tsx)",
        "content": """# Page 25: AI Learning Studio & Concept Workspace (`src/pages/shared/AIStudio.tsx`)

## 1. What to Remove
- **Remove Robotic Floating Chatbots**: Full-screen, distraction-free conceptual study workspace.
- **Remove Neon Glowing Sparkles**: Clean, authoritative, pedagogical styling.

## 2. Dominant Focal Point
- **The Course Syllabus Concept Navigator**:
  - Indexed syllabus units for the student's enrolled courses.
  - Allows students to select specific topics (e.g., "Backpropagation in Deep Neural Networks") and generate verified study summaries.

## 3. Interactive Study Modes
- *Concept Explainer*: High-clarity mathematical derivations and real-world engineering examples.
- *Flashcard Practice*: Interactive active-recall question cards.
- *Mock Examination Questions*: Bloom's taxonomy aligned practice questions with detailed rubrics.

## 4. Single Primary CTA
- `Generate Concept Summary` or `Practice Self-Test Questions`.
"""
    }
]

print(f"Generating {len(PAGES_DATA)} individual page specifications in {TARGET_DIR}...")
for page in PAGES_DATA:
    filepath = os.path.join(TARGET_DIR, page["filename"])
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(page["content"].strip() + "\n")
    print(f"  -> Generated: {page['filename']} ({len(page['content'])} chars)")

print("\n--- ALL INDIVIDUAL PAGE SPECIFICATIONS GENERATED SUCCESSFULLY! ---")
