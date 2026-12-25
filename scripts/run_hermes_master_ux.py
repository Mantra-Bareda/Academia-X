import subprocess
import os
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
PROMPT_FILE = r"PROJ_DOCS\HERMES_UI_RESEARCH\temp_prompts\master_ux_prompt.txt"
OUTPUT_FILE = r"PROJ_DOCS\HERMES_UI_RESEARCH\master_ux_research.md"

os.makedirs(os.path.dirname(PROMPT_FILE), exist_ok=True)
os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)

prompt = """You are a Principal UX Researcher and Higher-Ed HCI Specialist.

Design Paradigm: Tactile Colored Minimalism & Soft Clay Evolution
The 20 Strict Anti-Slop Rules:
1. No purple gradients, no AI glow, no glossy blobs, no gradient text, no random emojis.
2. No pills above headlines, say what it does, no hype words, stop centering everything.
3. 1 main button not 3, no fake stats/reviews, 4-point grid (4/8/12/16/24px), intentional radii (4px badges, 8px buttons, 12px cards).
4. Fonts: Plus Jakarta Sans for UI/body, Roboto Mono for numbers/tables/IDs.
5. Ditch stat banners, no tiny all-caps labels, no icon box in every card, each card says something real, 1 thing worth looking at (dominant focal point), stop bouncing.
6. Zero eye strain:
   - Dark: Warm deep slate canvas (#12161F), card surface (#19202C), raised (#222B3A), border (rgba(255,255,255,0.08)), forest sage (#10B981) for safe attendance, dusk blue (#3B82F6) for primary actions, warm amber (#F59E0B), calm rose (#F43F5E).
   - Light: Soft porcelain canvas (#F8FAFC, NOT blinding white), pure white cards (#FFFFFF) with warm border (#E2E8F0) and soft-clay diffuse drop shadow, deep slate ink text (#0F172A).

PRODUCE THE MASTER HIGHER-ED ERP UX RESEARCH REPORT:
1. WHAT MAKES HIGHER-ED ERP UI/UX WORSE: Form anxiety, cognitive overload, neon eye fatigue, floating pill distractions, multi-CTA confusion, and AI slop typical of student management systems.
2. WHAT MAKES HIGHER-ED ERP UI/UX BETTER: Cognitive ergonomics, 4-point spatial rhythm, single primary CTA hierarchy, tactile reassurance, and accessible readability for stressed students and busy faculty.
3. THE 20 CRAFT RULES DEEP DIVE: Detailed functional rationale for each rule in an educational context.
4. TACTILE COLORED MINIMALISM & SOFT CLAY EVOLUTION: Why matte tactile depth outperforms both flat flatness and glassmorphism.
5. ACCESSIBILITY & CONTRAST CALIBRATION: Dual-theme photopic calibration ensuring zero eye strain.

Format in comprehensive, authoritative Markdown."""

with open(PROMPT_FILE, "w", encoding="utf-8") as f:
    f.write(prompt)

start = time.time()
print(f"Calling Hermes for Master UX Research (timeout 240s)...")
res = subprocess.run([HERMES_EXE, "chat", "--query-file", PROMPT_FILE, "-Q", "--oneshot"], capture_output=True, text=True, timeout=240, encoding="utf-8", errors="replace")
print(f"Hermes finished in {time.time()-start:.1f}s, exit code: {res.returncode}")

if res.returncode == 0 and res.stdout.strip():
    with open(OUTPUT_FILE, "w", encoding="utf-8") as out:
        out.write(res.stdout.strip() + "\n")
    print(f"Saved master UX research to {OUTPUT_FILE} ({len(res.stdout)} chars)")
else:
    print(f"Error: STDOUT={res.stdout[:200]} STDERR={res.stderr[:200]}")
