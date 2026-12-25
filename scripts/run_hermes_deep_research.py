import subprocess
import os
import sys

RESEARCH_PROMPT = """You are an elite enterprise software architect and higher-education technology researcher specializing in modern ERP, SIS (Student Information Systems), Student CRM, and Campus Operating Systems.

Context: AcademiaX already has completed:
- Core Academic Engine: Courses, Units, Attendance Telemetry, CIE internal marks, Results, Exams & Hall Tickets with fee verification, Smart Doubt lifecycle.
- Faculty & AI Workbenches: Fast Attendance, Rubric Evaluator, Bloom's matrix builder, Resource indexing.
- Department & Admin Intel: HOD risk radar, syllabus coverage, cohorts comparison, counseling logs, user roster, CSV import, policies, broadcasts.
- Phase 1: Admissions CRM, Lead capture, dynamic merit lists, application payment gateway, seat allotment, PRN generation.
- Phase 2: Master Timetable, conflict-free scheduling, lab batching, smart room IoT vacancy swapper, double booking guard, emergency shift propagator, iCal feed.
- Phase 3: Financial ERP, 3-installment fee schedules, scholarship concessions, automated daily late fees (₹50/day), Tally Prime XML & SAP Daybook CSV exports.
- Phase 4: Document Vault, DigiLocker integration, 6 digital certificate types with tamper-proof SHA-256 digital fingerprint & live QR verification seals.
- Phase 5: Campus Services, Hostel room matrix & roommate telemetry, warden maintenance grievance desk, weekly nutritional mess menu, meal absence rebate credits, Library ILS OPAC search & 14-day renewal, live campus bus GPS radar telemetry.
- Phase 6: Placement & Career Hub, Corporate recruitment drives (Super Dream, Dream, Tier 1), automated CGPA/branch eligibility filter, ATS resume builder & auditor (0-100 score), alumni mentorship directory with 1-on-1 booking, placement officer round board.

DO NOT research or suggest what we ALREADY HAVE. Focus entirely on WHAT WE DO NOT HAVE, REAL-LIFE PROBLEMS, COMPETITOR SHORTCOMINGS, and ULTRA-UNIQUE USPs.

Your task is to conduct an ultra-deep research investigation addressing:
1. Competitor Gap Analysis: Analyze enterprise giants (Ellucian Banner, Workday Student, Salesforce Education Cloud, Oracle PeopleSoft Campus Solutions, Anthology, PowerSchool) and Indian/Global edtech systems. What do they lack? What real-life friction do students, faculty, and deans complain about daily?
2. Real-Life Unsolved Campus Problems:
   - NEP 2020 Multi-Entry/Multi-Exit & Academic Bank of Credits (ABC) / Swayam / NPTEL transfer hurdles.
   - Subtle Student Burnout, Mental Health & Holistic Drop-Out Early Warning (correlating cafeteria skips, library checkouts, LMS night logins, financial stress, not just raw attendance).
   - Exam Integrity, dynamic Bloom-balanced question papers with randomized algorithmic numericals and per-student anti-leak steganographic watermarking.
   - Student Peer-Tutor Economy & Verified Course Notes Exchange (decentralizing WhatsApp notes into an official campus knowledge base with faculty endorsement).
   - Green Campus & Sustainability Telemetry (linking timetable occupancy to HVAC power optimization and NAAC Criterion 7 carbon audit reporting).
   - Campus Innovation Incubator & Student IP/Patent Foundry (tracking student startups, hackathon prototypes, seed grants, and patent filing workflows).
   - Holistic 360° Co-Curricular & Club Passport (AICTE 100 Activity Points ledger, sports/NSS/hackathon verification, dynamic non-academic transcript).
3. 5 to 7 Ultra-Unique Pillars (USPs) that make AcademiaX completely unmatched by any competitor worldwide.
4. Deep Architectural Specification for these USPs:
   - What data entities and relational schema are required.
   - What user roles interact with them (Student, Faculty, Dean/HOD, Admin, Counselor, Warden, External Verifier).
   - Exact mathematical models, algorithms, or state machines used.
   - Security, RBAC, tamper-proofing, and data privacy safeguards.

Write a structured, rigorous, comprehensive research document in clean Markdown.
"""

def main():
    print("Launching Hermes Agent in single-query headless mode for deep research...")
    output_file = os.path.join(os.path.dirname(__file__), '..', 'PROJ_DOCS', 'HERMES_DEEP_RESEARCH.md')
    
    # Run hermes chat -q with a reasonable timeout
    cmd = ["hermes", "chat", "-q", RESEARCH_PROMPT]
    
    try:
        proc = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=180, # 3 minute timeout
            encoding='utf-8',
            errors='replace'
        )
        
        output = proc.stdout
        if proc.returncode != 0:
            print(f"Hermes exited with code {proc.returncode}")
            print("STDERR:", proc.stderr)
        
        # Save to markdown file
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(output)
            
        print(f"✓ Research successfully captured and saved to: {output_file}")
        print(f"Captured {len(output.splitlines())} lines of deep research.")
        
    except subprocess.TimeoutExpired:
        print("Hermes research command timed out after 180s. Killing process.")
        sys.exit(1)
    except Exception as e:
        print(f"Error running Hermes: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()
