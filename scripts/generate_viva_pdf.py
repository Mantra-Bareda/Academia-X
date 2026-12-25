import os
from playwright.sync_api import sync_playwright
import fitz

HTML_PATH = os.path.abspath("uploads/viva_prep_temp.html")
PDF_PATH = os.path.abspath("AcademiaX_Viva_Prep_Guide.pdf")

SECTIONS = [
    {
        "tier": "SECTION 1",
        "title": "Project Overview, USP & Competitor Comparison",
        "badge": "High-Probability Opening Questions",
        "qas": [
            (
                "Q1. What is AcademiaX in one sentence, and what core problem does it solve?",
                "AcademiaX is an AI-powered Institutional ERP and Learning Platform built for Indian engineering universities. It unifies fragmented campus administration (attendance, fees, exams, placements) with syllabus-grounded AI study tools, tamper-resistant security, and predictive dropout prevention."
            ),
            (
                "Q2. Why did you build AcademiaX when systems like TCS iON, MasterSoft, Camu, and CollPoll already exist?",
                "Legacy ERPs like MasterSoft, TCS iON, Camu, and CollPoll act as passive 2010-era filing cabinets with zero AI remediation and heavy multi-server setups. AcademiaX unifies administration with proactive AI study recovery, cryptographic exam security, and a modern responsive UI."
            ),
            (
                "Q3. How does AcademiaX compare to global LMS tools like Canvas, Blackboard, and Google Classroom?",
                "Global tools lack Indian engineering constructs such as AICTE 75% attendance rules, 65%-75% condonation slabs, CIE/SEE mark splits, INR transport/hostel ledgers, and NBA/NAAC OBE matrices. AcademiaX supports all of these natively while running locally with zero cloud lock-in."
            ),
            (
                "Q4. What are the top 3 Unique Selling Propositions (USPs) of AcademiaX?",
                "First, a Closed-Loop Telemetry Engine that links low attendance or marks directly to AI Recovery Study Packs. Second, Shamir's (3, 5) Secret Sharing Exam Vault to prevent paper leaks. Third, automated NBA/NAAC OBE attainment paired with cost-controlled, syllabus-bounded AI pedagogy."
            ),
            (
                "Q5. What is the 'Closed-Loop Academic Telemetry Engine' in your architecture?",
                "Instead of keeping attendance and test marks passive, AcademiaX monitors them in real time to trigger actions automatically. When a student drops below 75% attendance or 50% unit marks, it surfaces targeted Recovery Study Packs and alerts the HOD's early-warning radar."
            ),
            (
                "Q6. Who are the target users (personas) of AcademiaX, and how is access separated?",
                "It supports 6 roles: Student, Faculty, Head of Department (HOD), Admin, Training & Placement Officer (TPO), and Finance/Welfare staff. Role-Based Access Control (RBAC) via signed JWT tokens ensures each user only sees and mutates authorized routes and data."
            ),
            (
                "Q7. How does AcademiaX align with AICTE, NBA/NAAC, and NEP 2020 mandates?",
                "It enforces AICTE's 75% attendance threshold and 65%-75% condonation rules, automates NBA/NAAC Course Outcome (CO) and Program Outcome (PO) attainment calculations, and tracks NEP 2020 multi-entry/multi-exit credits via an Academic Bank of Credits (ABC) pathway."
            ),
        ]
    },
    {
        "tier": "SECTION 2",
        "title": "Basic Architecture & Technology Stack",
        "badge": "Foundational Engineering Questions",
        "qas": [
            (
                "Q8. What is your complete technology stack?",
                "The frontend uses React 18, TypeScript, Vite, Tailwind CSS, and KaTeX for math rendering. The backend uses Node.js, Express, Zod validation, JWT authentication, and PDFKit, backed by SQLite (better-sqlite3) and verified with Playwright E2E tests."
            ),
            (
                "Q9. Why did you choose React with TypeScript and Vite for the frontend?",
                "React provides modular reusable components for multi-role dashboards, while TypeScript enforces compile-time type safety across API payloads and state. Vite delivers sub-second Hot Module Replacement during development and optimized production bundles."
            ),
            (
                "Q10. Why did you choose SQLite (better-sqlite3) instead of MySQL or MongoDB?",
                "SQLite runs embedded with zero external database server overhead, making institutional deployment effortless while still supporting full relational ACID transactions and foreign keys. Using better-sqlite3 in Write-Ahead Logging (WAL) mode gives high concurrent read/write speed."
            ),
            (
                "Q11. How does your 3-tier architecture work from a user click to database storage?",
                "Tier 1 (React SPA) sends authenticated REST JSON requests with a Bearer JWT token. Tier 2 (Express API) validates payloads with Zod, checks RBAC permissions and rate limits, and runs business logic. Tier 3 (SQLite) commits normalized 3NF records atomically."
            ),
            (
                "Q12. How are authentication and password security handled?",
                "Passwords are salted and hashed using bcryptjs before storage, never stored in plaintext. Upon login, the server issues an HMAC-signed JSON Web Token (JWT) containing user ID and role claims, verified by Express middleware on every protected route."
            ),
            (
                "Q13. Why did you include KaTeX and Markdown support across notes and tests?",
                "Engineering subjects rely heavily on equations, algorithms, and code blocks that break in plain text. Integrating KaTeX and Markdown renders crisp mathematical formulas and formatted code directly in AI notes, doubt answers, and exam questions."
            ),
            (
                "Q14. How did you make the application responsive across devices?",
                "We used mobile-first Tailwind CSS breakpoints, collapsible navigation drawers on small screens, and responsive table/card layouts. We also verified key views like the Fee Ledger across desktop, tablet, and mobile viewports using automated Playwright tests."
            ),
            (
                "Q15. What is the difference between CIE and SEE in your grading module?",
                "CIE (Continuous Internal Evaluation) tracks mid-semester tests, quizzes, and assignments managed by faculty throughout the term. SEE (Semester End Evaluation) records final university exam scores, and both combine to compute SGPA/CGPA and OBE attainment."
            ),
            (
                "Q16. How do you handle non-teaching staff like TPO or Finance coordinators?",
                "HODs and Admins can delegate granular feature permissions (such as TPO placement drive access or Finance fee/welfare access) to staff accounts via RBAC flags. This keeps academic grading separate from placement and fee operations."
            ),
        ]
    },
    {
        "tier": "SECTION 3",
        "title": "Intermediate Features & Module Workflows",
        "badge": "Functional & Domain Questions",
        "qas": [
            (
                "Q17. How does the Attendance module prevent duplicate submissions and allow edits?",
                "Earlier, re-submitting attendance caused duplicate token errors; we replaced that with an atomic upsert and edit workflow. If a session is already saved for a date and lecture, faculty see an Edit option to update individual statuses cleanly with audit logging."
            ),
            (
                "Q18. What happens when a student's attendance drops below 75%?",
                "The Attendance Telemetry gauge turns amber (65%-74% condonation zone) or red (<65% detained risk) and calculates the exact number of consecutive lectures needed to reach 75%. It also triggers a 1-click Recovery Study Pack for missed units."
            ),
            (
                "Q19. How does the AI Study Hub generate notes, and how do you stop repeated API costs?",
                "Students can generate structured, topic-wise notes for any syllabus unit, but only once per unit; the output is saved in SQLite so they can revisit and edit it anytime without re-calling the AI. Faculty can generate up to 3 times per unit per day."
            ),
            (
                "Q20. How does the Student Doubt Assistant prevent off-topic queries and spam?",
                "Hidden system prompts bind the AI strictly to the selected subject name and syllabus, instructing it to refuse unrelated questions. Additionally, a rate limiter caps students at a maximum of 3 doubts per minute to prevent spamming and control API costs."
            ),
            (
                "Q21. How does the AI Practice Quiz feature help students prepare for exams?",
                "Students can generate 1 hard 10-question MCQ practice set per unit per day with detailed explanations. Every attempt, score, and explanation is persisted in the database so students can review mistakes anytime without regenerating the quiz."
            ),
            (
                "Q22. What governance do Faculty have over AI-generated notes and question banks?",
                "Faculty notes support a Draft vs. Published workflow: drafts stay hidden until the teacher edits, approves, and publishes them, replacing any older version so students see only one clean note per unit. Question banks can also be saved as multiple sets."
            ),
            (
                "Q23. How does your Test Portal evaluate both MCQ and Written (Subjective) answers?",
                "MCQs are auto-graded instantaneously against the faculty's answer key. For written questions, the AI compares the student's response against the faculty's model answer using subject-aware prompts—strict on spelling for English, and focused on logic/content for programming."
            ),
            (
                "Q24. What oversight do HODs and Admins have over tests and study notes?",
                "HODs and Admins can view real-time participation metrics: how many students attempted a test, how many viewed published notes, and drill down into the exact list of students who missed or have not yet attempted a test."
            ),
            (
                "Q25. How does the Dynamic Fee Ledger handle Transport, Hostel, and Day-Scholar students?",
                "The ledger dynamically filters fee heads based on each student's profile flags. Bus commuters see their route transport fee, hostel boarders see room and mess charges, and day scholars without campus amenities see only core tuition and exam fees."
            ),
            (
                "Q26. How do the Training & Placement (TPO) and Resume AI modules work?",
                "Authorized TPO staff can create placement drives with CGPA and backlog eligibility filters and track applicants. Students can upload their resume once per day to get a dual-axis ATS analysis covering both visual design and technical content, with upgrade suggestions."
            ),
            (
                "Q27. What is the Emergency Welfare & Digital Voucher Wallet?",
                "Students facing sudden financial or medical hardship can submit confidential aid requests. Admins can review risk context and disburse digital micro-vouchers (for tuition relief, meals, or lab kits) that reconcile directly with the financial ledger."
            ),
            (
                "Q28. How does the NEP 2020 Degree Pathway module work?",
                "It tracks earned semester credits against NEP 2020 exit milestones: Undergraduate Certificate (Year 1), Diploma (Year 2), Bachelor's Degree (Year 3), and Honors/Research Degree (Year 4), syncing credit totals with the Academic Bank of Credits (ABC) structure."
            ),
        ]
    },
    {
        "tier": "SECTION 4",
        "title": "High-Level Security, Algorithms & Verification",
        "badge": "Deep Technical & Viva Differentiators",
        "qas": [
            (
                "Q29. How does your time-locked attendance check-in prevent proxy attendance?",
                "Faculty launch a session that generates a short-lived cryptographic challenge token (rolling nonce) paired with classroom geolocation bounds. Student submissions must verify both the live nonce and campus radius before the attendance record is committed."
            ),
            (
                "Q30. What is Shamir's Secret Sharing, and why did you use a (3, 5) threshold in the Exam Vault?",
                "Shamir's Secret Sharing splits a secret key into n=5 mathematical shares such that any k=3 shares can reconstruct it, while 2 or fewer reveal zero information. Using (3, 5) across Dean, HOD, Exam Controller, Expert, and Registrar eliminates single-person paper leaks."
            ),
            (
                "Q31. How is the Exam Vault's AES-256 key reconstructed during exam unlock?",
                "The question paper is encrypted with a 256-bit AES key, and its 5 shares are distributed as points on a quadratic polynomial f(x) mod p. When any 3 authorized officials submit their shares, Lagrange polynomial interpolation recovers f(0) to decrypt the paper."
            ),
            (
                "Q32. How does the Predictive Retention Sentinel calculate a student's dropout risk score?",
                "It computes a composite score (0-100) from weighted signals: attendance deficit (35%), continuous internal assessment failure rate (30%), fee delinquency (20%), and portal inactivity (15%). Scores above 65 flag the student on the HOD/Admin intervention radar."
            ),
            (
                "Q33. How does the Automated OBE engine calculate CO and PO attainment?",
                "Every test question and assignment is tagged to Course Outcomes (CO1-CO6) and Bloom's levels. The engine aggregates CIE and SEE scores per CO against target thresholds to compute direct attainment percentages and map them to Program Outcomes (PO1-PO12)."
            ),
            (
                "Q34. How does the Bloom's Taxonomy Matrix Builder help faculty design balanced exams?",
                "It provides an interactive Unit x Difficulty x Bloom's Level (L1 Remember to L6 Create) matrix with live mark tally balancing. Faculty generate a synchronized Question Paper, Marking Scheme, and Model Answer Key in seconds instead of hours."
            ),
            (
                "Q35. How do you control Generative AI costs and prevent system abuse?",
                "We combine three safeguards: per-minute rate limiting (3 doubts/min), daily quotas (1 practice quiz/unit/day, 1 resume check/day, 3 faculty note generations/unit/day), and persistent SQLite caching so generated notes and quizzes are reused."
            ),
            (
                "Q36. How is your database schema designed for integrity and performance?",
                "The SQLite database uses 24+ tables normalized to Third Normal Form (3NF) with strict foreign key constraints and indexed lookup columns. Running in WAL mode allows concurrent reads while keeping multi-step updates (like fee payments) ACID-safe."
            ),
            (
                "Q37. How did you verify that all features work without regressions?",
                "We built TypeScript client and server builds (0 errors) alongside 12 automated master integration and Playwright headless browser test suites. These verify login flows, attendance edits, AI rate limits, fee breakdowns, OBE calculations, and responsive UI."
            ),
            (
                "Q38. What is the future scope of AcademiaX beyond this PBL submission?",
                "Future upgrades include multi-modal LLMs for timestamped video lecture indexing, Soulbound Tokens (SBTs) on academic blockchains for tamper-proof degree verification, and a Genetic Algorithm engine for automated conflict-free campus timetabling."
            ),
        ]
    }
]

def build_html():
    sections_html = ""
    for sec in SECTIONS:
        cards_html = ""
        for q, a in sec["qas"]:
            cards_html += f"""
            <div class="qa-card">
                <div class="q-text">{q}</div>
                <div class="a-text">{a}</div>
            </div>
            """
        sections_html += f"""
        <div class="section-block">
            <div class="section-header">
                <div>
                    <span class="tier-label">{sec["tier"]}</span>
                    <h2>{sec["title"]}</h2>
                </div>
                <span class="section-badge">{sec["badge"]}</span>
            </div>
            {cards_html}
        </div>
        """

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>AcademiaX — PBL Viva Preparation Guide</title>
<style>
  @page {{
    size: A4;
    margin: 14mm 14mm 16mm 14mm;
  }}
  * {{
    box-sizing: border-box;
  }}
  body {{
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 0;
    line-height: 1.42;
    font-size: 9.5pt;
  }}
  .hero {{
    border: 1.5px solid #1e293b;
    border-radius: 8px;
    padding: 14px 16px;
    background: #f8fafc;
    margin-bottom: 12px;
  }}
  .hero-top {{
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 8px;
    margin-bottom: 8px;
  }}
  .hero h1 {{
    margin: 0;
    font-size: 16pt;
    color: #0f172a;
    letter-spacing: -0.3px;
  }}
  .hero-sub {{
    margin: 2px 0 0 0;
    font-size: 9.5pt;
    color: #334155;
    font-weight: 600;
  }}
  .meta-pill {{
    background: #0f172a;
    color: #ffffff;
    font-size: 8pt;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 4px;
    white-space: nowrap;
  }}
  .overview-grid {{
    display: grid;
    grid-template-columns: 1.35fr 1fr;
    gap: 10px;
    font-size: 8.5pt;
  }}
  .overview-box {{
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 8px 10px;
  }}
  .overview-box h3 {{
    margin: 0 0 4px 0;
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: #1e293b;
  }}
  .overview-box p, .overview-box ul {{
    margin: 0;
    padding-left: 14px;
    color: #334155;
  }}
  .overview-box p {{
    padding-left: 0;
  }}
  .team-line {{
    margin-top: 8px;
    padding-top: 6px;
    border-top: 1px dashed #cbd5e1;
    font-size: 8.3pt;
    color: #334155;
    display: flex;
    justify-content: space-between;
  }}
  .section-block {{
    margin-top: 12px;
  }}
  .section-header {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #0f172a;
    color: #ffffff;
    padding: 6px 11px;
    border-radius: 6px;
    margin-bottom: 8px;
    page-break-after: avoid;
    break-after: avoid;
  }}
  .tier-label {{
    font-size: 7.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: #94a3b8;
    display: block;
  }}
  .section-header h2 {{
    margin: 0;
    font-size: 11pt;
    font-weight: 700;
    color: #ffffff;
  }}
  .section-badge {{
    font-size: 7.8pt;
    background: #1e293b;
    border: 1px solid #475569;
    color: #e2e8f0;
    padding: 2px 7px;
    border-radius: 4px;
  }}
  .qa-card {{
    border: 1px solid #cbd5e1;
    border-left: 3.5px solid #0f172a;
    border-radius: 5px;
    padding: 7px 10px;
    margin-bottom: 6.5px;
    background: #ffffff;
    page-break-inside: avoid;
    break-inside: avoid;
  }}
  .q-text {{
    font-weight: 700;
    font-size: 9.4pt;
    color: #0f172a;
    margin-bottom: 3px;
  }}
  .a-text {{
    font-size: 8.9pt;
    color: #334155;
    line-height: 1.38;
  }}
</style>
</head>
<body>

<div class="hero">
  <div class="hero-top">
    <div>
      <h1>AcademiaX — PBL Viva Preparation &amp; System Guide</h1>
      <div class="hero-sub">Intelligent Enterprise Academic Management &amp; AI-Powered Institutional ERP Platform</div>
    </div>
    <div class="meta-pill">38 Q&amp;As | 4 Tiers</div>
  </div>
  <div class="overview-grid">
    <div class="overview-box">
      <h3>What Is AcademiaX? (15-Second Pitch)</h3>
      <p>
        An all-in-one, role-based college ERP and AI learning platform tailored for Indian engineering institutions. It bridges administrative compliance (75% AICTE attendance, fee ledgers, OBE CO-PO attainment, placements) with syllabus-grounded AI notes, automated grading, predictive dropout alerts, and a Shamir (3,5) cryptographic exam vault.
      </p>
    </div>
    <div class="overview-box">
      <h3>Core Tech &amp; Competitor Edge</h3>
      <ul>
        <li><strong>Stack:</strong> React 18, TypeScript, Tailwind, KaTeX, Node.js, Express, SQLite (WAL), JWT, Playwright.</li>
        <li><strong>Beats Legacy ERPs:</strong> Replaces passive tools (TCS iON, MasterSoft, Camu, CollPoll, SAP) with closed-loop AI study recovery &amp; zero-trust exam security.</li>
      </ul>
    </div>
  </div>
  <div class="team-line">
    <span><strong>Team:</strong> Mantra Bareda (25ENG3CAI1054) &bull; Deepika Patidar (25ENG3CAI1025) &bull; Janvi Mujawadiya (25ENG3CAI1049)</span>
    <span><strong>Dept. of CSE, Mandsaur University (2025–26)</strong></span>
  </div>
</div>

{sections_html}

</body>
</html>
"""
    os.makedirs(os.path.dirname(HTML_PATH), exist_ok=True)
    with open(HTML_PATH, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote HTML to {HTML_PATH}")

def render_pdf():
    build_html()
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto(f"file:///{HTML_PATH.replace(os.sep, '/')}", wait_until="networkidle")
        page.pdf(
            path=PDF_PATH,
            format="A4",
            print_background=True,
            margin={"top": "12mm", "bottom": "14mm", "left": "12mm", "right": "12mm"},
            display_header_footer=True,
            header_template="<div></div>",
            footer_template=(
                '<div style="width:100%; text-align:center; font-family:Segoe UI, Arial, sans-serif; '
                'font-size:8pt; color:#64748b;">'
                'AcademiaX PBL Viva Preparation Guide &nbsp;|&nbsp; Page <span class="pageNumber"></span> of <span class="totalPages"></span>'
                '</div>'
            )
        )
        browser.close()

    doc = fitz.open(PDF_PATH)
    print(f"Generated PDF: {PDF_PATH} | Pages: {len(doc)} | Size: {os.path.getsize(PDF_PATH)/1024:.1f} KB")
    doc.close()

if __name__ == "__main__":
    render_pdf()
