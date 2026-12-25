-- DDL Schema: server/db/schema.sql
-- AcademiaX AI - All 15 Tables + Indexes with WAL Mode

PRAGMA foreign_keys = ON;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  enrollment_id TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR', 'STAFF')),
  department TEXT NOT NULL,
  semester INTEGER,
  section TEXT,
  avatar_url TEXT,
  permissions_json TEXT DEFAULT '[]',
  designation TEXT DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Courses
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  department TEXT NOT NULL,
  semester INTEGER NOT NULL,
  credits INTEGER NOT NULL DEFAULT 4,
  faculty_id TEXT NOT NULL,
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Syllabus Units
CREATE TABLE IF NOT EXISTS syllabus_units (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  topics_json TEXT NOT NULL, -- JSON array of strings
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 4. Course Enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  semester INTEGER NOT NULL,
  academic_year TEXT NOT NULL,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(student_id, course_id)
);

-- 5. Attendance Logs
CREATE TABLE IF NOT EXISTS attendance_logs (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  date TEXT NOT NULL, -- YYYY-MM-DD
  status TEXT NOT NULL CHECK(status IN ('PRESENT', 'ABSENT', 'EXCUSED')),
  conducted_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(student_id, course_id, date)
);

-- 6. Continuous Internal Evaluation (CIE) Marks
CREATE TABLE IF NOT EXISTS cie_marks (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  unit_test_1 REAL NOT NULL DEFAULT 0,
  unit_test_2 REAL NOT NULL DEFAULT 0,
  assignment_score REAL NOT NULL DEFAULT 0,
  total_internal REAL NOT NULL DEFAULT 0,
  max_internal REAL NOT NULL DEFAULT 50,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(student_id, course_id)
);

-- 7. Study Materials (Provenance Hub)
CREATE TABLE IF NOT EXISTS study_materials (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  file_type TEXT NOT NULL DEFAULT 'PDF',
  file_url TEXT NOT NULL,
  file_size TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  is_approved_for_ai INTEGER NOT NULL DEFAULT 1,
  content_snippet TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- 8. Doubts Lifecycle Pipeline
CREATE TABLE IF NOT EXISTS doubts (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('SUBMITTED', 'AI_DRAFTED', 'ESCALATED', 'VERIFIED_PUBLISHED')),
  ai_draft_answer TEXT,
  faculty_verified_answer TEXT,
  verified_by_faculty_id TEXT,
  is_published_faq INTEGER NOT NULL DEFAULT 0,
  citations_json TEXT, -- JSON array of strings
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by_faculty_id) REFERENCES users(id)
);

-- 9. Assignments (Faculty Question Sheets & Instructions)
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  unit_number INTEGER NOT NULL,
  due_date TEXT NOT NULL,
  max_marks REAL NOT NULL DEFAULT 50,
  teacher_pdf_url TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 9b. Assignment Submissions (Split-Screen Evaluator Workbench)
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  assignment_id TEXT,
  assignment_title TEXT NOT NULL,
  student_id TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
  text_content TEXT NOT NULL,
  code_snippet TEXT,
  similarity_score REAL NOT NULL DEFAULT 0,
  rubric_json TEXT NOT NULL, -- JSON array of criteria
  overall_feedback TEXT,
  faculty_review_status TEXT NOT NULL DEFAULT 'PENDING' CHECK(faculty_review_status IN ('PENDING', 'GRADED')),
  total_marks_awarded REAL,
  total_max_marks REAL NOT NULL DEFAULT 50,
  student_pdf_url TEXT,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE SET NULL
);

-- 10. Question Papers (Bloom's Taxonomy Matrix Output)
CREATE TABLE IF NOT EXISTS question_papers (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  exam_title TEXT NOT NULL,
  total_marks INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  bloom_matrix_json TEXT NOT NULL,
  paper_json TEXT NOT NULL,
  marking_scheme_json TEXT NOT NULL,
  model_answers_json TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 11. HOD / Faculty Counseling Interventions
CREATE TABLE IF NOT EXISTS interventions (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  logged_by TEXT NOT NULL,
  action_taken TEXT NOT NULL,
  notes TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (logged_by) REFERENCES users(id)
);

-- 12. Fee Records & Transactions (₹ INR)
CREATE TABLE IF NOT EXISTS fee_records (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  semester INTEGER NOT NULL,
  academic_year TEXT NOT NULL,
  tuition_fee REAL NOT NULL,
  exam_fee REAL NOT NULL,
  lab_fee REAL NOT NULL,
  library_fee REAL NOT NULL,
  total_amount REAL NOT NULL,
  amount_paid REAL NOT NULL,
  balance_due REAL NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('PAID', 'PENDING', 'PARTIAL')),
  payment_date TEXT,
  receipt_number TEXT,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 13. Institutional Policy Rules
CREATE TABLE IF NOT EXISTS institutional_policies (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT
);

-- 14. Notifications & Broadcasts
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  target_role TEXT NOT NULL DEFAULT 'ALL',
  priority TEXT NOT NULL DEFAULT 'NORMAL',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 15. Recovery Study Packs (Closed-Loop Telemetry Engine)
CREATE TABLE IF NOT EXISTS recovery_packs (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  trigger_reason TEXT NOT NULL CHECK(trigger_reason IN ('ATTENDANCE_SHORTAGE', 'WEAK_INTERNAL_MARKS')),
  summary_notes TEXT NOT NULL,
  formula_sheet_json TEXT NOT NULL,
  key_questions_json TEXT NOT NULL,
  provenance_sources_json TEXT NOT NULL,
  generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 16. Exam Schedules (End-Semester & Sessional Examination Timetable)
CREATE TABLE IF NOT EXISTS exam_schedules (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  exam_type TEXT NOT NULL DEFAULT 'END_SEM',
  exam_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  hall TEXT NOT NULL,
  max_marks INTEGER NOT NULL DEFAULT 100,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 17. Exam Registrations / Forms & Hall Tickets
CREATE TABLE IF NOT EXISTS exam_registrations (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  semester INTEGER NOT NULL,
  academic_year TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'REGISTERED' CHECK(status IN ('REGISTERED', 'PENDING_APPROVAL', 'REJECTED')),
  hall_ticket_code TEXT NOT NULL,
  registered_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(student_id, semester, academic_year)
);

-- Indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_logs(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_course ON attendance_logs(course_id);
CREATE INDEX IF NOT EXISTS idx_doubts_course ON doubts(course_id);
CREATE INDEX IF NOT EXISTS idx_doubts_state ON doubts(state);
CREATE INDEX IF NOT EXISTS idx_cie_student ON cie_marks(student_id);
CREATE INDEX IF NOT EXISTS idx_materials_course ON study_materials(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_student ON fee_records(student_id);
CREATE INDEX IF NOT EXISTS idx_recovery_student ON recovery_packs(student_id);
CREATE INDEX IF NOT EXISTS idx_assignments_course ON assignments(course_id);
CREATE INDEX IF NOT EXISTS idx_exam_schedules_course ON exam_schedules(course_id);
CREATE INDEX IF NOT EXISTS idx_exam_reg_student ON exam_registrations(student_id);

-- ============================================================================
-- PHASE 7: Outcome-Based Education (OBE) & Degree Pathway (NEP 2020 / ABC)
-- ============================================================================

-- 18. OBE Course Outcomes (COs)
CREATE TABLE IF NOT EXISTS obe_course_outcomes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  course_id TEXT NOT NULL,
  code TEXT NOT NULL, -- 'CO1', 'CO2', etc.
  description TEXT NOT NULL,
  bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
  target_percentage REAL NOT NULL DEFAULT 60.0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_obe_co_course ON obe_course_outcomes(course_id);

-- 19. OBE Program Outcomes (POs / PSOs)
CREATE TABLE IF NOT EXISTS obe_program_outcomes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  department TEXT NOT NULL,
  code TEXT NOT NULL, -- 'PO1'..'PO12', 'PSO1', 'PSO2'
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_obe_po_dept ON obe_program_outcomes(department);

-- 20. CO-PO Correlation Matrix
CREATE TABLE IF NOT EXISTS obe_co_po_matrix (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  co_id TEXT NOT NULL,
  po_id TEXT NOT NULL,
  correlation_level INTEGER NOT NULL CHECK(correlation_level IN (1, 2, 3)), -- 1: Slight, 2: Moderate, 3: Substantial
  justification TEXT,
  FOREIGN KEY (co_id) REFERENCES obe_course_outcomes(id) ON DELETE CASCADE,
  FOREIGN KEY (po_id) REFERENCES obe_program_outcomes(id) ON DELETE CASCADE,
  UNIQUE(co_id, po_id)
);

-- 21. OBE Assessment Components (IA1, IA2, EndSem)
CREATE TABLE IF NOT EXISTS obe_assessment_components (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  max_marks REAL NOT NULL,
  weightage REAL NOT NULL DEFAULT 1.0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 22. OBE Sub-Questions (with bloom level & mapped CO)
CREATE TABLE IF NOT EXISTS obe_sub_questions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  assessment_id TEXT NOT NULL,
  question_number TEXT NOT NULL, -- 'Q1a', 'Q1b', 'Q2'
  co_id TEXT NOT NULL,
  max_marks REAL NOT NULL,
  bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
  FOREIGN KEY (assessment_id) REFERENCES obe_assessment_components(id) ON DELETE CASCADE,
  FOREIGN KEY (co_id) REFERENCES obe_course_outcomes(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_obe_subq_assessment ON obe_sub_questions(assessment_id);

-- 23. Student Sub-marks (Question-Level marks entry)
CREATE TABLE IF NOT EXISTS obe_student_submarks (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  student_id TEXT NOT NULL,
  sub_question_id TEXT NOT NULL,
  marks_obtained REAL NOT NULL,
  evaluated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sub_question_id) REFERENCES obe_sub_questions(id) ON DELETE CASCADE,
  UNIQUE(student_id, sub_question_id)
);
CREATE INDEX IF NOT EXISTS idx_obe_submarks_student ON obe_student_submarks(student_id);

-- 24. Degree Pathway Prerequisite DAG
CREATE TABLE IF NOT EXISTS degree_pathway_prereqs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  course_id TEXT NOT NULL,
  prereq_course_id TEXT NOT NULL,
  min_grade_point REAL NOT NULL DEFAULT 4.0,
  is_strict INTEGER NOT NULL DEFAULT 1 CHECK(is_strict IN (0, 1)),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (prereq_course_id) REFERENCES courses(id) ON DELETE RESTRICT,
  UNIQUE(course_id, prereq_course_id)
);

-- 25. Academic Bank of Credits (ABC / APAAR) Ledger
CREATE TABLE IF NOT EXISTS abc_credit_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  student_id TEXT NOT NULL,
  apaar_abc_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  credits INTEGER NOT NULL,
  awarding_institution TEXT NOT NULL,
  grade_earned TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK(status IN ('PENDING_VERIFICATION', 'ACCEPTED', 'REJECTED')),
  exit_level_qualifier TEXT CHECK(exit_level_qualifier IN ('CERTIFICATE', 'DIPLOMA', 'BACHELOR_DEGREE', 'HONORS_RESEARCH')),
  verified_by TEXT,
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_abc_student ON abc_credit_ledger(student_id);

-- ============================================================================
-- PHASE 8: Cryptographic Examination Vault & Algorithmic Paper Generator
-- ============================================================================

-- 26. Encrypted Question Bank
CREATE TABLE IF NOT EXISTS exam_question_bank (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  course_id TEXT NOT NULL,
  encrypted_content TEXT NOT NULL, -- AES-256-GCM ciphertext
  iv TEXT NOT NULL,
  auth_tag TEXT NOT NULL,
  module_index INTEGER NOT NULL, -- Module 1 to 5
  bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
  difficulty_score REAL NOT NULL CHECK(difficulty_score BETWEEN 0.1 AND 1.0),
  marks REAL NOT NULL,
  topic TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_qb_search ON exam_question_bank(course_id, module_index, bloom_level);

-- 27. Exam Paper Blueprint Templates
CREATE TABLE IF NOT EXISTS exam_paper_templates (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  total_marks REAL NOT NULL,
  duration_minutes INTEGER NOT NULL,
  blueprint_rules TEXT NOT NULL, -- JSON specifying module weights & Bloom distribution
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 28. Algorithmic Exam Papers & Shamir Key Custody
CREATE TABLE IF NOT EXISTS exam_papers (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  template_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('DRAFT', 'LOCKED_QUORUM', 'RELEASED_DECRYPTED', 'SUPERSEDED')),
  encrypted_master_key TEXT NOT NULL,
  master_key_salt TEXT NOT NULL,
  shamir_threshold INTEGER NOT NULL DEFAULT 3,
  shamir_total_shares INTEGER NOT NULL DEFAULT 5,
  paper_manifest TEXT NOT NULL, -- JSON list of selected question IDs & sections
  checksum TEXT NOT NULL,
  exam_date TEXT NOT NULL,
  generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (template_id) REFERENCES exam_paper_templates(id) ON DELETE RESTRICT
);

-- 29. Exam Custody Shares (Shamir Threshold Authorization)
CREATE TABLE IF NOT EXISTS exam_custody_shares (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  paper_id TEXT NOT NULL,
  custodian_user_id TEXT NOT NULL,
  custodian_name TEXT NOT NULL,
  custodian_role TEXT NOT NULL CHECK(custodian_role IN ('DEAN_EVAL', 'COE', 'EXTERNAL_CHIEF', 'HOD', 'PRINCIPAL')),
  share_index INTEGER NOT NULL,
  encrypted_share_payload TEXT NOT NULL,
  has_authorized INTEGER NOT NULL DEFAULT 0 CHECK(has_authorized IN (0, 1)),
  authorized_at TEXT,
  FOREIGN KEY (paper_id) REFERENCES exam_papers(id) ON DELETE CASCADE,
  FOREIGN KEY (custodian_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(paper_id, custodian_user_id)
);
CREATE INDEX IF NOT EXISTS idx_shares_paper ON exam_custody_shares(paper_id);

-- 30. Exam Download & Steganographic Watermark Audit
CREATE TABLE IF NOT EXISTS exam_download_audit (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  paper_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  center_code TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  watermark_hash TEXT NOT NULL,
  steganographic_seed TEXT NOT NULL,
  accessed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (paper_id) REFERENCES exam_papers(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_exam_audit_paper ON exam_download_audit(paper_id);

-- ============================================================================
-- PHASE 9: Multi-Signal Retention Sentinel & Faculty Workload Equilibrium
-- ============================================================================

-- 31. Retention Sentinel Telemetry Event Logs
CREATE TABLE IF NOT EXISTS sentinel_event_logs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  student_id TEXT NOT NULL,
  source_channel TEXT NOT NULL CHECK(source_channel IN ('LMS_LOGIN', 'DINING_SWIPE', 'LIBRARY_ACCESS', 'FEE_PAYMENT', 'ATTENDANCE')),
  event_timestamp TEXT NOT NULL,
  metadata TEXT, -- JSON details (e.g., location, time of day, amount, course_id)
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sentinel_student_channel ON sentinel_event_logs(student_id, source_channel, event_timestamp);

-- 32. Synthesized Student Risk Profiles
CREATE TABLE IF NOT EXISTS sentinel_student_risk_profiles (
  student_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  composite_risk_score REAL NOT NULL DEFAULT 0.0 CHECK(composite_risk_score BETWEEN 0.0 AND 100.0),
  dining_anomalies_score REAL NOT NULL DEFAULT 0.0,
  lms_decay_score REAL NOT NULL DEFAULT 0.0,
  fee_friction_score REAL NOT NULL DEFAULT 0.0,
  attendance_drop_score REAL NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL CHECK(status IN ('HEALTHY', 'MONITORING', 'ELEVATED_RISK', 'CRITICAL_INTERVENTION')),
  primary_drivers TEXT, -- JSON array of human-readable explanation strings
  assigned_advisor_id TEXT,
  last_evaluated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_advisor_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_sentinel_risk_status ON sentinel_student_risk_profiles(status, composite_risk_score);

-- 33. Sentinel Intervention / Counseling Case Logs
CREATE TABLE IF NOT EXISTS sentinel_interventions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  student_id TEXT NOT NULL,
  advisor_id TEXT NOT NULL,
  intervention_type TEXT NOT NULL CHECK(intervention_type IN ('ACADEMIC_TUTORING', 'WELLNESS_CHECK', 'FINANCIAL_AID_REFERRAL', 'HOSTEL_WARDEN_FOLLOWUP', 'MEAL_INSECURITY_RELIEF')),
  notes TEXT NOT NULL,
  follow_up_date TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (advisor_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sentinel_interventions_stu ON sentinel_interventions(student_id);

-- 34. Faculty Workload Equilibrium Ledger
CREATE TABLE IF NOT EXISTS faculty_workload_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  faculty_id TEXT NOT NULL,
  term_id TEXT NOT NULL,
  activity_category TEXT NOT NULL CHECK(activity_category IN ('DIRECT_TEACHING', 'LAB_SUPERVISION', 'GRADING_COGNITIVE', 'COMMITTEE_SERVICE', 'RESEARCH_SPONSORED')),
  description TEXT NOT NULL,
  hours_per_week REAL NOT NULL,
  weight_factor REAL NOT NULL DEFAULT 1.0,
  verified_by_hod INTEGER NOT NULL DEFAULT 0 CHECK(verified_by_hod IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_workload_fac ON faculty_workload_ledger(faculty_id, term_id);

-- 35. Faculty Tenure / PBAS Dossier Milestones
CREATE TABLE IF NOT EXISTS faculty_dossier_milestones (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  faculty_id TEXT NOT NULL,
  milestone_type TEXT NOT NULL CHECK(milestone_type IN ('PUB_SCOPUS', 'PATENT', 'PHD_GUIDED', 'TEACHING_INDEX', 'GRANT_SANCTIONED')),
  title TEXT NOT NULL,
  points_awarded REAL NOT NULL,
  audit_ref TEXT,
  awarded_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_dossier_fac ON faculty_dossier_milestones(faculty_id);

-- ============================================================================
-- PHASE 10: Student Welfare Micro-Grant & Campus Voucher Arbiter
-- ============================================================================

-- 36. Micro-Aid Escrow Pools (Alumni, Emergency Student Fund)
CREATE TABLE IF NOT EXISTS micro_aid_pools (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  name TEXT NOT NULL,
  total_donated REAL NOT NULL DEFAULT 0.0,
  available_balance REAL NOT NULL DEFAULT 0.0,
  sponsor_contact TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_aid_pools_tenant ON micro_aid_pools(tenant_id);

-- 37. Student Micro-Grant Applications
CREATE TABLE IF NOT EXISTS micro_grant_requests (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  student_id TEXT NOT NULL,
  pool_id TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('MEAL_INSECURITY', 'MEDICAL_URGENT', 'STUDY_MATERIAL', 'TRANSIT_COMMUTE')),
  amount_requested REAL NOT NULL,
  justification TEXT NOT NULL,
  supporting_doc_ref TEXT,
  disbursement_type TEXT NOT NULL DEFAULT 'CAMPUS_VOUCHER' CHECK(disbursement_type IN ('CAMPUS_VOUCHER', 'DIRECT_EMERGENCY_LEDGER')),
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK(status IN ('SUBMITTED', 'PEER_VERIFIED', 'APPROVED_ESL', 'DISBURSED', 'REJECTED')),
  reviewer_id TEXT,
  disbursed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (pool_id) REFERENCES micro_aid_pools(id) ON DELETE RESTRICT,
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_grant_req_stu ON micro_grant_requests(student_id, status);

-- 38. Closed-Loop Campus Digital Vouchers
CREATE TABLE IF NOT EXISTS campus_vouchers (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  grant_request_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  voucher_code TEXT NOT NULL UNIQUE,
  initial_value REAL NOT NULL,
  remaining_balance REAL NOT NULL,
  vendor_category TEXT NOT NULL CHECK(vendor_category IN ('CAMPUS_DINING', 'BOOKSTORE', 'HEALTH_CENTER')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (grant_request_id) REFERENCES micro_grant_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_voucher_lookup ON campus_vouchers(voucher_code, vendor_category);

-- 39. Campus Voucher POS Redemptions
CREATE TABLE IF NOT EXISTS campus_voucher_redemptions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
  voucher_id TEXT NOT NULL,
  merchant_id TEXT NOT NULL,
  amount_redeemed REAL NOT NULL,
  redemption_timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (voucher_id) REFERENCES campus_vouchers(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_redemptions_voucher ON campus_voucher_redemptions(voucher_id);

-- 40. Faculty & Course Tests / Quizzes (MCQ & Written)
CREATE TABLE IF NOT EXISTS faculty_tests (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  faculty_id TEXT NOT NULL,
  title TEXT NOT NULL,
  unit_number INTEGER,
  test_type TEXT NOT NULL CHECK(test_type IN ('MCQ', 'WRITTEN', 'HYBRID')),
  duration_minutes INTEGER DEFAULT 30,
  total_marks REAL NOT NULL,
  instructions TEXT,
  questions_json TEXT NOT NULL,
  is_published INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_faculty_tests_course ON faculty_tests(course_id, is_published);

-- 41. Student Test Submissions & AI Evaluation
CREATE TABLE IF NOT EXISTS student_test_attempts (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  score REAL NOT NULL,
  total_marks REAL NOT NULL,
  answers_json TEXT NOT NULL,
  ai_evaluation_json TEXT,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (test_id) REFERENCES faculty_tests(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_student_attempts ON student_test_attempts(test_id, student_id);

-- 42. Unit Study Notes (Faculty Published & Student Personal)
CREATE TABLE IF NOT EXISTS unit_study_notes (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL,
  author_id TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK(author_role IN ('FACULTY', 'STUDENT')),
  title TEXT NOT NULL,
  topic TEXT,
  content_markdown TEXT NOT NULL,
  is_published INTEGER DEFAULT 1,
  generation_count_today INTEGER DEFAULT 1,
  last_generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_unit_notes ON unit_study_notes(course_id, unit_number, author_role, is_published);

-- 43. Notes Readership Audit Logs
CREATE TABLE IF NOT EXISTS notes_view_logs (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (note_id) REFERENCES unit_study_notes(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_notes_view ON notes_view_logs(note_id, student_id);

-- 44. Daily Practice Question Sets with Explanations
CREATE TABLE IF NOT EXISTS student_practice_quizzes (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL,
  date_generated TEXT NOT NULL,
  questions_json TEXT NOT NULL,
  user_answers_json TEXT,
  score INTEGER DEFAULT 0,
  is_completed INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_practice_lookup ON student_practice_quizzes(student_id, course_id, unit_number, date_generated);

-- 45. Student Resume Dual-Pillar AI Audits (Design + Content)
CREATE TABLE IF NOT EXISTS student_resume_audits (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  audit_date TEXT NOT NULL, -- YYYY-MM-DD
  design_score REAL NOT NULL,
  content_score REAL NOT NULL,
  composite_score REAL NOT NULL,
  design_analysis_json TEXT NOT NULL,
  content_analysis_json TEXT NOT NULL,
  suggestions_json TEXT NOT NULL,
  raw_resume_text TEXT,
  file_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_resume_audit_date ON student_resume_audits(student_id, audit_date);



