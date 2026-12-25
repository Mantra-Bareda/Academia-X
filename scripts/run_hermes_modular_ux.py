import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
OUTPUT_RESEARCH = r"PROJ_DOCS\HERMES_UX_RESEARCH.md"
OUTPUT_DESIGN = r"PROJ_DOCS\DESIGN.md"

# Define 20 Anti-Slop Rules & Target Vibe
CORE_RULES = """
THE 20 USER CRAFT RULES & ANTI-SLOP MANDATES:
1. Remove purple gradient (no multi-color purple/magenta/pink gradients).
2. Fix AI glowly (eliminate neon bloom, radial blur halos, box-shadow glows).
3. No glossy blob (no organic SVG backdrop blur blobs, floating translucent spheres).
4. No gradient text (solid high-contrast accessible typography only).
5. No random emoji (use functional SVG Lucide icons).
6. No pill above headline (ban capsule badges floating redundantly above h1/h2).
7. Say what it does (clear functional copy, no vague marketing buzzwords).
8. No hype words (strictly ban 'cutting-edge', 'revolutionary', 'seamless', 'next-gen', 'ultra', 'magic').
9. Stop centering everything (natural left alignment for data, forms, and administrative controls).
10. 1 main button not 3 (strict hierarchy: 1 primary CTA per screen, outline/ghost secondary, subtle muted red destructive).
11. No fake reviews / fake stats (ban vanity SLA chips like '300ms response').
12. 4-point grid (strict 4px spatial rhythm: 4, 8, 12, 16, 20, 24, 32px).
13. Not every corner is a pill (border-radius: 6px inputs/badges, 8px buttons, 12px cards. Reserve rounded-full for circular avatars/status dots only).
14. No Inter fonts (use Plus Jakarta Sans for body/headings, Roboto Mono for tabular data/IDs/money).
15. Ditch stat banner (remove massive vanity banner counters at top; replace with contextual inline summary cards).
16. No tiny all caps label (replace uppercase micro-text with legible sentence-case 12px/13px labels).
17. No icon box in every card (don't stick a rounded pastel square with an icon at the top of every card).
18. Each card should say something real (meaningful, actionable, database-backed information).
19. Give one thing worth looking at (1 clear dominant visual hero/focal point per screen).
20. Stop the bouncing (eliminate spring jitters, infinite bounce animations. Max 150ms calm transitions).

TARGET VISUAL STYLE:
- A cohesive blend of:
  * Coloured Minimalism
  * Flat Design Precision
  * Claymorphism & Soft UI Evolution (matte tactile depth, subtle inner/outer soft elevation, delicate 1px boundary borders, zero glassy blur)
  * Aesthetic, Premium, and Highly Accessible (WCAG AA/AAA compliant).

CRITICAL COLOR PALETTE REQUIREMENT:
The user explicitly noted:
"currently the light theme is pricking in eyes, and dark doesn't look good to me. I want colors to be premium, colors that don't prick in eyes in BOTH light and dark theme, not neon, not AI purple slop, not AI gradient slop."

Color Tokens:
- Dark Mode: Warm deep slate canvas (#12161F), primary card surface (#19202C), elevated surface (#222B3A), subtle border (#2D3748 or rgba(255,255,255,0.08)), soothing forest sage green (#10B981) for attendance/success, calm dusk blue (#3B82F6) for primary actions, warm amber (#F59E0B) for warnings, muted rose (#F43F5E) for danger.
- Light Mode: Soft porcelain/alabaster warm canvas (#F8FAFC, NOT blinding sterile white), crisp white card surface (#FFFFFF) with warm subtle border (#E2E8F0) and soft-clay diffuse shadow, deep slate ink typography (#0F172A primary, #475569 secondary, #94A3B8 muted). High contrast without ocular glare.
"""

# PASS 1: Master Design System Tokens & Student / Global Shell Architecture
prompt_pass1 = f"""You are a Principal Design Systems Architect and Higher-Ed HCI Researcher.

{CORE_RULES}

TASK (PASS 1 OF 2):
Deliver the Master Design System Architecture and Page-by-Page Blueprints for Global Shell & Student Portals.

Provide:
1. HIGHER-ED ERP UX RESEARCH:
   - Why traditional ERP UIs cause cognitive fatigue, anxiety, and frustration for students.
   - How tactile colored minimalism & soft clay evolution solves this.

2. MASTER DESIGN SYSTEM SPECIFICATION:
   - Full CSS variables for both [data-theme="dark"] and [data-theme="light"].
   - Tailwind theme extension tokens (canvas, surface-primary, surface-secondary, border, text-primary, text-secondary, text-muted, accent-primary, accent-secondary).
   - Soft Clay elevation shadow formulas for cards, buttons, dropdowns.
   - Typography scales (Plus Jakarta Sans and Roboto Mono sizes, line heights, weights).
   - Button hierarchy specifications (Primary CTA, Secondary Ghost, Destructive).

3. PAGE-BY-PAGE BLUEPRINTS (GLOBAL SHELL & AUTH):
   - Login.tsx: Removal of floating pill, vanity SLA banner, replacement with clean 2-column or centered auth card with single primary CTA and clear role selection.
   - Sidebar.tsx: Refined 256px rail, 12px sentence-case group headers, tactile active state, clean user profile card.
   - Header.tsx: Crisp breadcrumb bar, subtle search trigger, smooth theme toggle, clean role switcher.
   - AppShell.tsx & AICommandBar.tsx: Tactile container, modal backdrop.

4. PAGE-BY-PAGE BLUEPRINTS (STUDENT PORTAL):
   - StudentOverview.tsx: Academic cockpit, single hero focal point, real data cards, 1 main CTA.
   - StudentAttendance.tsx: AICTE 75% margin calculator, safe absence projection table.
   - StudentFees.tsx: Financial ledger, milestone installments, single Pay CTA.
   - StudentExams.tsx: Hall ticket download validator, room directions table.
   - StudentResults.tsx: CIE internal marks ledger, CGPA display, official PDF action.
   - StudentCourses.tsx & StudentAssignments.tsx: Enrolled cards, countdown due badges.
   - DocumentVaultPortal.tsx: Tamper-evident cert issuance and QR verification preview.
   - CampusServicesPortal.tsx: Hostel, Dining menu, Library, Bus GPS radar.
   - PlacementPortal.tsx: Corporate drives and ATS resume builder.
   - DegreePathwayPortal.tsx: OBE PO radar chart and credit completion audit.
   - StudentWelfarePortal.tsx: Emergency relief 4h SLA application and digital voucher wallet.

Format in clean, exhaustive Markdown.
"""

# PASS 2: Faculty, HOD & Administrator Governance Portals
prompt_pass2 = f"""You are a Principal Design Systems Architect and Higher-Ed HCI Researcher.

{CORE_RULES}

TASK (PASS 2 OF 2):
Deliver the Page-by-Page Blueprints for Faculty, Head of Department (HOD), and Administrator Portals in AcademiaX.

Provide detailed architecture, component layouts, focal points, single primary CTAs, real data displays, and soft clay styling for:

1. FACULTY PORTALS:
   - FacultyOverview.tsx: Today's class schedule, single primary "Log Attendance" CTA, pending grading queue.
   - BloomMatrixBuilder.tsx: Question paper authoring with Bloom cognitive levels (L1-L6) and CO mapping.
   - AssignmentEvaluator.tsx: Split-screen PDF grading rubric workspace.
   - OBEAccreditationPortal.tsx: 12x6 CO-PO attainment calculation matrix and continuous improvement feedback loop.

2. HEAD OF DEPARTMENT (HOD) PORTAL:
   - HODOverview.tsx: Departmental intelligence command center, at-risk student radar, exam paper key release custodian queue, and faculty workload tracker.

3. ADMINISTRATOR PORTALS:
   - AdminOverview.tsx: Institutional executive console with key operational metrics and direct shortcuts.
   - AdmissionsPortal.tsx: Lead pipeline, normalized multi-board merit ranking table, seat allotment action.
   - TimetablePortal.tsx: Conflict-free weekly room and faculty scheduling grid with calendar export.
   - FinanceHub.tsx: Enterprise accounts, overdue installments, Tally Prime XML & SAP CSV export.
   - CertificateRegistrarPortal.tsx: Institutional digital signature authority and student cert verification.
   - CampusServicesAdmin.tsx: Hostel room inventory matrix, maintenance ticket SLA queue, mess menu manager.
   - PlacementAdmin.tsx: Corporate recruitment drive manager, candidate round advancement controls.
   - ExamVaultPortal.tsx: Multi-custodian AES-256-GCM paper vault with dual-key release and watermarked print logger.
   - RetentionSentinelPortal.tsx: Academic retention early warning cockpit with student risk radar and workload stress calendar.
   - WelfareArbiterPortal.tsx: 4-hour SLA triage queue, micro-aid escrow pools, campus merchant cashier POS register.

Format in clean, exhaustive Markdown.
"""

def run_hermes_pass(name, prompt, prompt_file, output_file):
    print(f"\n==========================================")
    print(f"Starting {name}...")
    with open(prompt_file, "w", encoding="utf-8") as f:
        f.write(prompt)
    print(f"Prompt written to {prompt_file} ({len(prompt)} chars).")
    start = time.time()
    try:
        cmd = [HERMES_EXE, "chat", "--query-file", prompt_file, "-Q", "--oneshot"]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=240, encoding="utf-8", errors="replace")
        elapsed = time.time() - start
        print(f"{name} finished in {elapsed:.1f}s with exit code {res.returncode}")
        if res.returncode == 0 and res.stdout.strip():
            with open(output_file, "w", encoding="utf-8") as out:
                out.write(res.stdout)
            print(f"Output saved to {output_file} ({len(res.stdout)} chars).")
            return res.stdout
        else:
            print(f"Error in {name}: STDOUT: {res.stdout[:200]} STDERR: {res.stderr[:200]}")
            return None
    except Exception as e:
        print(f"Exception in {name}: {e}")
        return None

out1 = run_hermes_pass("Pass 1: Master Design System & Student Portals", prompt_pass1, "pass1_prompt.txt", "pass1_out.md")
out2 = run_hermes_pass("Pass 2: Faculty, HOD & Admin Portals", prompt_pass2, "pass2_prompt.txt", "pass2_out.md")

if out1 and out2:
    print("\nAssembling full research and design files...")
    full_content = f"""# AcademiaX Enterprise UI/UX Research & Master Design Specification

> Generated via Hermes Agent & Antigravity Design Systems Architecture  
> Style: Tactile Colored Minimalism & Soft Clay Evolution  
> Compliance: 20-Point Anti-Slop Directive, WCAG AA/AAA Accessibility, Dual Theme Eye-Strain Neutralization  

---

{out1}

---

{out2}
"""
    with open(OUTPUT_RESEARCH, "w", encoding="utf-8") as f:
        f.write(full_content)
    print(f"Saved full research report to {OUTPUT_RESEARCH}")

    with open(OUTPUT_DESIGN, "w", encoding="utf-8") as f:
        f.write(full_content)
    print(f"Saved design guide to {OUTPUT_DESIGN}")
    print("ALL DONE SUCCESSFULLY!")
else:
    print("One or both passes failed. Check logs above.")
