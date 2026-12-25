import subprocess
import os
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
PROMPT_FILE = r"PROJ_DOCS\HERMES_UI_RESEARCH\temp_prompts\master_ux_prompt.txt"
OUTPUT_FILE = r"PROJ_DOCS\HERMES_UI_RESEARCH\master_ux_research.md"

start = time.time()
print(f"Calling Hermes for Master UX Research (generous timeout: 600s)...")
res = subprocess.run([HERMES_EXE, "chat", "--query-file", PROMPT_FILE, "-Q", "--oneshot"], capture_output=True, text=True, timeout=600, encoding="utf-8", errors="replace")
print(f"Hermes finished in {time.time()-start:.1f}s, exit code: {res.returncode}")

if res.returncode == 0 and res.stdout.strip():
    with open(OUTPUT_FILE, "w", encoding="utf-8") as out:
        out.write(res.stdout.strip() + "\n")
    print(f"SUCCESS: Saved master UX research to {OUTPUT_FILE} ({len(res.stdout)} chars)")
else:
    print(f"Error: STDOUT={res.stdout[:300]} STDERR={res.stderr[:300]}")
