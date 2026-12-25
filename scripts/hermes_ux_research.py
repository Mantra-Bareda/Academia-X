import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
PROMPT_FILE = r"PROJ_DOCS\HERMES_UX_RESEARCH_PROMPT.txt"
OUTPUT_FILE = r"PROJ_DOCS\HERMES_UX_RESEARCH.md"

# Read current page descriptions
with open(r"PROJ_DOCS\CURRENT_PAGE_DESCRIPTIONS.md", "r", encoding="utf-8") as f:
    page_descriptions = f.read()

prompt_content = f"""You are a Principal Product Design Architect, Staff Design Systems Engineer, and Human-Computer Interaction (HCI) Researcher with deep domain expertise in enterprise Higher Education ERPs and high-craft SaaS platforms (Stripe, Linear, Apple HIG, Raycast).

CONTEXT & USER MANDATE:
AcademiaX is an enterprise higher-education ERP with 10 fully implemented and verified functional modules (Admissions CRM, Master Timetable, Financial Ledger, Document Vault & Digital Certs, Campus Living/Hostel/Mess/Transport, Placement & ATS Resume, OBE & NBA/NAAC Engine, Cryptographic Exam Paper Vault, Academic Retention Sentinel, and Welfare Micro-Grant & Campus Voucher Arbiter).

The user has mandated a sweeping, uncompromising UI/UX redesign and design system overhaul. The user explicitly stated:

1. THE 20 STRICT ANTI-PATTERNS & CRAFT RULES:
   1. Remove purple gradient (no multi-color purple/pink/magenta gradients).
   2. Fix AI glowly (eliminate neon bloom, radial blur halos, box-shadow glows).
   3. No glossy blob (no organic backdrop blur blobs, floating translucent spheres).
   4. No gradient text (solid high-contrast accessible typography only).
   5. No random emoji (use functional SVG Lucide icons).
   6. No pill above headline (ban capsule badges floating redundantly above h1/h2).
   7. Say what it does (clear functional copy, no vague marketing buzzwords).
   8. No hype words (strictly ban "cutting-edge", "revolutionary", "seamless", "next-gen", "ultra", "magic").
   9. Stop centering everything (natural left alignment for data, forms, and administrative controls).
   10. 1 main button not 3 (strict hierarchy: 1 primary CTA per screen, outline/ghost secondary, subtle muted red destructive).
   11. No fake reviews / fake stats (ban vanity SLA chips like "300ms response").
   12. 4-point grid (strict 4px spatial rhythm: 4, 8, 12, 16, 20, 24, 32px).
   13. Not every corner is a pill (border-radius: 6px inputs/badges, 8px buttons, 12px cards. Reserve rounded-full for circular avatars/status dots only).
   14. No Inter fonts (use Plus Jakarta Sans for body/headings, Roboto Mono for tabular data/IDs/money).
   15. Ditch stat banner (remove massive vanity banner counters at top; replace with contextual inline summary cards).
   16. No tiny all caps label (replace uppercase micro-text with legible sentence-case 12px/13px labels).
   17. No icon box in every card (don't stick a rounded pastel square with an icon at the top of every card).
   18. Each card should say something real (meaningful, actionable, database-backed information).
   19. Give one thing worth looking at (1 clear dominant visual hero/focal point per screen).
   20. Stop the bouncing (eliminate spring jitters, infinite bounce animations, rubber-banding. Max 150ms calm transitions).

2. TARGET VISUAL STYLE:
   - A cohesive blend of:
     * Coloured Minimalism
     * Flat Design Precision
     * Claymorphism & Soft UI Evolution (matte tactile depth, subtle inner/outer soft elevation, delicate 1px boundary borders, zero glassy blur)
     * Aesthetic, Premium, and Highly Accessible (WCAG AA/AAA compliant, easy for non-technical students, faculty, HODs, and administrators to use).

3. CRITICAL COLOR PALETTE REQUIREMENT:
   The user explicitly noted:
   "currently the light theme is pricking in eyes, and dark doesn't look good to me. I want colors to be premium, colors that don't prick in eyes in BOTH light and dark theme, not neon, not AI purple slop, not AI gradient slop."

   - Design a calming, grounding, eye-soothing palette:
     * Dark Mode: Deep warm slate/basalt canvas (e.g. #12161F), primary card surface (#19202C), elevated surface (#222B3A), subtle border (#2D3748 or rgba(255,255,255,0.08)), soothing forest sage green (#10B981) for attendance/success, calm dusk blue (#3B82F6) for primary actions, warm amber (#F59E0B) for warnings, muted rose (#F43F5E) for danger.
     * Light Mode: Soft porcelain/alabaster warm canvas (#F8FAFC or #F6F8FA - NOT blinding sterile white), crisp white card surface (#FFFFFF) with warm subtle border (#E2E8F0) and soft-clay diffuse shadow (e.g. 0 2px 4px rgba(15,23,42,0.03), 0 1px 2px rgba(15,23,42,0.04)), deep slate ink typography (#0F172A primary, #475569 secondary, #94A3B8 muted). High contrast without ocular glare.

CURRENT PAGE INVENTORY & ARCHITECTURE:
Here is the complete inventory of all pages and views across AcademiaX:

{page_descriptions}

YOUR DELIVERABLE:
Provide an exhaustive, master-level UI/UX research report and design system blueprint containing:

1. SECTION 1: HIGHER-ED ERP UX RESEARCH & COMPARATIVE ANALYSIS
   - What makes ERP UI/UX fail: Detail the cognitive traps, visual clutter, "AI slop", neon eye fatigue, and form anxiety typical of student management apps.
   - What makes ERP UI/UX succeed: Cognitive ergonomics, 4-point spatial rhythm, single primary CTA hierarchy, tactile reassurance, and accessibility for stressed students and busy faculty.

2. SECTION 2: THE ACADEMIA-X DESIGN SYSTEM (TOKENS & SPECIFICATIONS)
   - Exact Hex color palettes for Dark and Light modes (Canvas, Surface Primary, Surface Secondary, Hover, Border, Text Primary, Text Secondary, Text Muted, Brand Accents).
   - Soft Clay Elevation and Shadow formulas (box-shadow specifications for cards, buttons, dropdowns).
   - Typography Scale (Plus Jakarta Sans font sizes, weights, tracking, line heights).
   - Component Specifications (Buttons: Primary, Secondary, Ghost, Destructive; Cards; Inputs; Badges; Tables).

3. SECTION 3: PAGE-BY-PAGE REDESIGN BLUEPRINT (FOR EVERY VIEW)
   For each of the key page categories:
   - Authentication (Login, Account Setup)
   - Global Shell (Sidebar, Header, Command Bar)
   - Student Portal (Overview, Attendance, Fees, Exams, Results, Courses, Assignments, Doubts, Document Vault, Campus Services, Placement, Degree Pathway, Welfare Wallet)
   - Faculty Portal (Overview, Bloom Matrix Builder, Evaluator, OBE Accreditation Hub)
   - HOD Portal (Overview & Risk Radar)
   - Administrator Portals (Overview, Admissions, Timetable, Finance, Certificates, Campus Services, Placement, Exam Vault, Retention Sentinel, Welfare Arbiter & POS)
   - Shared (AI Studio)

   For EVERY page, provide:
   a. Dominant Focal Point ("One thing worth looking at")
   b. Layout Structure & 4-Point Grid Coordinates
   c. The Single Primary CTA Button (Appearance, Exact Label, Location)
   d. Secondary Actions & Controls
   e. Card & Data Structure (What real data is shown, how soft clay elevation is applied)
   f. Dark vs Light mode presentation specifics

Format the report in structured, production-ready Markdown that can be directly converted into `PROJ_DOCS/DESIGN.md` and referenced during frontend implementation.
"""

print("Writing prompt to", PROMPT_FILE)
with open(PROMPT_FILE, "w", encoding="utf-8") as f:
    f.write(prompt_content)

print(f"Prompt written ({len(prompt_content)} chars). Calling Hermes agent via {HERMES_EXE}...")
start_time = time.time()

try:
    cmd = [HERMES_EXE, "chat", "--query-file", PROMPT_FILE, "-Q", "--oneshot"]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=300, encoding="utf-8", errors="replace")
    duration = time.time() - start_time
    print(f"Hermes finished in {duration:.1f} seconds. Exit code: {result.returncode}")
    
    if result.returncode == 0 and result.stdout:
        with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
            f.write(result.stdout)
        print(f"Hermes output saved to {OUTPUT_FILE} ({len(result.stdout)} chars).")
    else:
        print("Hermes failed or returned empty:")
        print("STDOUT:", result.stdout[:500])
        print("STDERR:", result.stderr[:500])
        sys.exit(1)
except Exception as e:
    print(f"Exception running Hermes: {e}")
    sys.exit(1)
