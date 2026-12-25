# Technical Requirements Document (TRD): AcademiaX AI

## 1. System Architecture Diagram

```
+---------------------------------------------------------------------------------------+
|                                    CLIENT TIER                                        |
|  React 18 + Vite SPA | TypeScript | Tailwind CSS | Lucide React | Roboto Mono Font    |
|                                                                                       |
|  +--------------------+  +--------------------+  +------------------+  +-----------+  |
|  | Student Dashboard  |  | Faculty Dashboard  |  |  HOD Dashboard   |  | Admin UI  |  |
|  | (Recovery Packs,   |  | (Fast Attendance,  |  | (At-Risk Radar,  |  | (CRUD,    |  |
|  | AI Tutor, Fees,    |  | Rubric Workbench,  |  | Cohort Drift,    |  | CSV Roster|  |
|  | Gradebook, Doubts) |  | Bloom's Matrix)    |  | Trajectory Drawer|  | Policies) |  |
|  +--------------------+  +--------------------+  +------------------+  +-----------+  |
|                                                                                       |
|  [Global State / Context: AuthContext, ThemeContext, AIWorkspaceContext, ToastContext]|
+---------------------------------------------------------------------------------------+
                                           |
                                  HTTPS / REST + SSE
                                           v
+---------------------------------------------------------------------------------------+
|                                  SERVER TIER (Node.js)                                |
|  Express.js | TypeScript | JWT Auth Middleware | Zod Request Validation | CORS & Rate |
|                                                                                       |
|  +---------------------------------------------------------------------------------+  |
|  | API Routes:                                                                     |  |
|  | /api/auth       - Login, Register, Profile, Token Refresh                       |  |
|  | /api/students   - Overview, Attendance Tracker, Recovery Pack, Results, Fees    |  |
|  | /api/faculty    - Rosters, Mark Attendance, CIE Marks, Resource Uploader       |  |
|  | /api/hod        - Department KPIs, Risk Radar, Trajectory Log, Section Compare  |  |
|  | /api/admin      - User CRUD, CSV Bulk Import, Curriculum Config, Notifications  |  |
|  | /api/ai         - Tutor Chat, Notes Gen, Question Gen, Rubric Grader, Bloom Gen|  |
|  | /api/doubts     - Lifecycle Doubt Pipeline (Submit, Draft, Escalate, Verify)    |  |
|  +---------------------------------------------------------------------------------+  |
|                                           |                                           |
|         +---------------------------------+---------------------------------+         |
|         v                                                                   v         |
|  +-----------------------------------+            +--------------------------------+  |
|  |         PERSISTENCE TIER          |            |           AI SERVICE           |  |
|  |       SQLite (better-sqlite3)     |            |  Dual Mode Engine:             |  |
|  |  - Auto-migrated Tables           |            |  1. Real: OpenAI-Compatible    |  |
|  |  - Foreign Key Constraints        |            |     (${OPENAI_BASE_URL})       |  |
|  |  - Seed Data (Indian Eng. Context)|            |  2. Mock: High-Fidelity Schema |  |
|  |  - DB file: ./data/academia_x.db  |            |     Structured Generators      |  |
|  |                                   |            |     (Zero-key Offline Dev)     |  |
|  +-----------------------------------+            +--------------------------------+  |
+---------------------------------------------------------------------------------------+
```

## 2. Directory Structure

```
academia-x/
├── .env                          # Local credentials (PORT, JWT_SECRET, API Keys)
├── .env.example                  # Environment template
├── .gitignore                    # Node modules, dist, db, keys excluded
├── package.json                  # Root monorepo / npm scripts
├── tsconfig.json                 # Base TypeScript compiler settings
│
├── src/                          # Frontend Application (React 18 + Vite)
│   ├── index.html                # HTML entrypoint with font preloads
│   ├── main.tsx                  # React DOM mount & root provider wrapper
│   ├── App.tsx                   # Role-based route definitions & layout shell
│   ├── index.css                 # Tailwind directives, CSS variables & design tokens
│   │
│   ├── assets/                   # Static branding, logos, diagram graphics
│   ├── components/               # Shared Reusable UI Components
│   │   ├── common/               # Button, Input, Modal, Drawer, Table, Badge, Tabs
│   │   ├── layout/               # Header, Sidebar, RoleNav, ThemeToggle, UserMenu
│   │   ├── ai/                   # AIProvenancePill, AIChatWindow, AICommandBar (Ctrl+K)
│   │   └── telemetry/            # AttendanceGauge, RiskPill, MetricCard, ShortageBanner
│   │
│   ├── context/                  # React Context Providers
│   │   ├── AuthContext.tsx       # Current user, token, role routing & login/logout
│   │   ├── ThemeContext.tsx      # Dark (default) vs. Light theme toggle & persistence
│   │   ├── AIWorkspaceContext.tsx# Active AI drawer state, contextual pre-bindings
│   │   └── ToastContext.tsx      # High-tech notification banners & alerts
│   │
│   ├── pages/                    # Views by Role
│   │   ├── auth/                 # Login, Activation, ForgotPassword
│   │   ├── student/              # Overview, Attendance, Courses, Results, Fees, Doubts
│   │   ├── faculty/              # Courses, AttendanceMarker, CIEMarks, Evaluator, Bloom
│   │   ├── hod/                  # Overview, RiskRadar, SyllabusProgress, Analytics
│   │   ├── admin/                # Users, CSVImport, Curriculum, Policies, Broadcasts
│   │   └── shared/               # Universal AI Studio (Tutor, Notes, Questions)
│   │
│   ├── services/                 # API Client Functions
│   │   ├── api.ts                # Axios/Fetch base client with JWT interceptor
│   │   ├── authService.ts        # Auth requests
│   │   ├── studentService.ts     # Student portal API
│   │   ├── facultyService.ts     # Faculty portal API
│   │   ├── hodService.ts         # HOD analytics API
│   │   ├── adminService.ts       # Admin management API
│   │   └── aiService.ts          # AI generators & doubt resolution API
│   │
│   ├── types/                    # Shared TypeScript Types & Enums
│   │   └── index.ts              # Domain entities, API payloads, UI state interfaces
│   │
│   └── utils/                    # Academic calculators, formatters, date helpers
│       ├── academicCalc.ts       # AICTE 75% attendance simulator, SGPA/CGPA math
│       ├── currency.ts           # ₹ INR formatting (lakhs/thousands)
│       └── mockData.ts           # Client-side fallbacks & seed previews
│
├── server/                       # Backend Application (Node.js + Express)
│   ├── index.ts                  # Server entrypoint, middleware, port listening
│   ├── config.ts                 # Environment variable parsing & validation
│   │
│   ├── db/                       # Database Persistence Layer
│   │   ├── connection.ts         # better-sqlite3 database initialization
│   │   ├── schema.sql            # SQLite DDL schema creation script
│   │   ├── seed.ts               # Realistic Indian engineering college seed script
│   │   └── queries/              # Modular SQL query repositories
│   │
│   ├── middleware/               # Express Middlewares
│   │   ├── auth.ts               # JWT verification & RBAC role guards
│   │   ├── validation.ts         # Zod request body validation
│   │   └── errorHandler.ts       # Normalized JSON error responses
│   │
│   ├── routes/                   # API Route Handlers
│   │   ├── auth.routes.ts        # /api/auth
│   │   ├── student.routes.ts     # /api/students
│   │   ├── faculty.routes.ts     # /api/faculty
│   │   ├── hod.routes.ts         # /api/hod
│   │   ├── admin.routes.ts       # /api/admin
│   │   ├── ai.routes.ts          # /api/ai
│   │   └── doubt.routes.ts       # /api/doubts
│   │
│   ├── services/                 # Business Logic & AI Services
│   │   ├── aiEngine.ts           # Dual-mode AI dispatcher (OpenAI-compatible LLM or Mock)
│   │   ├── mockAIGenerator.ts    # Deterministic high-yield academic mock generator
│   │   ├── telemetryService.ts   # Attendance velocity & risk radar calculation
│   │   └── feeService.ts         # ₹ fee schedule and receipt generation
│   │
│   └── types/                    # Backend DTOs and Database Row Definitions
│       └── serverTypes.ts
│
└── PROJ_DOCS/                    # Project Documentation & Verification
    ├── RESEARCH_REPORT.md
    ├── PRD.md
    ├── TRD.md
    ├── UI_SPEC.md
    ├── BUILD_RULES.md
    ├── IMPLEMENTATION_PLAN.md
    └── screenshots/              # Playwright visual verification captures
```

## 3. Shared TypeScript Contracts & Domain Models

```typescript
// Shared Domain Models: src/types/index.ts

export type UserRole = 'STUDENT' | 'FACULTY' | 'HOD' | 'ADMINISTRATOR';

export interface User {
  id: string;
  email: string;
  enrollmentId: string; // e.g. "25ENG3CAI1025" or "FAC-CSE-042"
  fullName: string;
  role: UserRole;
  department: string;   // e.g. "Computer Science & Engineering (AI)"
  semester?: number;    // 1 to 8 (for students)
  section?: string;     // e.g. "A", "B"
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  code: string;         // e.g. "CS501"
  title: string;        // e.g. "Deep Learning & Neural Architectures"
  department: string;
  semester: number;
  credits: number;      // e.g. 4
  facultyId: string;
  facultyName: string;
  syllabusUnits: SyllabusUnit[];
}

export interface SyllabusUnit {
  unitNumber: number;   // 1 to 5
  title: string;        // e.g. "Unit 3: Recurrent Networks & Sequence Modeling"
  topics: string[];
  approvedMaterialsCount: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;         // YYYY-MM-DD
  status: 'PRESENT' | 'ABSENT' | 'EXCUSED';
  conductedBy: string;
}

export interface SubjectAttendanceSummary {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  conductedLectures: number;
  attendedLectures: number;
  percentage: number;
  status: 'SAFE' | 'CONDONATION_ZONE' | 'DETAINED'; // >=75% safe, 65-74% condonable, <65% detained
  classesNeededFor75: number;
  safeToBunk: number;
}

export interface CIEMarksRecord {
  id: string;
  studentId: string;
  courseId: string;
  unitTest1: number;    // Out of 20
  unitTest2: number;    // Out of 20
  assignmentScore: number; // Out of 10
  totalInternal: number;   // Out of 50
  maxInternal: number;
  isWeak: boolean;      // Trigger for Recovery Pack if < 25/50
}

export interface RecoveryStudyPack {
  id: string;
  studentId: string;
  courseId: string;
  courseCode: string;
  triggerReason: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS';
  generatedAt: string;
  summaryNotes: string;
  formulaSheet: string[];
  keyQuestions: {
    question: string;
    modelAnswer: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    bloomsLevel: string;
  }[];
  provenanceSources: {
    materialTitle: string;
    unitNumber: number;
    facultyVerified: boolean;
  }[];
}

export interface StudyMaterial {
  id: string;
  courseId: string;
  unitNumber: number;
  title: string;
  fileType: 'PDF' | 'DOCX' | 'TEXT';
  fileUrl: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
  isApprovedForAI: boolean; // Provenance Flag
  contentSnippet: string;
}

export type DoubtState = 'SUBMITTED' | 'AI_DRAFTED' | 'ESCALATED' | 'VERIFIED_PUBLISHED';

export interface DoubtItem {
  id: string;
  studentId: string;
  studentName: string;
  enrollmentId: string;
  courseId: string;
  courseCode: string;
  unitNumber: number;
  questionText: string;
  state: DoubtState;
  aiDraftAnswer?: string;
  facultyVerifiedAnswer?: string;
  verifiedByFacultyName?: string;
  isPublishedFAQ: boolean;
  createdAt: string;
  updatedAt: string;
  provenanceCitations: string[];
}

export interface RubricCriterion {
  id: string;
  name: string;        // e.g. "Technical Correctness & Architecture"
  maxMarks: number;     // e.g. 10
  awardedMarks: number; // Faculty finalized mark
  aiSuggestedMarks: number;
  aiReasoning: string;
  status: 'ACCEPTED' | 'ADJUSTED' | 'OVERRIDDEN';
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  courseCode: string;
  studentId: string;
  studentName: string;
  enrollmentId: string;
  submittedAt: string;
  textContent: string;
  codeSnippet?: string;
  similarityScore: number; // 0-100%
  rubricCriteria: RubricCriterion[];
  overallFeedback: string;
  facultyReviewStatus: 'PENDING' | 'GRADED';
  totalMarksAwarded?: number;
  totalMaxMarks: number;
}

export interface BloomMatrixCell {
  unitNumber: number;
  bloomLevel: 'L1_REMEMBER' | 'L2_UNDERSTAND' | 'L3_APPLY' | 'L4_ANALYZE' | 'L5_EVALUATE' | 'L6_CREATE';
  marksAssigned: number;
  questionCount: number;
}

export interface QuestionPaperOutput {
  id: string;
  examTitle: string;     // e.g. "Mid-Semester Assessment III"
  courseCode: string;
  courseTitle: string;
  totalMarks: number;
  durationMinutes: number;
  bloomDistribution: Record<string, number>;
  questions: {
    questionNumber: string; // e.g. "Q1(a)"
    unitNumber: number;
    bloomLevel: string;
    marks: number;
    questionText: string;
  }[];
  markingScheme: {
    questionNumber: string;
    markingPoints: string[];
    splitUp: string;
  }[];
  modelAnswers: {
    questionNumber: string;
    modelSolution: string;
    keyDiagramOrEquation?: string;
  }[];
}

export interface StudentRiskProfile {
  studentId: string;
  fullName: string;
  enrollmentId: string;
  department: string;
  semester: number;
  section: string;
  aggregateAttendance: number;
  attendanceVelocity: number; // % change over past 14 days
  averageCIEPercentage: number;
  unresolvedDoubtsCount: number;
  compositeRiskScore: number; // 0-100 scale
  riskTier: 'HIGH' | 'MEDIUM' | 'LOW';
  interventions: {
    id: string;
    loggedBy: string;
    date: string;
    actionTaken: string;
    notes: string;
  }[];
}

export interface FeeTransaction {
  id: string;
  studentId: string;
  enrollmentId: string;
  semester: number;
  academicYear: string;
  tuitionFee: number;
  examFee: number;
  labFee: number;
  libraryFee: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: 'PAID' | 'PENDING' | 'PARTIAL';
  paymentDate?: string;
  receiptNumber?: string;
}
```

## 4. REST & SSE API Specifications

### 4.1 Authentication Endpoints (`/api/auth`)
- `POST /api/auth/login`:
  - Request: `{ loginId: string, password: string }` (accepts Email or Enrollment ID).
  - Response: `{ token: string, user: User }`.
- `POST /api/auth/activate`:
  - Request: `{ enrollmentId: string, activationCode: string, newPassword: string }`.
  - Response: `{ success: boolean, message: string }`.
- `GET /api/auth/me`:
  - Header: `Authorization: Bearer <token>`.
  - Response: `{ user: User }`.

### 4.2 Student Endpoints (`/api/students`)
- `GET /api/students/overview`:
  - Response: `{ cgpa: number, sgpa: number, overallAttendance: number, enrolledCourses: number, feeStatus: string, notifications: Notification[] }`.
- `GET /api/students/attendance`:
  - Response: `{ subjects: SubjectAttendanceSummary[], aggregate: number, condonationEligibility: boolean }`.
- `GET /api/students/recovery-pack/:courseId`:
  - Response: `RecoveryStudyPack`.
- `POST /api/students/recovery-pack/generate`:
  - Request: `{ courseId: string, triggerReason: string }`.
  - Response: `RecoveryStudyPack`.
- `GET /api/students/results`:
  - Response: `{ results: CIEMarksRecord[], sgpaHistory: { semester: number, sgpa: number }[], weakUnits: string[] }`.
- `GET /api/students/fees`:
  - Response: `{ fees: FeeTransaction[], currentDue: number }`.

### 4.3 Faculty Endpoints (`/api/faculty`)
- `GET /api/faculty/courses`:
  - Response: `{ courses: Course[] }`.
- `GET /api/faculty/roster/:courseId`:
  - Response: `{ students: (User & { attendancePct: number, cieScore: number })[] }`.
- `POST /api/faculty/attendance/batch`:
  - Request: `{ courseId: string, date: string, records: { studentId: string, status: 'PRESENT' | 'ABSENT' }[] }`.
  - Response: `{ success: boolean, markedCount: number, newlyShortlistedCount: number }`.
- `POST /api/faculty/cie/batch`:
  - Request: `{ courseId: string, records: { studentId: string, unitTest1: number, unitTest2: number, assignmentScore: number }[] }`.
  - Response: `{ success: boolean, updatedCount: number }`.
- `POST /api/faculty/resources/upload`:
  - Request: `multipart/form-data` with courseId, unitNumber, title, isApprovedForAI, file.
  - Response: `{ material: StudyMaterial }`.

### 4.4 Faculty AI Workbenches (`/api/faculty/ai`)
- `POST /api/faculty/ai/bloom-matrix/generate`:
  - Request: `{ courseId: string, totalMarks: number, matrix: BloomMatrixCell[] }`.
  - Response: `QuestionPaperOutput`.
- `GET /api/faculty/evaluator/submissions/:assignmentId`:
  - Response: `{ submissions: AssignmentSubmission[] }`.
- `POST /api/faculty/evaluator/grade`:
  - Request: `{ submissionId: string, rubricCriteria: RubricCriterion[], feedback: string }`.
  - Response: `{ success: boolean, submission: AssignmentSubmission }`.

### 4.5 Doubt Pipeline Endpoints (`/api/doubts`)
- `GET /api/doubts?courseId=...&state=...`:
  - Response: `{ doubts: DoubtItem[] }`.
- `POST /api/doubts/submit`:
  - Request: `{ courseId: string, unitNumber: number, questionText: string }`.
  - Response: `DoubtItem` (immediately drafted with Course AI).
- `POST /api/doubts/:id/escalate`:
  - Request: `{ id: string }`.
  - Response: `DoubtItem` with status `ESCALATED`.
- `POST /api/doubts/:id/verify`:
  - Request: `{ id: string, verifiedAnswer: string, publishFAQ: boolean }`.
  - Response: `DoubtItem` with status `VERIFIED_PUBLISHED`.

### 4.6 HOD Intelligence Endpoints (`/api/hod`)
- `GET /api/hod/overview`:
  - Response: `{ aggregateAttendance: number, totalStudents: number, totalFaculty: number, averageCIE: number, syllabusProgressPct: number }`.
- `GET /api/hod/risk-radar`:
  - Response: `{ profiles: StudentRiskProfile[] }`.
- `POST /api/hod/interventions/log`:
  - Request: `{ studentId: string, actionTaken: string, notes: string }`.
  - Response: `{ success: boolean, loggedAt: string }`.
- `GET /api/hod/cohort-comparison`:
  - Response: `{ sections: { section: string, attendanceAvg: number, cieAvg: number, passingRate: number }[] }`.

### 4.7 Admin Operations Endpoints (`/api/admin`)
- `GET /api/admin/users`:
  - Query: `?role=...&page=1&limit=20&search=...`.
  - Response: `{ users: User[], total: number }`.
- `POST /api/admin/users/csv-import`:
  - Request: `multipart/form-data` with CSV file.
  - Response: `{ importedCount: number, errors: string[] }`.
- `GET /api/admin/policies`:
  - Response: `{ attendanceThreshold: number, condonationFloor: number, condonationFee: number, currentAcademicYear: string }`.
- `PUT /api/admin/policies`:
  - Request: `{ attendanceThreshold: number, condonationFloor: number, condonationFee: number }`.
  - Response: `{ success: boolean }`.
- `POST /api/admin/notifications/broadcast`:
  - Request: `{ title: string, message: string, targetRole: string, priority: 'NORMAL' | 'URGENT' }`.
  - Response: `{ broadcastedCount: number }`.

## 5. Database Schema (SQLite / `better-sqlite3`)

```sql
-- DDL Schema: server/db/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  enrollment_id TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR')),
  department TEXT NOT NULL,
  semester INTEGER,
  section TEXT,
  avatar_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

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

CREATE TABLE IF NOT EXISTS syllabus_units (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  topics_json TEXT NOT NULL, -- JSON array of strings
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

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

CREATE TABLE IF NOT EXISTS assignment_submissions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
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
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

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

CREATE TABLE IF NOT EXISTS institutional_policies (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  target_role TEXT NOT NULL DEFAULT 'ALL',
  priority TEXT NOT NULL DEFAULT 'NORMAL',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_logs(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_course ON attendance_logs(course_id);
CREATE INDEX IF NOT EXISTS idx_doubts_course ON doubts(course_id);
CREATE INDEX IF NOT EXISTS idx_doubts_state ON doubts(state);
CREATE INDEX IF NOT EXISTS idx_cie_student ON cie_marks(student_id);
CREATE INDEX IF NOT EXISTS idx_materials_course ON study_materials(course_id);
```

## 6. AI Dual-Mode Integration Engine

```
                          +------------------------+
                          | User Request / Trigger |
                          +------------------------+
                                       |
                                       v
                     +-----------------------------------+
                     |   Is OPENAI_API_KEY set in .env?  |
                     |   (Unified Provider Gateway)       |
                     +-----------------------------------+
                                  /         \
                            YES  /           \  NO / Blank
                                v             v
            +--------------------------+  +--------------------------+
            | Live API Engine          |  | High-Fidelity Mock Engine|
            | - Google Gemini 2.5/3    |  | - Deterministic schema-  |
            | - OpenAI GPT-4o-mini     |  |   grounded curriculum    |
            | - responseSchema (JSON)  |  |   generators             |
            | - Provenance validation  |  | - Pre-computed Indian    |
            | - 3-retry backoff        |  |   B.Tech engineering     |
            +--------------------------+  |   subject knowledge      |
                                \         +--------------------------+
                                 \             /
                                  v           v
                          +------------------------+
                          | Unified JSON Response  |
                          | (Source Pills + Data)  |
                          +------------------------+
```

### 6.1 Mock Generator Design
When `OPENAI_API_KEY` is blank in `.env`, `mockAIGenerator.ts` generates structured, realistic academic outputs for:
- **Personal AI Tutor**: Context-specific explanations with exact references to syllabus units and formulas (e.g., Backpropagation equations, gradient descent optimizers).
- **AI Notes Generator**: Complete markdown notes with definitions, key properties, complexity tables, and review questions.
- **AI Question Generator**: Multiple choice questions with distractors and explanations, as well as 10-mark descriptive analytical problems.
- **Rubric Evaluator**: Rubric criteria scoring (Technical Correctness, Grammar, Code Quality) with line-by-line feedback annotations.
- **Bloom's Matrix Builder**: Synchronized Question Paper, Detailed Marking Scheme, and Model Answer Key for the specified mark breakdown.

## 7. Security, Error Handling & Edge Cases

### 7.1 Security & Auth
- Passwords hashed using `bcrypt` (10 rounds).
- JWT signed with `HS256` using `JWT_SECRET`; expires in 7 days.
- Role-based route guards prevent horizontal and vertical privilege escalation.
- Strict input validation using `Zod` schemas for all incoming JSON requests.

### 7.2 Error Response Format
All API errors return a standard JSON envelope:
```json
{
  "success": false,
  "error": {
    "code": "ATTENDANCE_RECORD_EXISTS",
    "message": "Attendance for course CS501 on date 2026-11-17 has already been recorded.",
    "details": []
  }
}
```

### 7.3 Key Edge Cases Handled
1. **Attendance Boundary (Exactly 75.0%)**: System accurately marks as `SAFE`; condonation is strictly reserved for `<75.0%` down to `65.0%`.
2. **Zero Lectures Conducted**: Prevents division-by-zero errors in attendance percentage calculations by defaulting to 100.0%.
3. **Empty Roster Submissions**: Bulk attendance handles empty or missing student checkboxes gracefully without dropping records.
4. **Bloom's Matrix Imbalance**: Frontend builder prevents generation if total assigned marks does not equal the target exam total (e.g., 50 marks).
5. **Simultaneous Role Sessions**: Multi-role accounts are handled strictly via the authenticated user's assigned role enum.

---

## 8. Master Higher-Ed ERP & Deep Tech Architecture (Phases 1–10)

### 8.1 API Surface Directory
- `/api/admissions` (Phase 1): Inquiries, composite merit ranking, application fee settlement, seat matrix, provisional allocation, PRN issuance.
- `/api/timetable` (Phase 2): Master weekly slots, lab batch partitioning (`BATCH_A1`, `BATCH_A2`), smart room IoT swapper, conflict prevention, emergency shift propagation, iCal calendar feeds.
- `/api/finance` (Phase 3): 3-installment fee schedules, scholarship waivers, automated ₹50/day late penalty accrual, Tally Prime XML & SAP Daybook RFC/BAPI exports.
- `/api/certificates` (Phase 4): 6-type instant certificate generation, SHA-256 digital signatures, verification QR codes, Document Vault with DigiLocker verification.
- `/api/campus-services` (Phase 5): Hostel room matrix & grievances, nutritional mess menus & absence rebates, library ILS/OPAC search, campus bus GPS fleet telemetry.
- `/api/placement` (Phase 6): Tier-1 to Super Dream recruitment drives, automated ATS resume scoring (0-100), alumni directory & 1-on-1 mentorship bookings, institutional placement command.
- `/api/obe` & `/api/pathway` (Phase 7): Continuous question-level CO/PO attainment, NBA Tier-I/NAAC audit generator, DAG prerequisite dependency solver, Student "What-If" course simulator, APAAR Academic Bank of Credits (ABC) ledger.
- `/api/exam` & `/api/exam-crypto` (Phase 8): AES-256-GCM encrypted question vault, Shamir Secret Sharing ($k=3, n=5$) over GF(257), multi-objective dynamic programming Knapsack exam paper optimizer, zero-width steganographic Unicode watermark tracking (`\u200B`, `\u200C`, `\u200D`), decrypted center superintendent print desk.
- `/api/sentinel` & `/api/workload` (Phase 9): Multi-channel telemetry ingestion (LMS logins, dining RFID swipes, attendance deficit, fee friction), exponential time-decay disengagement modeling, counselor triage cases, faculty cognitive workload ledger, AICTE burnout radar ($>48.0\text{ h/wk}$), UGC 7th Pay Commission CAS PBAS promotion dossier generator with SHA-256 cryptographic proof.
- `/api/welfare` (Phase 10): Alumni and institutional micro-aid escrow pools, 4-hour emergency fast-track protocol (meal insecurity $\le ₹2,000$ instant auto-approval), closed-loop digital campus vouchers, cashier POS terminal register with live balance debiting and receipt generation, anonymized donor transparency impact analytics.

### 8.2 Database Schema Architecture (39 Tables)
The system operates on an ACID-compliant SQLite schema configured with `PRAGMA foreign_keys = ON;` and WAL mode:
1. `users` (RBAC accounts, bcrypt hashes, department, semester, section)
2. `courses` (Course metadata, credits, syllabus)
3. `syllabus_units` (Modular breakdown)
4. `enrollments` (Student course mappings)
5. `attendance_logs` (Lecture timestamps, status)
6. `recovery_study_packs` (Condone packs, practice problem state)
7. `cie_marks` (Continuous Internal Evaluation component scores)
8. `doubts` (Smart doubt pipeline, faculty verification)
9. `lead_captures` (Admissions CRM inquiries)
10. `merit_lists` (Merit scores, composite ranks)
11. `admission_applications` (Full application dossier, fees)
12. `admission_seat_allotments` (Quota seats, provisional offer letters)
13. `classrooms` (Room inventory, capacities, projector/AC/lab status)
14. `timetable_slots` (Weekly schedule, batch partitions)
15. `lab_batch_allocations` (Student to batch mappings)
16. `faculty_load_preferences` (Weekly load ceilings, target quotas)
17. `student_fee_schedules` (Installment ledger, due dates, paid amounts)
18. `scholarship_waivers` (Concession applications, approvals)
19. `late_fee_rules` (Penalty rates, grace periods)
20. `tally_sap_ledger_exports` (ERP journal voucher sync audit logs)
21. `certificate_types` (Bonafide, NOC, Character, etc.)
22. `certificate_requests` (Student applications, approval workflows)
23. `issued_certificates` (Digitally signed certificates, verification hashes)
24. `hostel_rooms` (Room inventory, block, floor, occupant counts)
25. `hostel_allocations` (Student bed allotments, check-in dates)
26. `mess_plans` (Meal subscriptions, daily rates)
27. `mess_meal_logs` (Dietary swipe logs, absence rebate claims)
28. `transport_routes` (Bus route waypoints, driver contacts)
29. `transport_gps_logs` (Live coordinate telemetry, speeds)
30. `transport_allocations` (Student bus passes, pickup points)
31. `library_catalog` (Accession inventory, ISBN, shelf locations)
32. `library_loans` (Borrower logs, due dates, renewal counts)
33. `placement_drives` (Company recruitment events, CTC, criteria)
34. `placement_applications` (Student applications, recruitment rounds)
35. `placement_offers` (Issued job offers, acceptance deadlines)
36. `student_resumes` (Structured ATS resume profiles, scorecards)
37. `alumni_directory` (Alumni corporate profiles, mentorship slots)
38. `alumni_mentorship_requests` (1-on-1 session appointments)
39. `obe_course_outcomes` (CO definitions, Bloom levels, target thresholds)
40. `obe_program_outcomes` (PO/PSO program objectives)
41. `obe_co_po_matrix` (Correlation matrix weights 1-3, justifications)
42. `obe_assessment_components` (CIA tests, exams, weightages)
43. `obe_sub_questions` (Question-level CO mapping)
44. `obe_student_submarks` (Raw question marks ledger)
45. `degree_pathway_prereqs` (Prerequisite DAG edges, types)
46. `abc_credit_ledger` (APAAR Academic Bank of Credits depository)
47. `exam_question_bank` (AES-256-GCM encrypted questions)
48. `exam_paper_templates` (Knapsack optimization constraints)
49. `exam_papers` (Generated papers, status, encrypted master keys)
50. `exam_custody_shares` (Shamir $k=3, n=5$ custody shares)
51. `exam_download_audit` (Forensic watermark download logs)
52. `sentinel_event_logs` (Multi-channel campus telemetry stream)
53. `sentinel_student_risk_profiles` (Exponential time-decay composite risk)
54. `sentinel_interventions` (Counselor clinical case logs)
55. `faculty_workload_ledger` (Cognitive hours, multipliers, HOD signoff)
56. `faculty_dossier_milestones` (UGC/AICTE CAS PBAS criteria scores)
57. `micro_aid_pools` (Alumni and emergency aid escrow pools)
58. `micro_grant_requests` (Emergency relief requests, fast-track approvals)
59. `campus_vouchers` (Closed-loop digital tokens, balances, expiry)
60. `campus_voucher_redemptions` (Merchant POS charges, receipt logs)
61. `faculty_tests` (Faculty assessments, unit number, test type, duration, MCQ/written question JSON with model answers)
62. `student_test_attempts` (Student submissions, time taken, MCQ scores, subject-aware AI evaluations, total score)
63. `unit_study_notes` (Topic-wise notes, author role, markdown content, faculty draft/publish status, student personal note)
64. `notes_view_logs` (Telemetry logs tracking which students read official unit study notes)
65. `student_practice_quizzes` (Daily 10-question hard practice quizzes, question & explanation JSON, student score ledger)

### 4.8 Academic Assessment & Verified Study APIs (`/api/tests` & `/api/study`)
- `POST /api/tests`: Create MCQ, Written, or Hybrid faculty test with model answers.
- `GET /api/tests/faculty/:courseId`: Retrieve all tests created for a course with aggregate attempt statistics.
- `GET /api/tests/student/:courseId`: List tests available to enrolled student with individual attempt status.
- `POST /api/tests/:testId/submit`: Student submits test; instant MCQ grading + subject-aware AI written grading.
- `GET /api/tests/:testId/analytics`: HOD & Admin participation analytics returning rosters of attempted vs unattempted students.
- `GET /api/study/notes/unit`: Fetch published official faculty notes and student 1-time personal note for a unit.
- `POST /api/study/notes/generate`: Generate topic-wise notes (Faculty max 3/day; Student 1-time only).
- `PUT /api/study/notes/:noteId`: In-place editing of generated study notes.
- `POST /api/study/practice/generate`: Generate daily 10-question hard MCQ practice set for a unit.
- `POST /api/study/practice/:quizId/submit`: Evaluate student practice quiz and unlock permanent question explanations.
- `GET /api/study/practice/history`: Retrieve student's review ledger of past completed practice quizzes.
- `GET /api/study/analytics/readership/:courseId`: HOD & Admin readership engagement roster (viewed vs unviewed students).
- `POST /api/study/doubts/ask`: Syllabus-grounded AI doubt tutor with off-topic refusal guardrail and 3 doubts/min rate limit.

