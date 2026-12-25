# AcademiaX Phased Implementation Plan (Phases 7–10)
**Role:** Chief Software Architect  
**Target Architecture:** Next.js (App Router) / Node.js + TypeScript, `better-sqlite3`, Tailwind CSS / Lucide icons, Playwright E2E verification.

---

## Architectural Conventions & Global Standards

### Global Security & Tenancy Rules
1. **Multi-Tenancy & RBAC Enforcement**:
   - Every table must carry `tenant_id TEXT NOT NULL`.
   - Every request context validates session claims against an explicit RBAC matrix: `STUDENT`, `FACULTY`, `HOD`, `DEAN`, `SUPER_ADMIN`.
   - Unauthorized attempts return HTTP `403 Forbidden` with `{ "error": "FORBIDDEN_INSUFFICIENT_ROLE", "required": [...] }`.
2. **Database Integrity**:
   - Foreign keys enabled via `PRAGMA foreign_keys = ON;` on every DB initialization/connection.
   - All relational entities use strict cascade rules (`ON DELETE CASCADE` or `ON DELETE RESTRICT`).
   - All timestamps stored in ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SS.SSSZ`).
3. **Data Authenticity**:
   - Production API endpoints reject all mocked payload stubs. Data must be computed from persisted SQLite records.
4. **Verification Protocol**:
   - **Level 1 (Direct API/Backend Test)**: Written in `tsx`, testing CRUD, edge-cases, validation boundaries, and state transitions.
   - **Level 2 (Headless Browser E2E Test)**: Playwright test script executing cross-role actions, checking accessibility, data tables, and capturing output screenshots into `test-results/artifacts/`.

---

## Phase 7: Outcome-Based Education (OBE) & Continuous Accreditation Ledger
*(Synthesizing USP 1: Continuous Outcome & Accreditation Attainment Ledger + USP 2: Constraint-Solving Degree Pathway Simulator & ABC Engine)*

### 1. Objective and Core "Why"
- **Objective**: Transform accreditation from a high-stress, retrospective multi-year scramble into an automated, real-time ledger driven by question-level evaluation, alongside an automated Degree Pathway and Academic Bank of Credits (ABC) engine complying with NEP 2020 multi-entry/exit mandates.
- **Institutional Value**: Eliminates up to 90% of manual preparation time for NBA (Tier-I/II), NAAC (Criterion 2), and ABET accreditation visits. Guarantees students make optimal prerequisite-compliant course choices and allows seamless credit transfer verification under national frameworks.

### 2. Implementation Specifications

#### A. Database Tables & Schema (SQLite)
```sql
CREATE TABLE IF NOT EXISTS obe_course_outcomes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  code TEXT NOT NULL, -- e.g., 'CO1', 'CO2'
  description TEXT NOT NULL,
  bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
  target_percentage REAL NOT NULL DEFAULT 60.0, -- Threshold % for attainment
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_obe_co_course ON obe_course_outcomes(tenant_id, course_id);

CREATE TABLE IF NOT EXISTS obe_program_outcomes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  code TEXT NOT NULL, -- e.g., 'PO1', 'PO2', 'PSO1'
  description TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_obe_po_program ON obe_program_outcomes(tenant_id, program_id);

CREATE TABLE IF NOT EXISTS obe_co_po_matrix (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  co_id TEXT NOT NULL,
  po_id TEXT NOT NULL,
  correlation_level INTEGER NOT NULL CHECK(correlation_level IN (1, 2, 3)), -- 1: Slight, 2: Moderate, 3: Substantial
  justification TEXT,
  FOREIGN KEY (co_id) REFERENCES obe_course_outcomes(id) ON DELETE CASCADE,
  FOREIGN KEY (po_id) REFERENCES obe_program_outcomes(id) ON DELETE CASCADE,
  UNIQUE(tenant_id, co_id, po_id)
);

CREATE TABLE IF NOT EXISTS obe_assessment_components (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  offering_id TEXT NOT NULL, -- Course offering instance
  name TEXT NOT NULL, -- e.g., 'Internal Assessment 1', 'End Sem Exam'
  max_marks REAL NOT NULL,
  weightage REAL NOT NULL, -- Direct assessment contribution weight (0.0 to 1.0)
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS obe_sub_questions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  assessment_id TEXT NOT NULL,
  question_number TEXT NOT NULL, -- e.g., 'Q1(a)', 'Q2'
  co_id TEXT NOT NULL,
  max_marks REAL NOT NULL,
  bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
  FOREIGN KEY (assessment_id) REFERENCES obe_assessment_components(id) ON DELETE CASCADE,
  FOREIGN KEY (co_id) REFERENCES obe_course_outcomes(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_obe_subq_assessment ON obe_sub_questions(tenant_id, assessment_id);

CREATE TABLE IF NOT EXISTS obe_student_submarks (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  sub_question_id TEXT NOT NULL,
  marks_obtained REAL NOT NULL,
  evaluated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sub_question_id) REFERENCES obe_sub_questions(id) ON DELETE CASCADE,
  UNIQUE(tenant_id, student_id, sub_question_id)
);
CREATE INDEX IF NOT EXISTS idx_obe_student_submarks ON obe_student_submarks(tenant_id, student_id, sub_question_id);

-- Degree Pathway & ABC Engine
CREATE TABLE IF NOT EXISTS degree_pathway_prereqs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  prereq_course_id TEXT NOT NULL,
  min_grade_point REAL NOT NULL DEFAULT 4.0,
  is_strict INTEGER NOT NULL DEFAULT 1 CHECK(is_strict IN (0, 1)), -- 1: Hard block, 0: Advisory corequisite
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (prereq_course_id) REFERENCES courses(id) ON DELETE RESTRICT,
  UNIQUE(tenant_id, course_id, prereq_course_id)
);

CREATE TABLE IF NOT EXISTS abc_credit_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  apaar_abc_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  credits INTEGER NOT NULL,
  awarding_institution TEXT NOT NULL,
  grade_earned TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('PENDING_VERIFICATION', 'ACCEPTED', 'REJECTED')),
  exit_level_qualifier TEXT CHECK(exit_level_qualifier IN ('CERTIFICATE', 'DIPLOMA', 'BACHELOR_DEGREE', 'HONORS_RESEARCH')),
  verified_by TEXT,
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_abc_ledger_student ON abc_credit_ledger(tenant_id, student_id);
```

#### B. Backend REST APIs
- `GET /api/obe/courses/:courseId/matrix`: Returns COs, POs, and correlation weights.
- `POST /api/obe/evaluations/batch-submarks`: Batch insert/update question-level marks.
  ```json
  // Request
  {
    "assessmentId": "asm_102",
    "entries": [
      { "studentId": "std_01", "subQuestionId": "sub_q1a", "marksObtained": 4.5 },
      { "studentId": "std_01", "subQuestionId": "sub_q1b", "marksObtained": 3.0 }
    ]
  }
  // Response: { "status": "SUCCESS", "recordsProcessed": 2 }
  ```
- `GET /api/obe/courses/:courseId/attainment`: Computes dynamic CO attainment and PO projection.
- `POST /api/pathway/simulate`: Validates a proposed semester plan against the prerequisite DAG and NEP exit qualifications.
  ```json
  // Request
  {
    "studentId": "std_01",
    "proposedCourseIds": ["CS301", "CS302", "CS303"]
  }
  // Response
  {
    "eligible": false,
    "violations": [
      { "courseId": "CS303", "missingPrereq": "CS201", "rule": "Strict prerequisite unmet: Data Structures (Grade >= 4.0 required)" }
    ],
    "potentialExitQualifiers": ["DIPLOMA"]
  }
  ```

#### C. Algorithmic Rules & Attainment Equations
1. **Sub-Question CO Attainment**:
   For each student $s \in S$, for a given Course Outcome $CO_k$:
   $$Score(s, CO_k) = \frac{\sum_{q \in Q_{CO_k}} Marks(s, q)}{\sum_{q \in Q_{CO_k}} MaxMarks(q)}$$
   Let $T$ be the benchmark target percentage (e.g., $0.60$).
   $$\text{Attainment } \% (CO_k) = \frac{|\{s \in S \mid Score(s, CO_k) \ge T\}|}{|S|} \times 100$$
   Attainment Level:
   - Level 3: $\ge 70\%$ of students achieve $\ge T$.
   - Level 2: $60\% \le \text{rate} < 70\%$.
   - Level 1: $50\% \le \text{rate} < 60\%$.
   - Level 0: $< 50\%$.
2. **Overall PO Attainment via Correlation Matrix**:
   $$PO_m = \frac{\sum_{k} \left(\text{AttainmentLevel}(CO_k) \times Matrix(CO_k, PO_m)\right)}{\sum_{k} Matrix(CO_k, PO_m)}$$
3. **NEP Degree Exit Engine**:
   - Certificate: $\ge 40$ completed credits with Foundation coursework.
   - Diploma: $\ge 80$ completed credits with Core prerequisites.
   - Bachelor's Degree: $\ge 120$ completed credits fulfilling major depth.
   - Honors/Research: $\ge 160$ credits including 8-credit dissertation and research methodology.

#### D. Frontend UI Views
- **Faculty View**: Sub-question marks grading grid with inline CO tag tooltips; real-time visual progress bar indicating attainment targets.
- **HOD/Dean View**: Interactive CO-PO Attainment Heatmap; one-click export for NBA/NAAC SSR Table Criteria format.
- **Student View**: Academic Degree Pathway interactive DAG graph; "What-If" course planner displaying satisfied vs. missing prerequisites and APAAR credit sync status.

---

## Phase 8: Cryptographic Examination Vault & Algorithmic Paper Generator
*(Synthesizing USP 4: Cryptographic Question Vault & Bloom-Balanced Exam Paper Generator)*

### 1. Objective and Core "Why"
- **Objective**: Neutralize examination leaks and eliminate cognitive bias in exam paper creation by coupling an algorithmic Knapsack-based Bloom's Taxonomy balanced question selector with Shamir's Secret Sharing ($k$-of-$n$ threshold decryption) and dynamic steganographic/chaff watermarking.
- **Institutional Value**: Protects institutional reputation against catastrophic examination leaks. Guarantees balanced cognitive evaluation across difficulty, syllabus modules, and Bloom levels without manual favoritism.

### 2. Implementation Specifications

#### A. Database Tables & Schema (SQLite)
```sql
CREATE TABLE IF NOT EXISTS exam_question_bank (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  encrypted_content BLOB NOT NULL, -- AES-256-GCM ciphertext of question body & assets
  iv TEXT NOT NULL,
  auth_tag TEXT NOT NULL,
  module_index INTEGER NOT NULL, -- e.g., Module 1 to 5
  bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
  difficulty_score REAL NOT NULL CHECK(difficulty_score BETWEEN 0.1 AND 1.0),
  marks REAL NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_qb_search ON exam_question_bank(tenant_id, course_id, module_index, bloom_level);

CREATE TABLE IF NOT EXISTS exam_paper_templates (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  total_marks REAL NOT NULL,
  duration_minutes INTEGER NOT NULL,
  blueprint_rules TEXT NOT NULL, -- JSON specifying module marks & Bloom distribution percentages
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exam_papers (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  template_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('DRAFT', 'LOCKED_QUORUM', 'RELEASED_DECRYPTED', 'SUPERSEDED')),
  encrypted_master_key BLOB NOT NULL, -- Master key encrypted; unlockable only via Shamir reassembly
  shamir_threshold INTEGER NOT NULL DEFAULT 3,
  shamir_total_shares INTEGER NOT NULL DEFAULT 5,
  paper_manifest TEXT NOT NULL, -- Encrypted JSON list of selected question IDs and section assignments
  checksum TEXT NOT NULL,
  generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (template_id) REFERENCES exam_paper_templates(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS exam_custody_shares (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  paper_id TEXT NOT NULL,
  custodian_user_id TEXT NOT NULL,
  custodian_role TEXT NOT NULL CHECK(custodian_role IN ('DEAN_EVAL', 'COE', 'EXTERNAL_CHIEF', 'HOD', 'PRINCIPAL')),
  share_index INTEGER NOT NULL,
  encrypted_share_payload TEXT NOT NULL,
  has_authorized INTEGER NOT NULL DEFAULT 0 CHECK(has_authorized IN (0, 1)),
  authorized_at TEXT,
  FOREIGN KEY (paper_id) REFERENCES exam_papers(id) ON DELETE CASCADE,
  FOREIGN KEY (custodian_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(tenant_id, paper_id, custodian_user_id)
);

CREATE TABLE IF NOT EXISTS exam_download_audit (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  paper_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  center_code TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  watermark_hash TEXT NOT NULL,
  steganographic_seed TEXT NOT NULL,
  accessed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (paper_id) REFERENCES exam_papers(id) ON DELETE CASCADE
);
```

#### B. Backend REST APIs
- `POST /api/exam/questions`: Ingest and encrypt question into vault using AES-256-GCM.
- `POST /api/exam/papers/generate`: Run Knapsack balance solver to create a candidate exam paper and distribute Shamir keys.
  ```json
  // Request
  {
    "templateId": "tmpl_midsem_cs101",
    "custodians": [
      { "userId": "usr_coe", "role": "COE" },
      { "userId": "usr_dean", "role": "DEAN_EVAL" },
      { "userId": "usr_ext", "role": "EXTERNAL_CHIEF" }
    ],
    "threshold": 3
  }
  // Response
  {
    "paperId": "exam_pap_981",
    "status": "LOCKED_QUORUM",
    "checksum": "sha256_e82bc9...",
    "sharesGenerated": 3,
    "requiredQuorum": 3
  }
  ```
- `POST /api/exam/papers/:paperId/authorize`: Custodian posts their secret share or approves with their private signature.
- `GET /api/exam/papers/:paperId/render-secure`: Verifies $k$-of-$n$ approvals, decrypts in-memory, injects zero-width steganographic Unicode watermark + visual micro-dots uniquely identifying the printing center/user, and outputs the protected PDF.

#### C. Algorithmic Optimization & Cryptography Rules
1. **Knapsack Balanced Formulation**:
   Minimize objective function $Z$ over selected questions $x_i \in \{0, 1\}$:
   $$Z = \alpha \sum_{m} \left| \sum_i marks_i x_i \mathbb{I}_{m_i=m} - M_m \right| + \beta \sum_{b} \left| \sum_i marks_i x_i \mathbb{I}_{b_i=b} - B_b \right| + \gamma \left| \frac{\sum_i diff_i x_i}{\sum_i x_i} - D_{\text{target}} \right|$$
   Subject to:
   $$\sum_{i} marks_i \cdot x_i = \text{TotalMarks}$$
2. **Shamir Secret Quorum ($k=3, n=5$)**:
   The AES-256 master symmetric key $K$ is treated as the secret $a_0 \in \mathbb{F}_p$.
   Polynomial $f(x) = a_0 + a_1 x + a_2 x^2 \pmod p$.
   $K$ can only be reconstructed if $\ge 3$ distinct points $(x_i, f(x_i))$ are supplied by certified custodians through Lagrange interpolation.
3. **Anti-Leak Forensics**:
   Every rendered document embeds non-printable zero-width space variations (`\u200B`, `\u200C`, `\u200D`) encoding the center code, timestamp, and custodian ID in every paragraph.

#### D. Frontend UI Views
- **COE (Controller of Examinations) Command Center**: Shamir quorum status board showing live check-ins of key custodians; paper generation constraint tuner.
- **Faculty Question Depositor**: Encrypted question ingestion view with live Bloom classification validator and formula/LaTeX renderer.
- **Center Superintendent Portal**: Countdown-locked secure print interface requiring instant OTP/quorum unlock, displaying center-specific watermark previews.

---

## Phase 9: Multi-Signal Retention Sentinel & Faculty Workload Equilibrium
*(Synthesizing USP 3: Multi-Signal Retention Sentinel + USP 5: Workload Equilibrium & Faculty Burnout Ledger)*

### 1. Objective and Core "Why"
- **Objective**: Prevent student dropouts before academic failure manifests by aggregating non-intrusive peripheral signals (dining swipes, LMS clicks, library checkouts, fee delays), while simultaneously measuring real faculty cognitive load (teaching, committee duties, continuous grading) to prevent educator burnout and automate unbiased tenure/promotion dossier generation.
- **Institutional Value**: Directly improves NIRF/Accreditation graduation outcomes and retention rates. Mitigates faculty turnover by democratizing administrative work allocations and ending subjective performance appraisals.

### 2. Implementation Specifications

#### A. Database Tables & Schema (SQLite)
```sql
-- Retention Sentinel
CREATE TABLE IF NOT EXISTS sentinel_event_logs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  source_channel TEXT NOT NULL CHECK(source_channel IN ('LMS_LOGIN', 'DINING_SWIPE', 'LIBRARY_ACCESS', 'FEE_PAYMENT', 'ATTENDANCE')),
  event_timestamp TEXT NOT NULL,
  metadata TEXT, -- JSON details (e.g., location, time of day, amount)
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sentinel_student_channel ON sentinel_event_logs(tenant_id, student_id, source_channel, event_timestamp);

CREATE TABLE IF NOT EXISTS sentinel_student_risk_profiles (
  student_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  composite_risk_score REAL NOT NULL DEFAULT 0.0 CHECK(composite_risk_score BETWEEN 0.0 AND 100.0),
  dining_anomalies_score REAL NOT NULL DEFAULT 0.0,
  lms_decay_score REAL NOT NULL DEFAULT 0.0,
  fee_friction_score REAL NOT NULL DEFAULT 0.0,
  attendance_drop_score REAL NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL CHECK(status IN ('HEALTHY', 'MONITORING', 'ELEVATED_RISK', 'CRITICAL_INTERVENTION')),
  assigned_advisor_id TEXT,
  last_evaluated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_advisor_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_sentinel_risk_status ON sentinel_student_risk_profiles(tenant_id, status, composite_risk_score);

-- Faculty Workload & Promotion Engine
CREATE TABLE IF NOT EXISTS faculty_workload_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  faculty_id TEXT NOT NULL,
  term_id TEXT NOT NULL,
  activity_category TEXT NOT NULL CHECK(activity_category IN ('DIRECT_TEACHING', 'LAB_SUPERVISION', 'GRADING_COGNITIVE', 'COMMITTEE_SERVICE', 'RESEARCH_SPONSORED')),
  description TEXT NOT NULL,
  hours_per_week REAL NOT NULL,
  weight_factor REAL NOT NULL DEFAULT 1.0, -- Multiplier (e.g., 1.5 for large enrollment courses)
  verified_by_hod INTEGER NOT NULL DEFAULT 0 CHECK(verified_by_hod IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_workload_fac ON faculty_workload_ledger(tenant_id, faculty_id, term_id);

CREATE TABLE IF NOT EXISTS faculty_dossier_milestones (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  faculty_id TEXT NOT NULL,
  milestone_type TEXT NOT NULL CHECK(milestone_type IN ('PUB_SCOPUS', 'PATENT', 'PHD_GUIDED', 'TEACHING_INDEX', 'GRANT_SANCTIONED')),
  points_awarded REAL NOT NULL,
  audit_ref TEXT,
  awarded_date TEXT NOT NULL,
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_dossier_fac ON faculty_dossier_milestones(tenant_id, faculty_id);
```

#### B. Backend REST APIs
- `POST /api/sentinel/events/ingest`: High-throughput ingestion of campus peripheral telemetry.
- `GET /api/sentinel/students/at-risk`: Returns prioritized student intervention cohort.
  ```json
  // Response
  {
    "count": 1,
    "students": [
      {
        "studentId": "std_109",
        "compositeRiskScore": 78.4,
        "status": "ELEVATED_RISK",
        "primaryDrivers": ["LMS engagement drop -72% over 14 days", "3 consecutive missed dining hall meals"],
        "assignedAdvisor": "Dr. Sarah Jenkins"
      }
    ]
  }
  ```
- `POST /api/sentinel/interventions/log`: Advisor logs action (e.g., counselling, bursary check).
- `GET /api/workload/faculty/:facultyId/equilibrium`: Aggregates weekly hours against AICTE/UGC workload norms (e.g., 40 hrs/week cap).
- `POST /api/workload/dossier/generate`: Builds an automated PBAS (Performance-Based Appraisal System) / UGC CAS tenure scorecard.

#### C. Algorithmic Equations & Risk Inference
1. **Dynamic Decay Scoring for Student Sentinel**:
   Let $\Delta t$ be days elapsed since last activity in channel $c$.
   $$Decay_c = 1.0 - e^{-\lambda_c \Delta t}$$
   Composite Risk Score:
   $$R = w_{\text{lms}} Decay_{\text{lms}} + w_{\text{dining}} Decay_{\text{dining}} + w_{\text{fee}} Friction_{\text{fee}} + w_{\text{att}} Drop_{\text{att}}$$
   Where weights $\sum w = 100$.
   - $R < 30$: `HEALTHY`
   - $30 \le R < 60$: `MONITORING`
   - $60 \le R < 80$: `ELEVATED_RISK`
   - $R \ge 80$: `CRITICAL_INTERVENTION`
2. **Faculty Burnout Equilibrium Index**:
   $$\text{Load} = \sum_{j} (\text{Hours}_j \times \text{Weight}_j)$$
   If $\text{Load} > 48 \text{ hours/week}$, trigger automatic HOD alert for rebalancing course and committee assignments.

#### D. Frontend UI Views
- **Dean of Student Affairs / Counselor Hub**: Triage feed of at-risk students with longitudinal sparklines (LMS trend vs. meal swipe presence); encrypted case note logger.
- **HOD Faculty Allocation Workbench**: Heatmap showing overloaded vs. underutilized faculty members across departments; drag-and-drop course-load equalizer.
- **Faculty Self-Service**: Weekly load breakdown visualizer; one-click PDF export of auto-compiled UGC/AICTE CAS promotion dossier.

---

## Phase 10: Student Welfare Micro-Grant & Campus Voucher Arbiter
*(Synthesizing USP 6: Emergency Micro-Grant & Campus Voucher Arbiter)*

### 1. Objective and Core "Why"
- **Objective**: Deliver a dignified, friction-free emergency financial lifeline for students facing sudden personal or financial distress (family medical emergency, meal insecurity, book costs) via rapid automated 4-hour relief, alumni micro-pool matching, and closed-loop on-campus digital vouchers.
- **Institutional Value**: Completely bypasses bureaucratic 6-week committee approvals. Prevents unprompted emergency dropouts and guarantees donor funds cannot be diverted to unauthorized non-academic expenditures.

### 2. Implementation Specifications

#### A. Database Tables & Schema (SQLite)
```sql
CREATE TABLE IF NOT EXISTS micro_aid_pools (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL, -- e.g., 'Class of 2005 Emergency Student Relief', 'Hostel Mess Fund'
  total_donated REAL NOT NULL DEFAULT 0.0,
  available_balance REAL NOT NULL DEFAULT 0.0,
  sponsor_contact TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS micro_grant_requests (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  pool_id TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('MEAL_INSECURITY', 'MEDICAL_URGENT', 'STUDY_MATERIAL', 'TRANSIT_COMMUTE')),
  amount_requested REAL NOT NULL,
  justification TEXT NOT NULL,
  supporting_doc_ref TEXT,
  disbursement_type TEXT NOT NULL CHECK(disbursement_type IN ('CAMPUS_VOUCHER', 'DIRECT_EMERGENCY_LEDGER')),
  status TEXT NOT NULL CHECK(status IN ('SUBMITTED', 'PEER_VERIFIED', 'APPROVED_ESL', 'DISBURSED', 'REJECTED')),
  reviewer_id TEXT,
  disbursed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (pool_id) REFERENCES micro_aid_pools(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_grant_req ON micro_grant_requests(tenant_id, student_id, status);

CREATE TABLE IF NOT EXISTS campus_vouchers (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  grant_request_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  voucher_code TEXT NOT NULL UNIQUE, -- Cryptographically secure token
  initial_value REAL NOT NULL,
  remaining_balance REAL NOT NULL,
  vendor_category TEXT NOT NULL CHECK(vendor_category IN ('CAMPUS_DINING', 'BOOKSTORE', 'HEALTH_CENTER')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (grant_request_id) REFERENCES micro_grant_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_voucher_lookup ON campus_vouchers(tenant_id, voucher_code, vendor_category);

CREATE TABLE IF NOT EXISTS campus_voucher_redemptions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  voucher_id TEXT NOT NULL,
  merchant_id TEXT NOT NULL, -- Verified campus vendor
  amount_redeemed REAL NOT NULL,
  redemption_timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (voucher_id) REFERENCES campus_vouchers(id) ON DELETE RESTRICT
);
```

#### B. Backend REST APIs
- `POST /api/welfare/grants/apply`: Student submits relief application (capped at institutional max, e.g., ₹5,000 / $250).
- `POST /api/welfare/grants/:grantId/adjudicate`: Welfare arbiter / automated rule engine marks approval with instant escrow debit.
  ```json
  // Request
  {
    "action": "APPROVE",
    "vendorCategory": "CAMPUS_DINING",
    "disbursedAmount": 2000.0,
    "expiryDays": 14
  }
  // Response
  {
    "status": "DISBURSED",
    "voucherId": "vch_77182",
    "voucherCode": "AX-MEAL-89B20F",
    "availableBalance": 2000.0,
    "merchantCategory": "CAMPUS_DINING"
  }
  ```
- `POST /api/welfare/vouchers/redeem`: Campus vendor pos-terminal endpoint redeeming a voucher using bearer token and vendor terminal key.
- `GET /api/welfare/donors/:poolId/impact`: Anonymized donor report on students helped, average adjudication turnaround time, and funds disbursed.

#### C. Business Logic & State Machines
1. **4-Hour Emergency Fast-Track Protocol**:
   - If `category == 'MEAL_INSECURITY'` and `amount <= 2000` and `student.composite_risk_score >= 60`:
     Trigger immediate automated approval (`APPROVED_ESL`) and generate `CAMPUS_DINING` voucher without waiting for human arbiter, logging for retrospective audit.
2. **Closed-Loop Escrow Protection**:
   - Vouchers can only be honored by merchants matching `vendor_category`.
   - Any unspent funds past `expires_at` automatically revert back to `available_balance` of the parent `micro_aid_pools`.

#### D. Frontend UI Views
- **Student Emergency Portal**: Stigma-free, single-screen application for instant micro-relief; mobile-friendly QR voucher wallet with live balance.
- **Merchant POS View**: Single-input camera QR scanner / PIN verification web view for campus cafeteria and book depot cashiers.
- **Welfare Arbiter & Alumni Dashboard**: Rapid triage queue with 4-hour SLA countdown timers; donor transparency feed visualizing fund health.

---

## Technical Constraints for Coding Agents

1. **Foreign Keys & Cascades**:
   - Ensure `PRAGMA foreign_keys = ON;` runs on every new connection pool acquisition.
   - Restrict deletes on parent configuration records (`COs`, `Pools`, `Courses`) when live child ledger records exist.
2. **Security & RBAC Enforcement**:
   - No sensitive information (such as Shamir shares or student risk flags) may be exposed in general student/faculty API payloads.
   - Custodian identity keys must be protected with SHA-256 verification hashes.
3. **Mock Data Prohibition**:
   - All tests and API endpoints must interact with dynamic SQLite storage. Hardcoded JSON returns or dummy arrays in handlers are strictly forbidden.
4. **Mobile-Responsive & Accessible UI**:
   - All interfaces must be constructed with Tailwind CSS using WCAG 2.1 AA compliant contrast ratios, accessible ARIA tags, and zero layout overflow on mobile screens ($375\text{px}$ breakpoint).

---

## Dual-Level Verification Plan

### Level 1: Direct Backend Verification (`tsx`)

Create an executable test script `scripts/verify-phases-7-10.ts` that systematically executes tests against each phase:

```typescript
import { Database } from 'better-sqlite3';

// 1. Phase 7: OBE & Degree Pathway
// - Insert COs, POs, Sub-questions, and Student Submarks.
// - Execute attainment calculation and assert exact match with expected mathematical formulas.
// - Run Degree Pathway DAG simulator; assert strict prerequisite rejection.

// 2. Phase 8: Cryptographic Exam Vault
// - Encrypt questions using AES-256-GCM.
// - Split key into 3-of-5 Shamir shares.
// - Assert decryption FAILS with 2 shares.
// - Assert decryption SUCCEEDS with 3 shares and check integrity checksum.

// 3. Phase 9: Sentinel & Workload Ledger
// - Ingest simulated decay telemetry (missed dining, low LMS logins).
// - Execute risk scoring formula; assert state transition to ELEVATED_RISK.
// - Log 50 hours of faculty assignments; assert burnout equilibrium trigger.

// 4. Phase 10: Welfare Voucher Arbiter
// - Create aid pool with ₹10,000 balance.
// - Apply for ₹2,000 emergency dining grant; test fast-track approval rule.
// - Redeem ₹800 at merchant; assert voucher remaining balance is ₹1,200 and pool balance is decremented.
```

### Level 2: Headless Browser E2E Verification (`playwright`)

Create `tests/e2e/phases-7-10.spec.ts` executing end-to-end user journeys:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Phases 7-10 Verification Suite', () => {
  test('Phase 7: Faculty logs sub-question marks and views live CO attainment bar', async ({ page }) => {
    // Login as Faculty -> Open grading matrix -> Enter marks -> Verify attainment percentage updates
  });

  test('Phase 8: Quorum approval unlocks decrypted exam preview with watermark', async ({ page }) => {
    // Login as COE -> View locked paper -> Authorize 3 custodian shares -> Verify PDF generation and steganographic watermark presence
  });

  test('Phase 9: Counselor reviews Sentinel retention alert and logs intervention', async ({ page }) => {
    // Login as Advisor -> Open Sentinel dashboard -> Filter by ELEVATED_RISK -> Review decay breakdown -> Save case notes
  });

  test('Phase 10: Student applies for micro-voucher and merchant redeems via POS', async ({ page }) => {
    // Login as Student -> Submit meal assistance request -> Verify QR voucher appears in wallet -> Switch to Merchant view -> Redeem voucher code -> Verify balance updates
  });
});
```

---

## Execution Readiness

This blueprint provides the database schemas, mathematical equations, REST APIs, and test specifications required to build and verify Phases 7 through 10 of AcademiaX. Coding agents can proceed directly to writing migrations, routes, UI components, and test suites matching these exact contracts.