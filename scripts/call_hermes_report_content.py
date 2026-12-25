import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
OUT_DIR = r"PROJ_DOCS\HERMES_REPORT"
os.makedirs(OUT_DIR, exist_ok=True)

PROMPT_FILE = os.path.join(OUT_DIR, "hermes_report_prompt.txt")
OUTPUT_FILE = os.path.join(OUT_DIR, "hermes_report_content.md")

prompt_text = """You are an elite academic software engineering researcher and technical writer. 
Write the complete, highly detailed, technically rigorous chapters for the Bachelor of Engineering (B.E. 2nd Year, CSE) Project Based Learning (PBL) Project Report for:

Project Title: AcademiaX: Intelligent Enterprise Academic Management & AI-Powered Institutional ERP Platform
University: Mandsaur University, Mandsaur (M.P.), Department of Computer Science & Engineering
Session: 2025-2026
Team Members:
1. Mantra Bareda (Enrollment: 25ENG3CAI1054) - Submitter
2. Deepika Patidar (Enrollment: 25ENG3CAI1025)
3. Janvi Mujawadiya (Enrollment: 25ENG3CAI1049)
Guide: Mr. Dinesh Kumar Salitra
HOD: Dr. Harish Patidar
Dean: Dr. Sadananda Prusty

RESEARCH OUTPUT ON DIGITAL PROJECT FILE CREATIVITY:
To make a digital engineering project file stand out professionally while maintaining academic rigor, the report must include:
1. High-level architecture blocks and component interactions.
2. Step-by-step engineering process flowcharts (e.g. cryptographic nonce exchange, assessment evaluation loop).
3. Data Flow Diagrams (DFD Level 0 Context and DFD Level 1 Subsystems).
4. Annotated screenshot placeholders with directional pointers and callouts (e.g., arrow pointing to specific UI controls with detailed functional impact).
5. Comprehensive engineering comparative tables and performance latency benchmarks.

MANDATORY INSTRUCTIONS:
- Generate all 11 chapters according to the University syllabus structure:
  Chapter 1: INTRODUCTION (Background, Importance, Scope)
  Chapter 2: EXISTING SYSTEM / LITERATURE REVIEW (Existing systems, Research papers, Limitations, Comparison table)
  Chapter 3: PROBLEM STATEMENT (Institutional fragmentation, Attendance proxy, Retention blindspots, Accreditation burden)
  Chapter 4: OBJECTIVES (Primary engineering goals, Security, AI pedagogy, Dynamic finance)
  Chapter 5: METHODOLOGY (Agile SDLC, Elicitation, Modular architecture, E2E Playwright validation)
  Chapter 6: SYSTEM DESIGN (Detailed 3-tier architecture, Flowcharts, DFD Level 0, DFD Level 1, 3NF Relational Schema, Shamir (3,5) Secret Sharing)
  Chapter 7: IMPLEMENTATION (Tools, Technologies, 10 Core Modules detailed: Auth, Attendance, AI Study Hub, Assessment Portal, Retention Sentinel, OBE Calculator, Dynamic Ledger, TPO Management, Welfare Vouchers, NEP 2020 Credit Engine)
  Chapter 8: RESULTS AND DISCUSSION (Output Walkthrough with 7 annotated dark-theme screenshots, Pointer Callout explanations, Empirical Latency Benchmarks)
  Chapter 9: CONCLUSION
  Chapter 10: FUTURE SCOPE (Multi-modal LLMs for lecture indexing, Soulbound Tokens, Genetic Timetabling)
  Chapter 11: REFERENCES (IEEE standard citations)

- You MUST insert explicit placeholders for images and creative callouts where visual diagrams, flowcharts, and annotated screenshots belong, using the exact format:
  [PLACEHOLDER_IMAGE: <Detailed description of diagram or flowchart to be rendered>]
  [PLACEHOLDER_ANNOTATED_SCREENSHOT: <Name of screen> | ARROW_1: <Element -> Action> | ARROW_2: <Element -> Action> | ARROW_3: <Element -> Action>]
  [CREATIVE_CALLOUT_BOX: <Title> | <Key Technical Insight>]

Ensure the technical content is deep, accurate, formal, and thorough. Do not abbreviate or use informal slang.
"""

with open(PROMPT_FILE, "w", encoding="utf-8") as f:
    f.write(prompt_text)

print(f"Prompt written to {PROMPT_FILE} ({len(prompt_text)} chars). Calling Hermes...")
start = time.time()
try:
    res = subprocess.run(
        [HERMES_EXE, "chat", "--query-file", PROMPT_FILE, "-Q", "--oneshot"],
        capture_output=True,
        text=True,
        timeout=600,
        encoding="utf-8",
        errors="replace"
    )
    duration = time.time() - start
    print(f"Hermes executed in {duration:.1f}s, exit code: {res.returncode}")
    if res.returncode == 0 and res.stdout.strip():
        with open(OUTPUT_FILE, "w", encoding="utf-8") as out:
            out.write(res.stdout.strip() + "\n")
        print(f"SUCCESS: Report content saved to {OUTPUT_FILE} ({len(res.stdout)} chars)")
    else:
        print(f"Hermes stdout: {res.stdout[:500]}")
        print(f"Hermes stderr: {res.stderr[:500]}")
except Exception as e:
    print(f"Hermes call failed: {e}")
