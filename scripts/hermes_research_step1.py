import subprocess
import os
import sys
import time

HERMES_EXE = r"C:\Users\Shikamaru\AppData\Local\hermes\bin\hermes.exe"
PROMPT_FILE = r"PROJ_DOCS\HERMES_RESEARCH_PROMPT.txt"
OUTPUT_FILE = r"PROJ_DOCS\HERMES_DEEP_RESEARCH.md"

prompt_content = """You are a senior higher-education enterprise architect, university provost advisor, and veteran EdTech systems researcher.

CONTEXT OF ACADEMIA-X (WHAT WE ALREADY HAVE - DO NOT RE-PROPOSE THESE):
AcademiaX currently has implemented and verified:
1. Admissions & CRM Pipeline (Leads, stages, dynamic merit score calculation, seat reservations, admission fees, payment gateway verification).
2. Academics & Grading (Multi-dept, Courses, Subjects, multi-role RBAC for Student, Teacher, HOD, Admin, dynamic CGPA/SGPA, Exam Hall Tickets, Semester exam registration with fee status).
3. Conflict-Free Timetable & Smart Room Allocation (Room capacities, lab/theory conflicts, faculty double-booking prevention).
4. Financial ERP & Scholarship Engine (Installment plans, category/merit scholarship waivers, automated late-fee triggers, Tally/SAP JSON/CSV exports).
5. Digital Document Vault & Instant Certificates (Bonafide, NOC, Character, Course Completion certificates with tamper-evident HMAC-SHA256 signatures and instant public verification QR codes).
6. Campus Facilities & Services (Hostel room allocations & fee billing, Mess meal-plans & dietary dietary dietary logs, Transport bus routes & GPS tracking).
7. Corporate Placement & Alumni Mentorship Hub (Placement drives, eligibility filters, ATS resume builder, alumni mentorship scheduling & job referrals).

YOUR MISSION:
Perform deep, exhaustive, groundbreaking research into:
1. COMPETITIVE SHORTCOMINGS: Analyze legacy and modern competitors (Ellucian Banner, Workday Student, Salesforce Education Cloud, Oracle PeopleSoft Campus Solutions, PowerSchool, Blackbaud, ERPNext Education). Identify their architectural flaws, usability nightmares, rigid data models, compliance blindspots, and points of acute administrative and student friction.
2. UNSOLVED REAL-LIFE PROBLEMS: Identify real-life pain points that real universities, colleges, professors, department heads, and students face on a daily basis that NONE of the existing systems solve.
3. 5 TO 7 ULTRA-UNIQUE USPs (Unique Selling Propositions):
   Propose 5 to 7 game-changing, highly differentiated capabilities (both AI-driven and specialized algorithmic/operational innovations) that will make AcademiaX radically superior to any system on the market.
   For each USP, detail:
   - Problem Statement & Real-world pain
   - Proposed Innovation & Exact Architecture
   - Non-AI vs AI synergy (real deterministic algorithms paired with targeted machine intelligence, NOT generic chatbot wrappers)
   - Value delivered to Students, Faculty, and University Leadership
4. GENUINE AI INTEGRATION PARADIGM:
   Outline where AI creates 10x multiplier impact in campus management (e.g., student retention early-warning sentinels, automated compliance & accreditation audits like NAAC/ABET, adaptive curriculum pathways, intelligent workload & burnout forecasting) vs gimmick features to strictly avoid.

Format your response in thorough, structured, executive-ready Markdown with concrete technical details, schema concepts, and workflow descriptions.
"""

with open(PROMPT_FILE, "w", encoding="utf-8") as f:
    f.write(prompt_content)

print(f"Prompt written to {PROMPT_FILE}. Launching Hermes agent with 240s timeout...")
start_time = time.time()

try:
    cmd = [HERMES_EXE, "chat", "--query-file", PROMPT_FILE, "-Q", "--oneshot"]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=240, encoding="utf-8", errors="replace")
    duration = time.time() - start_time
    print(f"Hermes finished in {duration:.1f} seconds. Exit code: {result.returncode}")
    
    if result.returncode == 0 and result.stdout.strip():
        with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
            f.write(result.stdout.strip())
        print(f"Successfully generated research! Saved to {OUTPUT_FILE} ({len(result.stdout)} characters)")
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
