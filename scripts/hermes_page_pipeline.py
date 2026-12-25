import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
OUTPUT_RESEARCH = r"PROJ_DOCS\HERMES_UX_RESEARCH.md"
OUTPUT_DESIGN = r"PROJ_DOCS\DESIGN.md"

STYLE_GUIDELINES = """
Design Style: Tactile Colored Minimalism & Soft Clay Evolution
- 20 Craft Rules: No purple gradients, fix AI glows, no glossy blobs, no gradient text, no random emojis, no pills above headlines, say what it does, no hype words, stop centering everything, 1 main button not 3, no fake stats/reviews, 4-point grid (4/8/12/16/24px), intentional radii (6px inputs/badges, 8px buttons, 12px cards - NOT every corner is a pill), no Inter font (Plus Jakarta Sans + Roboto Mono), ditch stat banner, no tiny all-caps labels, no icon box in every card, each card says something real, 1 thing worth looking at (dominant focal point), stop bouncing (calm 150ms transitions).
- Zero eye-pricking colors:
  * Dark: Warm deep slate canvas (#12161F), card surface (#19202C), raised surface (#222B3A), border (rgba(255,255,255,0.08) or #2D3748), forest sage (#10B981) for attendance/success, dusk blue (#3B82F6) for primary actions, warm amber (#F59E0B), calm rose (#F43F5E).
  * Light: Soft porcelain warm canvas (#F8FAFC, NOT blinding white), pure white cards (#FFFFFF) with warm border (#E2E8F0) and soft-clay diffuse drop shadow, deep slate ink text (#0F172A primary, #475569 secondary, #94A3B8 muted).
"""

PAGES = [
    {
        "id": "design-tokens",
        "title": "Master Color Scheme, Shadows & Typography Tokens",
        "prompt": f"""You are a Principal Design Systems Architect.
{STYLE_GUIDELINES}
Generate the Master Design System Tokens:
1. Full CSS variables for [data-theme="dark"] and [data-theme="light"] (canvas, surface-primary, surface-secondary, surface-hover, border, text-primary, text-secondary, text-muted, accent-primary, accent-secondary, danger, warning, success).
2. Soft-clay box-shadow formulas for cards, buttons, modals in both themes.
3. Typography scale (font-family, sizes, weights, line-heights, tracking).
4. Button hierarchy: Primary CTA, Secondary Outline/Ghost, Destructive.
Keep it dense, precise, and immediately usable in CSS/Tailwind."""
    },
    {
        "id": "auth-login",
        "title": "Login & Authentication Gateway (Login.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign Login.tsx:
- What to remove: Floating pill badge ('AICTE Compliance'), vanity 3-metric banner (300ms SLA), bright green/cyan button borders, hype copy.
- What to add: Clean, grounded university gateway with tactile soft-clay authentication card. Left side: functional campus introduction. Right side: Single primary 'Sign In' button, clean role switch pills for demo evaluation, accessible inputs with 6px radius.
- Specify: Dominant focal point, exact primary CTA appearance, secondary links, and dark/light mode specifics."""
    },
    {
        "id": "global-shell",
        "title": "Global Shell, Sidebar & Navigation (Sidebar.tsx, Header.tsx, AppShell.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign Sidebar.tsx & Header.tsx:
- What to remove: Tiny all-caps group headers (TEXT-[10PX] UPPERCASE), harsh green active borders, neon search trigger, icon box spam.
- What to add: 256px tactile sidebar with 12px sentence-case category headers, subtle soft-clay active state (dusk blue or sage green accent), clean user profile pill with avatar and logout. Header with breadcrumbs, understated Ctrl+K command bar trigger, smooth theme toggle, and clean role dropdown."""
    },
    {
        "id": "student-overview",
        "title": "Student Academic Cockpit (StudentOverview.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign StudentOverview.tsx:
- What to remove: Oversized floating metric banners, multiple competing action buttons, generic status pills.
- What to add:
  1. Dominant Focal Point: Academic Status Hero card combining attendance health (AICTE 75% margin) and upcoming critical deadline.
  2. Exactly 1 Primary CTA: 'View Class Timetable' or 'Open Coursework'.
  3. Secondary Actions: Subdued outline buttons for 'Grade Card PDF' and 'Fee Receipt PDF'.
  4. Real-data Course List: Clean data rows with code, course name, instructor, credits, and syllabus link.
  5. Soft-clay card styling in dark (#19202C) and light (#FFFFFF on #F8FAFC)."""
    },
    {
        "id": "student-attendance",
        "title": "Attendance & AICTE 75% Telemetry (StudentAttendance.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign StudentAttendance.tsx:
- What to remove: Neon gauge circles, pulsing warning badges, cluttered subject cards.
- What to add:
  1. Dominant Focal Point: Statutory AICTE 75% Attendance Health Bar with exact 'Classes Safe to Miss' or 'Classes Required to Attend' calculation.
  2. Data Table: Subject code, title, faculty, attended/conducted, current %, and status chip (Good Standing, Caution, Critical).
  3. Single Primary Action: 'Submit Medical Certificate / Leave Exemption'.
  4. Soft-clay elevation and non-pricking colors in dark and light modes."""
    },
    {
        "id": "student-fees",
        "title": "Fee Ledger, Installments & Scholarships (StudentFees.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign StudentFees.tsx:
- What to remove: Vague SaaS billing cards, multiple pay buttons, confusing fee structures.
- What to add:
  1. Dominant Focal Point: Clear Outstanding Balance & Milestone Installment Card.
  2. Single Primary CTA: 'Pay Next Installment (₹X,XXX)' with secure lock icon.
  3. Installment Milestones Table: Installment #, Due Date, Amount, Status (Paid / Upcoming / Overdue), Late Fee Tracker.
  4. Secondary Actions: 'Apply for Scholarship Concession' and 'Download Receipt'.
  5. High-trust tactile styling with Roboto Mono numbers."""
    },
    {
        "id": "student-exams-results",
        "title": "Exams, Hall Tickets & CIE Results (StudentExams.tsx & StudentResults.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign StudentExams.tsx and StudentResults.tsx:
- What to remove: Confusing exam registration steps, cluttered grade cards, unformatted score lists.
- What to add:
  1. Hall Ticket Step Checklist: Fee Clearance -> Course Registration -> Hall Ticket Ready.
  2. Single Primary CTA: 'Download Official Hall Ticket (PDF)' (disabled with clear notice if fees pending).
  3. Exam Timetable Grid: Date, Time, Course, Seating Hall, Room Directions.
  4. CIE Results Ledger: Subject internal assessment marks (CIE-1, CIE-2, Lab, Assignments) with calculated SGPA/CGPA.
  5. Soft clay card styling and calm tabular typography."""
    },
    {
        "id": "student-campus-placement",
        "title": "Campus Living, Career Placement & ATS Resume (CampusServicesPortal.tsx & PlacementPortal.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign CampusServicesPortal.tsx and PlacementPortal.tsx:
- What to remove: Endless tab nesting, cluttered job lists, bouncing progress bars.
- What to add:
  1. Campus Living: Clean sub-tabs (Hostel Room, Weekly Dining Menu with meal absence rebate calculator, Library ILS, Bus Radar).
  2. Dining Menu: Highlight today's active meal, clean button 'Apply for Mess Rebate'.
  3. Placement Portal: Split view with active Recruitment Drives on left, ATS Resume Editor with real-time keyword score on right.
  4. Single Primary CTA per context: 'Apply to Drive' or 'Download ATS Resume (PDF)'.
  5. Tactile soft clay cards, 4-point grid alignment."""
    },
    {
        "id": "student-welfare-pathway",
        "title": "OBE Degree Pathway & Student Welfare Wallet (DegreePathwayPortal.tsx & StudentWelfarePortal.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign DegreePathwayPortal.tsx and StudentWelfarePortal.tsx:
- What to remove: Confusing radar chart overload, clinical charity language, cluttered voucher lists.
- What to add:
  1. Degree Pathway: Clean 12 Program Outcome (PO) attainment progress cards with credit audit summary.
  2. Emergency Welfare: Dignified, calming single-screen application for emergency aid with 4-hour SLA fast-track tag.
  3. Digital Voucher Wallet: Tactile voucher cards (AX-MEAL, AX-BOOK) with live balance, vendor category badge, QR code modal, and redemption ledger.
  4. Soothing, non-judgmental color palette in dark and light modes."""
    },
    {
        "id": "faculty-hod",
        "title": "Faculty Workbench & HOD Intelligence (FacultyOverview.tsx & HODOverview.tsx)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign FacultyOverview.tsx and HODOverview.tsx:
- What to remove: Cluttered widgets, redundant counters, disjointed action links.
- What to add:
  1. Faculty Workbench: Today's Class Schedule with single primary CTA 'Log Lecture Attendance', followed by pending assignment grading queue.
  2. HOD Intelligence: Departmental Risk Radar with at-risk student triage list (attendance/grades), urgent faculty syllabus approvals, and dual-custodian exam paper key release queue.
  3. High-density administrative ergonomics with soft clay elevation and clear 4px spacing."""
    },
    {
        "id": "admin-core",
        "title": "Administrator Governance & Institutional Command (Admissions, Timetable, Finance, Exam Vault, Sentinel, Welfare Arbiter)",
        "prompt": f"""You are a Principal UX Architect.
{STYLE_GUIDELINES}
Redesign the Administrator Portals:
- What to remove: Cluttered spreadsheets, neon charts, overwhelming administrative clutter.
- What to add:
  1. Admissions CRM: Clean applicant pipeline with normalized merit ranking and 1-click 'Allot Seat' CTA.
  2. Master Timetable: Conflict-free weekly grid with collision warnings and room swap modal.
  3. Financial Hub: Institutional revenue summary and one-click 'Export Tally Prime XML' / 'Export SAP CSV'.
  4. Cryptographic Exam Vault: Dual-key release custodian quorum progress bar and decrypted paper viewer.
  5. Retention Sentinel: At-risk student triage workspace with intervention dispatch actions.
  6. Welfare Arbiter: 4-hour SLA emergency queue with countdown timers and Merchant Cashier POS terminal register.
  7. Tactile 4-point grid, single dominant focal point, and eye-soothing theme styling."""
    }
]

print("Starting Hermes Page-by-Page Design Pipeline...")
results = []

for i, page in enumerate(PAGES):
    print(f"\n[{i+1}/{len(PAGES)}] Generating: {page['title']}...")
    start_t = time.time()
    try:
        # Run Hermes query with 90s timeout
        cmd = [HERMES_EXE, "chat", "-q", page["prompt"], "-Q", "--oneshot"]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=90, encoding="utf-8", errors="replace")
        elapsed = time.time() - start_t
        if res.returncode == 0 and res.stdout.strip():
            print(f"  -> Finished in {elapsed:.1f}s ({len(res.stdout)} chars)")
            results.append(f"## {page['title']}\n\n{res.stdout.strip()}\n\n---\n")
        else:
            print(f"  -> Error (code {res.returncode}): {res.stderr[:200]}")
    except Exception as e:
        print(f"  -> Exception: {e}")

if results:
    full_text = f"""# AcademiaX Master UI/UX Design System & Architectural Blueprint

**Design Philosophy**: Tactile Colored Minimalism & Soft Clay Evolution  
**Author**: Hermes Principal Design Systems Architect & Antigravity  
**Standard**: 20-Point Anti-Slop Directive · 4-Point Grid · WCAG AA/AAA · Dual-Theme Eye Strain Neutralization  
**Timestamp**: {time.strftime('%Y-%m-%d %H:%M:%S')}  

---

""" + "\n".join(results)

    with open(OUTPUT_RESEARCH, "w", encoding="utf-8") as f:
        f.write(full_text)
    print(f"\nSuccessfully wrote {OUTPUT_RESEARCH} ({len(full_text)} chars)")

    with open(OUTPUT_DESIGN, "w", encoding="utf-8") as f:
        f.write(full_text)
    print(f"Successfully wrote {OUTPUT_DESIGN} ({len(full_text)} chars)")
    print("PAGE-BY-PAGE HERMES PIPELINE COMPLETE!")
else:
    print("No results gathered.")
