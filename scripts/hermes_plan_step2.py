import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
PLAN_PROMPT_FILE = r"PROJ_DOCS\HERMES_PLAN_PROMPT.txt"
OUTPUT_FILE = r"PROJ_DOCS\HERMES_IMPLEMENTATION_PLAN.md"

plan_prompt = """You are the Chief Software Architect for AcademiaX.
Based on our deep research into legacy SIS/ERP shortcomings (Ellucian Banner, Workday, Salesforce EDA) and the 6 identified USPs:

THE 6 USPs IDENTIFIED FOR ACADEMIA-X:
1. Continuous Outcome & Accreditation Attainment Ledger (Zero-Scramble Engine for NBA/NAAC/ABET - sub-question evaluation, CO-PO matrix calculation).
2. Constraint-Solving Degree Pathway Simulator & ABC Engine (NEP 2020 Multi-entry/exit, DAG prerequisite resolver, interactive graduation roadmap).
3. Multi-Signal Retention Sentinel (Early disengagement detector combining dining swipes, LMS activity, library checkouts, and fee signals).
4. Cryptographic Question Vault & Bloom-Balanced Exam Paper Generator (Knapsack optimization for module/Bloom balance, Shamir quorum security, anti-leak watermarking).
5. Workload Equilibrium & Faculty Burnout Ledger (Comprehensive tracking of teaching, lab, continuous grading, committee hours, and auto-generated promotion dossiers).
6. Emergency Micro-Grant & Campus Voucher Arbiter (Rapid 4-hour relief escrow, alumni micro-pool matching, closed-loop dining/bookstore vouchers).

YOUR TASK:
Synthesize these 6 USPs into an exact 4-Phase Phased Implementation Plan for AcademiaX.
Keep the 4 phases right-sized, balanced, and laser-focused:
- Phase 7: Outcome-Based Education (OBE) & Continuous Accreditation Ledger (USP 1 & USP 2: Sub-question CO-PO attainment + Degree Pathway & ABC simulator).
- Phase 8: Cryptographic Examination Vault & Algorithmic Paper Generator (USP 4: Knapsack-balanced question paper generator, moderation & anti-leak custody).
- Phase 9: Multi-Signal Retention Sentinel & Faculty Workload Equilibrium (USP 3 & USP 5: Multi-dimensional retention risk sentinel + Faculty workload & tenure dossier engine).
- Phase 10: Student Welfare Micro-Grant & Campus Voucher Arbiter (USP 6: Emergency micro-grants, alumni donor matching, voucher disbursement).

FOR EACH OF THE 4 PHASES, DETAIL:
1. Phase Name, Objective, and Core "Why" (Institutional value & problem solved).
2. What to do & How to do it:
   - Database Tables & Schema (SQLite / Better-sqlite3 tables with indexes)
   - Backend APIs (REST endpoints with request/response schemas)
   - Business Logic & Algorithmic Rules (exact equations / state machines)
   - Frontend UI Views (Role-specific dashboards for Student, Faculty, HOD, and Admin)
3. Explicit Technical Constraints for Coding Agents:
   - Mandatory foreign keys & cascade rules
   - Security, role-based authorization (RBAC)
   - Zero hardcoded mock strings in production API endpoints
   - Mobile-responsive, high-contrast, clean UI
4. Dual-Level Verification Plan:
   - Direct Backend Test: automated tsx script testing all API routes, edge cases, calculations, and RBAC security.
   - Headless Browser E2E Test: Playwright script testing UI flows for Student, Faculty, HOD, and Admin personas, button interactions, table rendering, and screenshot artifacts.

Format as a complete, highly structured, production-ready Markdown implementation plan.
"""

with open(PLAN_PROMPT_FILE, "w", encoding="utf-8") as f:
    f.write(plan_prompt)

print(f"Concise plan prompt written to {PLAN_PROMPT_FILE}. Launching Hermes agent with --reasoning low and 180s budget...")
start_time = time.time()

try:
    cmd = [HERMES_EXE, "chat", "--query-file", PLAN_PROMPT_FILE, "-Q", "--oneshot", "--reasoning", "low", "--run-budget", "180"]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=180, encoding="utf-8", errors="replace")
    duration = time.time() - start_time
    print(f"Hermes finished in {duration:.1f} seconds. Exit code: {result.returncode}")
    
    if result.returncode == 0 and result.stdout.strip():
        with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
            f.write(result.stdout.strip())
        print(f"Successfully generated Implementation Plan! Saved to {OUTPUT_FILE} ({len(result.stdout)} characters)")
    else:
        print("Hermes stderr:", result.stderr)
        if result.stdout:
            print("Partial stdout:", result.stdout[:500])
except subprocess.TimeoutExpired:
    print("Hermes timed out after 240 seconds!")
    sys.exit(1)
except Exception as e:
    print(f"Execution error: {e}")
    sys.exit(1)
