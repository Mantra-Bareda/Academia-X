import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
TARGET_DIR = r"PROJ_DOCS\HERMES_UI_RESEARCH"
TEMP_DIR = r"PROJ_DOCS\HERMES_UI_RESEARCH\temp_prompts"

os.makedirs(TARGET_DIR, exist_ok=True)
os.makedirs(TEMP_DIR, exist_ok=True)

CORE_STYLE = """
Design Paradigm: Tactile Colored Minimalism & Soft Clay Evolution
Rules:
1. No purple gradients, no AI glow, no glossy blobs, no gradient text, no random emojis.
2. No pills above headlines, say what it does, no hype words, stop centering everything.
3. 1 main button not 3, no fake stats/reviews, 4-point grid (4/8/12/16/24px), intentional radii (4px badges, 8px buttons, 12px cards).
4. Fonts: Plus Jakarta Sans for UI/body, Roboto Mono for numbers/tables/IDs.
5. Ditch stat banners, no tiny all-caps labels, no icon box in every card, each card says something real, 1 thing worth looking at (dominant focal point), stop bouncing.
6. Zero eye strain:
   - Dark: Warm deep slate canvas (#12161F), card surface (#19202C), raised (#222B3A), border (rgba(255,255,255,0.08)), forest sage (#10B981) for safe attendance, dusk blue (#3B82F6) for primary actions, warm amber (#F59E0B), calm rose (#F43F5E).
   - Light: Soft porcelain canvas (#F8FAFC, NOT blinding white), pure white cards (#FFFFFF) with warm border (#E2E8F0) and soft-clay diffuse drop shadow, deep slate ink text (#0F172A).
"""

TASKS = [
    {
        "filename": "master_ux_research.md",
        "title": "Master Higher-Ed ERP UX Research & Cognitive Ergonomics",
        "prompt": f"""You are a Principal UX Researcher and Higher-Ed HCI Specialist.
{CORE_STYLE}

Produce the Master Higher-Ed ERP UX Research Report:
1. EXECUTIVE SUMMARY: Why traditional university portals fail (form anxiety, cognitive overload, neon eye fatigue, slop).
2. COGNITIVE ERGONOMICS IN HIGH-STAKES ACADEMICS: How students and faculty process fee deadlines, attendance risk, and examination stress.
3. THE 20 CRAFT RULES DEEP DIVE: Detailed rationale for each rule in an educational context.
4. TACTILE COLORED MINIMALISM & SOFT CLAY EVOLUTION: Why matte tactile depth outperforms both flat flatness and glassmorphism.
5. ACCESSIBILITY & CONTRAST ANALYSIS: Dual-theme photopic calibration ensuring zero eye strain in low-light and bright sunlight.

Format in comprehensive Markdown."""
    },
    {
        "filename": "page_01_auth_login.md",
        "title": "Page 1: Login & Authentication Gateway (Login.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 1: Login & Authentication Gateway (Login.tsx)

Include:
1. What to remove (slop, neon borders, floating pills, vanity SLA counters).
2. Dominant Focal Point ('One thing worth looking at').
3. Layout & 4-Point Grid Coordinates (2-column layout vs mobile).
4. The Single Primary CTA Button (Exact label, color, dimensions, focus ring).
5. Secondary Actions & Controls (Forgot password, demo role quick-fill chips).
6. Card Architecture (Soft clay elevation, real campus service info on left, auth card on right).
7. Dark and Light Theme Presentation Specifics.
8. Accessibility checklist.

Format in detailed Markdown."""
    },
    {
        "filename": "page_02_global_shell_navigation.md",
        "title": "Page 2: Global Shell & Navigation (Sidebar.tsx & Header.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 2: Global Shell, Navigation Rail & Header (Sidebar.tsx, Header.tsx, AppShell.tsx, AICommandBar.tsx)

Include:
1. Sidebar Design: 256px rail, 12px sentence-case group headers, subtle soft-clay active state with Dusk Blue indicator (border-l-[3px] border-l-[#3B82F6]), no neon acid green.
2. User Profile Card: Bottom avatar, enrollment ID, clean sign out.
3. Header Architecture: Breadcrumbs, understated Ctrl+K search trigger, theme switcher, role selector.
4. AI Command Bar: Distraction-free palette modal.
5. Exact 4-point spacing, radii, and dark/light mode specifics."""
    },
    {
        "filename": "page_03_student_overview.md",
        "title": "Page 3: Student Academic Cockpit (StudentOverview.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 3: Student Academic Cockpit (StudentOverview.tsx)

Include:
1. Dominant Focal Point: Academic Status & Attendance Health Hero Card with AICTE 75.0% statutory notch and real margin calculation.
2. Exactly 1 Primary CTA Button.
3. Subdued Outline Secondary Actions (Grade Card PDF, Fee Receipt PDF).
4. Enrolled Course Cards: Clean tabular layout with course code, title, faculty, credits, syllabus PDF links.
5. Soft clay card styling in dark (#19202C) and light (#FFFFFF on #F8FAFC)."""
    },
    {
        "filename": "page_04_student_attendance.md",
        "title": "Page 4: Attendance Telemetry & Margin Calculator (StudentAttendance.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 4: Attendance Telemetry & Margin Calculator (StudentAttendance.tsx)

Include:
1. Dominant Focal Point: Statutory AICTE 75% Health Bar with 'Safe to Miss' or 'Required to Attend' calculation.
2. Subject Attendance Ledger: Course code, title, faculty, attended/conducted, percentage, status chips (Good Standing, Caution, Critical).
3. Single Primary Action: 'Submit Medical Certificate / Exemption'.
4. Detailed layout, cards, and dark/light mode styling."""
    },
    {
        "filename": "page_05_student_courses_assignments.md",
        "title": "Page 5: Enrolled Courses & Coursework Assignments (StudentCourses.tsx & StudentAssignments.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 5: Enrolled Courses & Coursework Assignments (StudentCourses.tsx & StudentAssignments.tsx)

Include:
1. Focal Point: Active Coursework Deadline Tracker.
2. Course Catalog Cards: Unit breakdown, syllabus download, instructor details.
3. Assignment Ledger: Due date countdowns, maximum marks, submission dropzone drawer.
4. Single primary CTA per card: 'Submit Assignment' or 'View Syllabus'.
5. Soft clay card elevation and clean tabular typography."""
    },
    {
        "filename": "page_06_student_exams_results.md",
        "title": "Page 6: Exam Registration, Hall Tickets & CIE Results (StudentExams.tsx & StudentResults.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 6: Exam Registration, Hall Tickets & CIE Results (StudentExams.tsx & StudentResults.tsx)

Include:
1. Focal Point: Hall Ticket Readiness Pipeline (Fee Clearance -> Exam Form -> Seating Hall Allocated).
2. Primary CTA: 'Download Official Hall Ticket (PDF)'.
3. Seating Timetable Grid: Date, Time, Course Code, Seating Hall, Directions.
4. CIE Continuous Internal Evaluation Ledger: Test 1, Test 2, Lab, Assignments, calculated SGPA/CGPA.
5. Clean printable grade card action and calm styling."""
    },
    {
        "filename": "page_07_student_fees.md",
        "title": "Page 7: Fee Ledger, Installments & Scholarships (StudentFees.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 7: Fee Ledger, Installments & Scholarships (StudentFees.tsx)

Include:
1. Focal Point: Clear Outstanding Balance & Milestone Installment Card.
2. Single Primary CTA: 'Pay Next Installment (₹X,XXX)'.
3. Installment Milestones Table: Installment #, Due Date, Amount, Status (Paid / Upcoming / Overdue), Late Fee Tracker.
4. Secondary Actions: 'Apply for Scholarship Concession' and 'Download Receipt'.
5. High-trust tactile styling with Roboto Mono numbers."""
    },
    {
        "filename": "page_08_student_doubts.md",
        "title": "Page 8: Academic Doubts & Faculty QA Forum (StudentDoubts.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 8: Academic Doubts & Faculty QA Forum (StudentDoubts.tsx)

Include:
1. Focal Point: Thread Discussion Stream with Faculty Verified Badges.
2. Primary CTA: 'Ask a Question'.
3. Question Form Modal: Course selector, markdown question body, code snippet area.
4. Clean card elevation and status filtering (Resolved, Pending Faculty Response)."""
    },
    {
        "filename": "page_09_student_document_vault.md",
        "title": "Page 9: Document Vault & Instant Certificates (DocumentVaultPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 9: Document Vault & Instant Certificates (DocumentVaultPortal.tsx)

Include:
1. Focal Point: Instant Certificate Request & Generation Desk (Bonafide, NOC, Character, Course Completion).
2. Primary CTA: 'Request Digitally Signed Certificate'.
3. Active Certificates Table: Certificate Reference, Issue Date, Digital Fingerprint (SHA-256), QR Verification modal, Download PDF.
4. Central Document Vault: Uploaded government IDs, 10th/12th mark sheets, admission affidavits."""
    },
    {
        "filename": "page_10_student_campus_living.md",
        "title": "Page 10: Campus Living, Mess Dining & Fleet Radar (CampusServicesPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 10: Campus Living, Mess Dining & Fleet Radar (CampusServicesPortal.tsx)

Include:
1. Sub-navigation tabs: Hostel Residency, Mess Dining Menu, Library ILS, Bus Fleet Radar.
2. Mess Menu Card: Highlight today's active meal, single primary CTA 'Apply for Meal Absence Rebate'.
3. Hostel Grievance Ticketing: Maintenance issue form, priority SLAs, resolution status.
4. Bus Fleet Radar: Route checkpoints and live simulated ETA tracker."""
    },
    {
        "filename": "page_11_student_career_placement.md",
        "title": "Page 11: Career Placement Drives & ATS Resume Builder (PlacementPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 11: Career Placement Drives & ATS Resume Builder (PlacementPortal.tsx)

Include:
1. Focal Point: Active Corporate Recruitment Drives with Round Status (Registered -> Online Test -> Technical Interview -> HR).
2. Split Screen / Tabs: Left Recruitment Drives, Right Interactive ATS Resume Builder with keyword scoring.
3. Primary CTA: 'Apply for Drive' or 'Download ATS Resume (PDF)'.
4. Alumni Mentorship Directory: 1-on-1 scheduling calendar modal."""
    },
    {
        "filename": "page_12_student_degree_pathway_obe.md",
        "title": "Page 12: Degree Pathway & OBE Attainment Radar (DegreePathwayPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 12: Degree Pathway & OBE Attainment Radar (DegreePathwayPortal.tsx)

Include:
1. Focal Point: Program Outcome (PO 1 - PO 12) Attainment Progress Grid.
2. Degree Audit Checklist: Mandatory Core Credits, Electives, Humanities, Project Work.
3. Competency Breakdown: Individual course contributions to engineering outcomes.
4. Clean tactile cards with calm progress bars and non-pricking colors."""
    },
    {
        "filename": "page_13_student_welfare_voucher_wallet.md",
        "title": "Page 13: Student Welfare & Digital Voucher Wallet (StudentWelfarePortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 13: Student Welfare & Digital Voucher Wallet (StudentWelfarePortal.tsx)

Include:
1. Focal Point: Dignified Emergency Relief Application Form (with 4-hour SLA fast-track notice for meal insecurity <= ₹2,000).
2. Primary CTA: 'Submit Emergency Request'.
3. Digital Voucher Wallet: Closed-loop cards (AX-MEAL, AX-BOOK) with live balances, category lock badges, QR modal, and redemption audit history.
4. Soothing, non-judgmental aesthetic in both light and dark themes."""
    },
    {
        "filename": "page_14_faculty_overview_attendance.md",
        "title": "Page 14: Faculty Workbench & Lecture Attendance (FacultyOverview.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 14: Faculty Workbench & Lecture Attendance (FacultyOverview.tsx)

Include:
1. Focal Point: Today's Teaching Schedule with single primary CTA 'Log Lecture Attendance'.
2. Attendance Marker Drawer: Rapid student roll roster with 1-click 'Mark All Present', individual absent toggle, and instant commit.
3. Pending Tasks Queue: Coursework assignments awaiting evaluation.
4. High-density administrative ergonomics with soft clay elevation."""
    },
    {
        "filename": "page_15_faculty_bloom_matrix_evaluator.md",
        "title": "Page 15: Bloom's Matrix Builder & Rubric Evaluator (BloomMatrixBuilder.tsx & AssignmentEvaluator.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 15: Bloom's Matrix Builder & Rubric Evaluator (BloomMatrixBuilder.tsx & AssignmentEvaluator.tsx)

Include:
1. Bloom's Taxonomy Matrix: Cognitive balance distribution (L1 Remember to L6 Create) mapped to Course Outcomes.
2. Split-Screen Rubric Evaluator: Left submitted student PDF document, right grading criteria sliders and feedback input.
3. Primary CTA: 'Save Question Paper' or 'Commit Evaluation Grade'.
4. Soft clay surfaces, calm focus states."""
    },
    {
        "filename": "page_16_faculty_obe_accreditation.md",
        "title": "Page 16: OBE & NBA/NAAC Accreditation Hub (OBEAccreditationPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 16: OBE & NBA/NAAC Accreditation Hub (OBEAccreditationPortal.tsx)

Include:
1. Focal Point: 12x6 Course Outcome to Program Outcome Mapping Matrix.
2. Attainment Engine: Direct assessment (CIE/SEE) vs indirect survey attainment weights.
3. Accreditation Radar: Program compliance vs NBA/NAAC threshold targets.
4. Continuous Improvement Feedback Action Plan table.
5. Primary CTA: 'Calculate Department Attainment'."""
    },
    {
        "filename": "page_17_hod_intelligence_risk_radar.md",
        "title": "Page 17: HOD Intelligence Hub & Retention Risk Radar (HODOverview.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 17: HOD Intelligence Hub & Retention Risk Radar (HODOverview.tsx)

Include:
1. Focal Point: Departmental Retention Risk Radar with at-risk student triage list.
2. Urgent Approvals Queue: Syllabus pace adjustments, exam key releases, facility tickets.
3. Faculty Workload Distribution Summary.
4. Executive ergonomics with dense tabular layout and soft clay elevation."""
    },
    {
        "filename": "page_18_admin_overview_admissions.md",
        "title": "Page 18: Administrator Overview & Admissions CRM (AdminOverview.tsx & AdmissionsPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 18: Administrator Overview & Admissions CRM (AdminOverview.tsx & AdmissionsPortal.tsx)

Include:
1. Focal Point: Admissions Lead & Application Pipeline (Inquiry -> Application -> Merit List -> Seat Allocated -> Enrolled PRN).
2. Dynamic Merit Ranking Table: Multi-board normalized composite score, category quota, eligibility status.
3. Primary CTA: 'Allot Provisional Seat' or 'Confirm Enrollment'.
4. Soft clay data cards with 4-point spacing."""
    },
    {
        "filename": "page_19_admin_timetable_facilities.md",
        "title": "Page 19: Master Timetable & Conflict-Free Facilities (TimetablePortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 19: Master Timetable & Conflict-Free Facilities (TimetablePortal.tsx)

Include:
1. Focal Point: Master Weekly Timetable Grid with Room Capacity & Faculty Collision Indicators.
2. Primary CTA: 'Resolve Room Conflict' or 'Export Master iCal/Calendar'.
3. Room Swapper Modal: Side-by-side slot comparison.
4. Lab Batch Partitioning View (Batch A1, A2, A3)."""
    },
    {
        "filename": "page_20_admin_finance_hub_erp.md",
        "title": "Page 20: Financial Hub & Tally/SAP ERP Export (FinanceHub.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 20: Financial Hub & Tally/SAP ERP Export (FinanceHub.tsx)

Include:
1. Focal Point: Institutional Revenue & Fee Collection Ledger.
2. Overdue Installment Register with automated late fee calculation.
3. Primary CTAs: 'Export Tally Prime XML' and 'Export SAP Daybook CSV'.
4. Student Concession & Scholarship Waiver approval desk."""
    },
    {
        "filename": "page_21_admin_certificate_registrar.md",
        "title": "Page 21: Certificate Registrar & Cryptographic Authority (CertificateRegistrarPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 21: Certificate Registrar & Cryptographic Authority (CertificateRegistrarPortal.tsx)

Include:
1. Focal Point: Pending Student Certificate Approval Queue.
2. Primary CTA: 'Digitally Sign & Seal Certificate'.
3. Public Verification Registry lookup and SHA-256 fingerprint audit.
4. Institutional key status and revocation register."""
    },
    {
        "filename": "page_22_admin_exam_vault_crypto.md",
        "title": "Page 22: Cryptographic Examination Paper Vault (ExamVaultPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 22: Cryptographic Examination Paper Vault (ExamVaultPortal.tsx)

Include:
1. Focal Point: AES-256-GCM Encrypted Exam Papers with Dual-Custodian M-of-N Quorum Progress Bar (COE + HOD).
2. Primary CTA: 'Authorize Key Release' or 'Decrypt Paper for Printing'.
3. Decrypted Paper Previewer with dynamic forensic watermarking.
4. Immutable audit trail log."""
    },
    {
        "filename": "page_23_admin_retention_sentinel.md",
        "title": "Page 23: Retention Sentinel & Academic Workload Stress (RetentionSentinelPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 23: Retention Sentinel & Academic Workload Stress (RetentionSentinelPortal.tsx)

Include:
1. Focal Point: Academic Workload Stress Calendar (Exam & Assignment deadline collision heatmap).
2. At-Risk Student Triage Workspace: Composite risk scores (Attendance, CGPA, LMS, Fees).
3. Primary CTA: 'Dispatch Counseling Intervention'.
4. Longitudinal student trajectory graphs."""
    },
    {
        "filename": "page_24_admin_welfare_arbiter_pos.md",
        "title": "Page 24: Welfare Arbiter & Merchant POS Cashier (WelfareArbiterPortal.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 24: Welfare Arbiter & Merchant POS Cashier (WelfareArbiterPortal.tsx)

Include:
1. Focal Point: 4-Hour Statutory SLA Triage Queue with countdown timers.
2. Primary CTA: 'Adjudicate Request & Issue Digital Voucher'.
3. Merchant POS Cashier Register: Voucher code lookup, category validation, partial debit, and digital receipt printing.
4. Escrow Pools & Anonymized Donor Impact transparency report."""
    },
    {
        "filename": "page_25_shared_ai_studio.md",
        "title": "Page 25: AI Learning Studio & Concept Workspace (AIStudio.tsx)",
        "prompt": f"""You are a Principal Product Designer.
{CORE_STYLE}

Produce the complete UI/UX specification and redesign blueprint for:
Page 25: AI Learning Studio & Concept Workspace (AIStudio.tsx)

Include:
1. Focal Point: Distraction-free Study Workspace with Course Syllabus context.
2. Concept Explainer & Flashcard Generator.
3. Clean, calm text formatting without neon glows or robotic chatbot tropes.
4. Primary CTA: 'Generate Concept Summary' or 'Practice Mock Questions'."""
    }
]

print(f"Total tasks to execute: {len(TASKS)}")

for idx, task in enumerate(TASKS):
    dest_path = os.path.join(TARGET_DIR, task["filename"])
    prompt_file = os.path.join(TEMP_DIR, f"prompt_{idx:02d}.txt")

    if os.path.exists(dest_path) and os.path.getsize(dest_path) > 500:
        print(f"[{idx+1}/{len(TASKS)}] Already exists: {task['filename']} ({os.path.getsize(dest_path)} bytes) -> SKIPPING")
        continue

    print(f"\n[{idx+1}/{len(TASKS)}] Generating {task['title']}...")
    with open(prompt_file, "w", encoding="utf-8") as f:
        f.write(task["prompt"])

    start_t = time.time()
    try:
        cmd = [HERMES_EXE, "chat", "--query-file", prompt_file, "-Q", "--oneshot"]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=240, encoding="utf-8", errors="replace")
        elapsed = time.time() - start_t

        if res.returncode == 0 and res.stdout.strip():
            with open(dest_path, "w", encoding="utf-8") as out:
                out.write(f"# {task['title']}\n\n" + res.stdout.strip() + "\n")
            print(f"  [SUCCESS] Written to {task['filename']} in {elapsed:.1f}s ({len(res.stdout)} chars)")
        else:
            print(f"  [FAILED] Exit code {res.returncode}. Stderr: {res.stderr[:200]}")
    except Exception as e:
        print(f"  [EXCEPTION] {e}")

print("\n--- ALL TASKS PROCESSED ---")
