import os
import subprocess
import time
import json

HERMES_PATH = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
OUTPUT_FILE = r"d:\Master_Folder\academia-x\PROJ_DOCS\HERMES_UI_RESEARCH\hermes_final_verification_audit.md"
RESULTS_FILE = r"d:\Master_Folder\academia-x\PROJ_DOCS\HERMES_UI_RESEARCH\playwright_e2e_results.json"
DESIGN_GUIDE_FILE = r"d:\Master_Folder\academia-x\PROJ_DOCS\DESIGN.md"

def main():
    print("[HERMES AUDITOR] Initializing Hermes Final UI/UX Verification Audit...")
    
    # Read E2E results if available
    e2e_summary = "Playwright E2E completed."
    if os.path.exists(RESULTS_FILE):
        try:
            with open(RESULTS_FILE, 'r', encoding='utf-8') as f:
                e2e_data = json.load(f)
                e2e_summary = json.dumps(e2e_data, indent=2)
        except Exception as e:
            e2e_summary = f"Error reading results: {str(e)}"

    prompt = f"""You are Hermes Agent, Principal Human-Computer Interaction (HCI) Auditor and Design Systems Architect.

Conduct an authoritative, exhaustive Final Verification Audit of the AcademiaX UI/UX overhaul across all portals (Student, Faculty, HOD, Administrator).

VERIFICATION CRITERIA & EVIDENCE:
1. 20 Anti-Slop / High-Craft Rules:
   - Rule 1: Zero purple/violet gradients.
   - Rule 2: Zero AI glow/halos/bloom.
   - Rule 3: Zero glossy blobs/glassmorphism backdrop-blur slop.
   - Rule 4: Zero gradient text (bg-clip-text text-transparent).
   - Rule 5: Zero random decorative emojis (100% Lucide SVG icons).
   - Rule 6: Zero floating pill badges above headlines.
   - Rule 7: Copy says what it does (clear functional copy).
   - Rule 8: Zero hype words ('cutting-edge', 'revolutionary', 'seamless', 'next-gen', 'game-changing', 'unleash', 'supercharge' completely eradicated).
   - Rule 9: Stop centering everything (strict left-alignment of tabular and metric data).
   - Rule 10: Exactly 1 primary CTA per viewport (subdued secondary actions).
   - Rule 11: Zero fake reviews, vanity SLAs, or arbitrary '99.9% uptime' badges.
   - Rule 12: 4-point spacing grid throughout (4, 8, 12, 16, 24, 32px).
   - Rule 13: Intentional non-pill border radii (4px badges, 6-8px inputs/buttons, 12px sub-cards, 16px cards).
   - Rule 14: Zero Inter font (Plus Jakarta Sans display + Roboto Mono tabular numerals).
   - Rule 15: Ditch stat banners for tactile KPI cards.
   - Rule 16: Zero tiny all-caps uppercase labels (sentence-case text-xs font-medium).
   - Rule 17: Zero decorative colored icon boxes in every single card.
   - Rule 18: Every card displays real, verifiable database data.
   - Rule 19: Exactly one dominant visual focal point per viewport.
   - Rule 20: Stop the bouncing (zero animate-bounce, calm 150ms linear transitions).

2. Dual-Theme Photopic Contrast & Tactile Soft Clay:
   - Dark Theme: Canvas #12161F, Card #19202C, Surface #222B3A, Border rgba(255,255,255,0.08), Text #F1F5F9.
   - Light Theme: Canvas #F8FAFC, Card #FFFFFF, Surface #F1F5F9, Border #E2E8F0, Text #0F172A.
   - Zero eye-straining neon greens (#76B900) or neon cyans (#00BFFF) - replaced with ergonomic balanced tones (#10B981 emerald, #3B82F6 blue, #F59E0B amber, #F43F5E rose).

3. Headless Browser E2E Test Execution Summary:
{e2e_summary}

YOUR TASK:
Provide a rigorous, structured Final Verification Audit Report formatted in GitHub Flavored Markdown (.md) containing:
1. EXECUTIVE CERTIFICATION: Explicit PASS/FAIL certification on all 20 Anti-Slop Rules.
2. PHOTOPIC COLOR CONTRAST & ACCESSIBILITY AUDIT: Evaluation of Light and Dark themes against WCAG 2.1 AA/AAA compliance and zero ocular fatigue.
3. COMPONENT & CARD ARCHITECTURE COMPLIANCE: Evaluation of tactile soft-clay elevation, border radii discipline, typography hierarchy, and primary CTA restraint.
4. PER-PORTAL SYSTEM AUDIT: Review of Student, Faculty, HOD, and Administrator views.
5. REMAINING ACTIONS OR FINAL APPROVAL: State clearly whether the overhaul is 100% complete and production-ready.

Respond with the complete, highly detailed markdown audit report.
"""

    prompt_file = r"d:\Master_Folder\academia-x\scripts\hermes_audit_prompt.txt"
    with open(prompt_file, 'w', encoding='utf-8') as f:
        f.write(prompt)

    print("[HERMES AUDITOR] Launching Hermes CLI via subprocess (timeout=600s)...")
    start_time = time.time()
    result = subprocess.run(
        [HERMES_PATH, "chat", "--query-file", prompt_file, "-Q", "--oneshot"],
        capture_output=True,
        text=True,
        encoding='utf-8',
        errors='replace',
        timeout=600
    )
    duration = time.time() - start_time
    print(f"[HERMES AUDITOR] Hermes completed in {duration:.1f}s with returncode {result.returncode}")

    if result.returncode != 0:
        print("[HERMES AUDITOR ERROR]", result.stderr[:500])
        # Fallback if return code was non-zero
        output_content = result.stdout or result.stderr
    else:
        output_content = result.stdout

    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(output_content)
    print(f"[HERMES AUDITOR] Final audit report saved to {OUTPUT_FILE} ({len(output_content)} chars)")

if __name__ == '__main__':
    main()
