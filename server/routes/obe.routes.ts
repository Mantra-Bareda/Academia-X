import { Router, Response } from 'express';
import { getDb, isCloudflareWorker } from '../db/connection';
import { authenticateJwt } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import crypto from 'crypto';

const router = Router();
router.use(authenticateJwt);

// Ensure tables exist on load
export function initObeTables() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS obe_course_outcomes (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      course_id TEXT NOT NULL,
      code TEXT NOT NULL,
      description TEXT NOT NULL,
      bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
      target_percentage REAL NOT NULL DEFAULT 60.0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS obe_program_outcomes (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      department TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS obe_co_po_matrix (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      co_id TEXT NOT NULL,
      po_id TEXT NOT NULL,
      correlation_level INTEGER NOT NULL CHECK(correlation_level IN (1, 2, 3)),
      justification TEXT,
      FOREIGN KEY (co_id) REFERENCES obe_course_outcomes(id) ON DELETE CASCADE,
      FOREIGN KEY (po_id) REFERENCES obe_program_outcomes(id) ON DELETE CASCADE,
      UNIQUE(co_id, po_id)
    );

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

    CREATE TABLE IF NOT EXISTS obe_sub_questions (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      assessment_id TEXT NOT NULL,
      question_number TEXT NOT NULL,
      co_id TEXT NOT NULL,
      max_marks REAL NOT NULL,
      bloom_level TEXT NOT NULL CHECK(bloom_level IN ('REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE')),
      FOREIGN KEY (assessment_id) REFERENCES obe_assessment_components(id) ON DELETE CASCADE,
      FOREIGN KEY (co_id) REFERENCES obe_course_outcomes(id) ON DELETE CASCADE
    );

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
  `);

  // Seed default POs if none exist
  const existingPOs = db.prepare('SELECT count(*) as count FROM obe_program_outcomes').get() as { count: number };
  if (existingPOs.count === 0) {
    const defaultPOs = [
      { code: 'PO1', title: 'Engineering Knowledge', desc: 'Apply mathematical principles, natural sciences, and computing fundamentals.' },
      { code: 'PO2', title: 'Problem Analysis', desc: 'Identify, formulate, review research literature, and analyze complex problems.' },
      { code: 'PO3', title: 'Design/Development', desc: 'Design solutions for complex engineering problems with public health/safety awareness.' },
      { code: 'PO4', title: 'Conduct Investigations', desc: 'Use research-based knowledge and methods including design of experiments.' },
      { code: 'PO5', title: 'Modern Tool Usage', desc: 'Create, select, and apply modern engineering and IT tools with an understanding of limitations.' },
      { code: 'PO6', title: 'Engineer and Society', desc: 'Apply reasoning informed by contextual knowledge to assess societal and legal responsibilities.' },
      { code: 'PO7', title: 'Environment & Sustainability', desc: 'Understand the impact of professional engineering solutions in environmental contexts.' },
      { code: 'PO8', title: 'Ethics & Responsibility', desc: 'Apply ethical principles and commit to professional ethics and responsibilities.' },
      { code: 'PO9', title: 'Individual and Team Work', desc: 'Function effectively as an individual, and as a member or leader in diverse teams.' },
      { code: 'PO10', title: 'Communication', desc: 'Communicate effectively on complex engineering activities with engineering community.' },
      { code: 'PO11', title: 'Project Management & Finance', desc: 'Demonstrate knowledge and understanding of management principles and apply to projects.' },
      { code: 'PO12', title: 'Life-long Learning', desc: 'Recognize the need for, and have preparation and ability to engage in independent learning.' },
      { code: 'PSO1', title: 'Software & Cloud Systems', desc: 'Design and architect distributed, enterprise-grade cloud software systems.' },
      { code: 'PSO2', title: 'Applied Machine Intelligence', desc: 'Synthesize applied AI/ML algorithms to solve data-intensive industrial problems.' },
    ];

    const insertPo = db.prepare(`
      INSERT OR REPLACE INTO obe_program_outcomes (id, department, code, title, description)
      VALUES (?, ?, ?, ?, ?)
    `);

    const depts = ['CSE', 'Computer Science & Engineering', 'Computer Science & Engineering (AI)'];

    db.transaction(() => {
      for (const d of depts) {
        for (const po of defaultPOs) {
          insertPo.run(`po-${d.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}-${po.code.toLowerCase()}`, d, po.code, po.title, po.desc);
        }
      }
    })();
  }

  // Ensure full multi-semester course curriculum and enrollments exist
  const existingCoursesCount = db.prepare('SELECT count(*) as count FROM courses').get() as { count: number };
  if (existingCoursesCount.count < 6) {
    const fullCurriculum = [
      { id: 'course-cs101', code: 'CS101', title: 'Problem Solving & C Programming', sem: 1, credits: 4, fac: 'user-fac-01', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs201', code: 'CS201', title: 'Data Structures & Algorithms', sem: 2, credits: 4, fac: 'user-fac-01', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs301', code: 'CS301', title: 'Object Oriented Design & Java', sem: 3, credits: 4, fac: 'user-fac-02', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs302', code: 'CS302', title: 'Discrete Mathematical Structures', sem: 3, credits: 4, fac: 'user-fac-02', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs401', code: 'CS401', title: 'Database Management Systems', sem: 4, credits: 4, fac: 'user-fac-03', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs402', code: 'CS402', title: 'Computer Organization & Architecture', sem: 4, credits: 4, fac: 'user-fac-03', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs501', code: 'CS501', title: 'Deep Learning & Neural Architectures', sem: 5, credits: 4, fac: 'user-fac-01', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs502', code: 'CS502', title: 'Operating Systems & Virtualization', sem: 5, credits: 4, fac: 'user-fac-02', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs601', code: 'CS601', title: 'Cloud Computing & Distributed Systems', sem: 6, credits: 4, fac: 'user-fac-03', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs701', code: 'CS701', title: 'Artificial Intelligence & Autonomous Agents', sem: 7, credits: 4, fac: 'user-fac-01', dept: 'Computer Science & Engineering (AI)' },
      { id: 'course-cs801', code: 'CS801', title: 'Major Capstone Dissertation & Research', sem: 8, credits: 8, fac: 'user-fac-01', dept: 'Computer Science & Engineering (AI)' },
    ];

    const insertCourse = db.prepare(`
      INSERT OR REPLACE INTO courses (id, code, title, semester, credits, faculty_id, department)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of fullCurriculum) {
      insertCourse.run(c.id, c.code, c.title, c.sem, c.credits, c.fac, c.dept);
    }

    // Insert Prerequisite links
    const insertPrereq = db.prepare(`
      INSERT OR REPLACE INTO degree_pathway_prereqs (id, course_id, prereq_course_id, min_grade_point, is_strict)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertPrereq.run('prereq-dag-1', 'course-cs201', 'course-cs101', 4.0, 1);
    insertPrereq.run('prereq-dag-2', 'course-cs301', 'course-cs201', 4.0, 1);
    insertPrereq.run('prereq-dag-3', 'course-cs401', 'course-cs201', 4.0, 1);
    insertPrereq.run('prereq-dag-4', 'course-cs501', 'course-cs301', 4.0, 1);
    insertPrereq.run('prereq-dag-5', 'course-cs601', 'course-cs401', 4.0, 1);
    insertPrereq.run('prereq-dag-6', 'course-cs701', 'course-cs501', 4.0, 1);
    insertPrereq.run('prereq-dag-7', 'course-cs801', 'course-cs701', 4.0, 1);

    // Enroll students in Sem 1-5 courses
    const studentUsers = db.prepare("SELECT id FROM users WHERE role = 'STUDENT'").all() as any[];
    const insertEnrollment = db.prepare(`
      INSERT OR IGNORE INTO enrollments (id, student_id, course_id, semester, academic_year)
      VALUES (?, ?, ?, ?, '2026-2027')
    `);

    for (const stu of studentUsers) {
      insertEnrollment.run(`enr-${stu.id}-cs101`, stu.id, 'course-cs101', 1);
      insertEnrollment.run(`enr-${stu.id}-cs201`, stu.id, 'course-cs201', 2);
      insertEnrollment.run(`enr-${stu.id}-cs301`, stu.id, 'course-cs301', 3);
      insertEnrollment.run(`enr-${stu.id}-cs401`, stu.id, 'course-cs401', 4);
      insertEnrollment.run(`enr-${stu.id}-cs501`, stu.id, 'course-cs501', 5);
    }
  }

  // Seed default Course Outcomes for first 5 courses if missing
  const sampleCourses = db.prepare('SELECT id, code, title, department FROM courses LIMIT 5').all() as any[];
  for (const c of sampleCourses) {
    const existingCO = db.prepare('SELECT count(*) as count FROM obe_course_outcomes WHERE course_id = ?').get(c.id) as { count: number };
    if (existingCO.count === 0) {
      const cos = [
        { code: 'CO1', desc: `Understand fundamental foundations and formal models of ${c.title}`, bloom: 'UNDERSTAND', target: 60.0 },
        { code: 'CO2', desc: `Apply analytical methods and core abstractions to ${c.title} problems`, bloom: 'APPLY', target: 65.0 },
        { code: 'CO3', desc: `Analyze architectural complexity, runtime constraints, and trade-offs`, bloom: 'ANALYZE', target: 60.0 },
        { code: 'CO4', desc: `Evaluate design alternatives and optimize execution benchmarks`, bloom: 'EVALUATE', target: 55.0 },
        { code: 'CO5', desc: `Design and implement end-to-end robust software solutions adhering to standards`, bloom: 'CREATE', target: 50.0 },
      ];

      const insertCo = db.prepare(`
        INSERT INTO obe_course_outcomes (id, course_id, code, description, bloom_level, target_percentage)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const item of cos) {
        const coId = `co-${c.id}-${item.code.toLowerCase()}`;
        insertCo.run(coId, c.id, item.code, item.desc, item.bloom, item.target);
      }

      // Seed CO-PO correlations
      const pos = db.prepare('SELECT id, code FROM obe_program_outcomes WHERE department = ?').all(c.department || 'CSE') as any[];
      const insertMatrix = db.prepare(`
        INSERT OR IGNORE INTO obe_co_po_matrix (id, co_id, po_id, correlation_level, justification)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (let i = 1; i <= 5; i++) {
        const coId = `co-${c.id}-co${i}`;
        // Map to selected POs
        if (pos.length > 0) {
          insertMatrix.run(`mat-${coId}-po1`, coId, pos[0].id, 3, 'Direct mastery of foundational engineering knowledge');
        }
        if (pos.length > 1) {
          insertMatrix.run(`mat-${coId}-po2`, coId, pos[1].id, (i >= 2 ? 3 : 2), 'Problem analysis and modeling');
        }
        if (pos.length > 2 && i >= 3) {
          insertMatrix.run(`mat-${coId}-po3`, coId, pos[2].id, 3, 'Design of algorithmic modules');
        }
        if (pos.length > 4 && i >= 4) {
          insertMatrix.run(`mat-${coId}-po5`, coId, pos[4].id, 2, 'Modern tool and simulator application');
        }
        if (pos.length > 12) {
          insertMatrix.run(`mat-${coId}-pso1`, coId, pos[12].id, 3, 'Program specific outcome mapping');
        }
      }

      // Seed Assessment Component (IA1, IA2, EndSem)
      const existingAssess = db.prepare('SELECT count(*) as count FROM obe_assessment_components WHERE course_id = ?').get(c.id) as { count: number };
      if (existingAssess.count === 0) {
        const insertAssess = db.prepare(`
          INSERT INTO obe_assessment_components (id, course_id, name, max_marks, weightage)
          VALUES (?, ?, ?, ?, ?)
        `);
        const assessId1 = `assess-${c.id}-ia1`;
        const assessId2 = `assess-${c.id}-ia2`;
        insertAssess.run(assessId1, c.id, 'Internal Assessment 1 (IA1)', 25, 0.25);
        insertAssess.run(assessId2, c.id, 'Internal Assessment 2 (IA2)', 25, 0.25);

        // Seed Sub-Questions
        const insertSubQ = db.prepare(`
          INSERT INTO obe_sub_questions (id, assessment_id, question_number, co_id, max_marks, bloom_level)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        const q1Id = `subq-${assessId1}-q1a`;
        const q2Id = `subq-${assessId1}-q1b`;
        const q3Id = `subq-${assessId1}-q2`;
        const q4Id = `subq-${assessId1}-q3`;

        insertSubQ.run(q1Id, assessId1, 'Q1(a)', `co-${c.id}-co1`, 5, 'UNDERSTAND');
        insertSubQ.run(q2Id, assessId1, 'Q1(b)', `co-${c.id}-co2`, 5, 'APPLY');
        insertSubQ.run(q3Id, assessId1, 'Q2', `co-${c.id}-co3`, 10, 'ANALYZE');
        insertSubQ.run(q4Id, assessId1, 'Q3', `co-${c.id}-co4`, 5, 'EVALUATE');

        // Seed student marks for student user-stu-01 and classmates if available
        const students = db.prepare("SELECT id FROM users WHERE role = 'STUDENT' LIMIT 10").all() as any[];
        const insertMark = db.prepare(`
          INSERT OR REPLACE INTO obe_student_submarks (id, student_id, sub_question_id, marks_obtained, evaluated_by)
          VALUES (?, ?, ?, ?, ?)
        `);

        for (const s of students) {
          // Generate realistic scores
          insertMark.run(`sm-${s.id}-${q1Id}`, s.id, q1Id, 4.0, 'fac-01');
          insertMark.run(`sm-${s.id}-${q2Id}`, s.id, q2Id, 3.5, 'fac-01');
          insertMark.run(`sm-${s.id}-${q3Id}`, s.id, q3Id, 7.5, 'fac-01');
          insertMark.run(`sm-${s.id}-${q4Id}`, s.id, q4Id, 3.8, 'fac-01');
        }
      }
    }
  }

  // Seed default degree pathway prerequisite chains
  const existingPrereqs = db.prepare('SELECT count(*) as count FROM degree_pathway_prereqs').get() as { count: number };
  if (existingPrereqs.count === 0 && sampleCourses.length >= 2) {
    const insertPrereq = db.prepare(`
      INSERT OR IGNORE INTO degree_pathway_prereqs (id, course_id, prereq_course_id, min_grade_point, is_strict)
      VALUES (?, ?, ?, ?, ?)
    `);

    // Link Course 1 -> Course 2 as strict
    if (sampleCourses[1] && sampleCourses[0]) {
      insertPrereq.run('prereq-chain-1', sampleCourses[1].id, sampleCourses[0].id, 4.0, 1);
    }
    // Link Course 2 -> Course 3 as strict
    if (sampleCourses[2] && sampleCourses[1]) {
      insertPrereq.run('prereq-chain-2', sampleCourses[2].id, sampleCourses[1].id, 4.0, 1);
    }
    if (sampleCourses[3] && sampleCourses[2]) {
      insertPrereq.run('prereq-chain-3', sampleCourses[3].id, sampleCourses[2].id, 4.0, 0); // Advisory
    }
  }

  // Seed student sample ABC credits if none exist
  const existingAbc = db.prepare('SELECT count(*) as count FROM abc_credit_ledger').get() as { count: number };
  if (existingAbc.count === 0) {
    const sampleStudent = db.prepare("SELECT id FROM users WHERE role = 'STUDENT' LIMIT 1").get() as { id: string } | undefined;
    if (sampleStudent) {
      db.prepare(`
        INSERT INTO abc_credit_ledger 
        (id, student_id, apaar_abc_id, course_code, course_name, credits, awarding_institution, grade_earned, status, exit_level_qualifier, verified_by, verified_at)
        VALUES 
        ('abc-cred-1', ?, 'APAAR-2024-998124', 'NPTEL-CS10', 'Introduction to Internet of Things', 3, 'IIT Kharagpur (NPTEL)', 'A+', 'ACCEPTED', 'DIPLOMA', 'hod.cse@academia.edu', '2026-05-10'),
        ('abc-cred-2', ?, 'APAAR-2024-998124', 'SWAYAM-MGMT02', 'Principles of Engineering Economics', 2, 'IIM Bangalore (SWAYAM)', 'A', 'ACCEPTED', 'DIPLOMA', 'hod.cse@academia.edu', '2026-06-15'),
        ('abc-cred-3', ?, 'APAAR-2024-998124', 'COURSERA-ML01', 'Supervised Machine Learning Systems', 4, 'Stanford University Online', 'O', 'PENDING_VERIFICATION', 'BACHELOR_DEGREE', NULL, NULL)
      `).run(sampleStudent.id, sampleStudent.id, sampleStudent.id);
    }
  }
}

// Trigger initialization
if (!isCloudflareWorker()) {
  initObeTables();
}

function getDepartmentPOs(db: any, department: string) {
  let pos = db.prepare('SELECT * FROM obe_program_outcomes WHERE department = ? ORDER BY code ASC').all(department);
  if (pos.length === 0) {
    pos = db.prepare("SELECT * FROM obe_program_outcomes WHERE department LIKE '%Computer%' OR department LIKE '%CSE%' OR department = 'CSE' ORDER BY code ASC").all();
  }
  return pos;
}

// Helper to determine student ID from token or query
function resolveStudentId(req: AuthenticatedRequest): string {
  if (req.user?.role === 'STUDENT') {
    return req.user.id;
  }
  return (req.query.studentId as string) || req.user?.id || 'user-stu-01';
}

// ============================================================================
// 1. OBE COURSE OUTCOMES & CO-PO MATRIX
// ============================================================================

/**
 * GET /api/obe/courses/:courseId/matrix
 * Returns COs, POs for the department, and current CO-PO mapping weights
 */
router.get('/courses/:courseId/matrix', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId) as any;
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const cos = db.prepare('SELECT * FROM obe_course_outcomes WHERE course_id = ? ORDER BY code ASC').all(courseId);
    const pos = getDepartmentPOs(db, course.department || 'CSE');
    
    const matrix = db.prepare(`
      SELECT m.*, co.code as co_code, po.code as po_code
      FROM obe_co_po_matrix m
      JOIN obe_course_outcomes co ON m.co_id = co.id
      JOIN obe_program_outcomes po ON m.po_id = po.id
      WHERE co.course_id = ?
    `).all(courseId);

    return res.json({
      success: true,
      course,
      cos,
      pos,
      matrix,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/obe/courses/:courseId/matrix
 * Updates or sets CO-PO correlation weight (1, 2, or 3)
 */
router.post('/courses/:courseId/matrix', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;
    const { coId, poId, correlationLevel, justification } = req.body;

    if (!coId || !poId || ![1, 2, 3].includes(Number(correlationLevel))) {
      return res.status(400).json({ success: false, message: 'coId, poId and valid correlationLevel (1, 2, 3) are required' });
    }

    const id = `mat-${coId}-${poId}`;
    db.prepare(`
      INSERT INTO obe_co_po_matrix (id, co_id, po_id, correlation_level, justification)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(co_id, po_id) DO UPDATE SET
        correlation_level = excluded.correlation_level,
        justification = excluded.justification
    `).run(id, coId, poId, correlationLevel, justification || null);

    return res.json({ success: true, message: 'CO-PO mapping saved successfully' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/obe/courses/:courseId/cos
 * Create or update a Course Outcome
 */
router.post('/courses/:courseId/cos', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;
    const { code, description, bloomLevel, targetPercentage } = req.body;

    if (!code || !description || !bloomLevel) {
      return res.status(400).json({ success: false, message: 'Code, description, and bloomLevel are required' });
    }

    const id = `co-${courseId}-${code.toLowerCase()}`;
    db.prepare(`
      INSERT INTO obe_course_outcomes (id, course_id, code, description, bloom_level, target_percentage)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        description = excluded.description,
        bloom_level = excluded.bloom_level,
        target_percentage = excluded.target_percentage
    `).run(id, courseId, code, description, bloomLevel, targetPercentage || 60.0);

    return res.json({ success: true, message: 'Course outcome saved', coId: id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================================
// 2. ASSESSMENTS & SUB-QUESTIONS EVALUATION
// ============================================================================

/**
 * GET /api/obe/courses/:courseId/assessments
 * List assessment components and their sub-questions
 */
router.get('/courses/:courseId/assessments', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;

    const assessments = db.prepare(`
      SELECT * FROM obe_assessment_components WHERE course_id = ? ORDER BY created_at ASC
    `).all(courseId) as any[];

    for (const a of assessments) {
      a.subQuestions = db.prepare(`
        SELECT sq.*, co.code as co_code, co.bloom_level as co_bloom
        FROM obe_sub_questions sq
        JOIN obe_course_outcomes co ON sq.co_id = co.id
        WHERE sq.assessment_id = ?
        ORDER BY sq.question_number ASC
      `).all(a.id);
    }

    return res.json({ success: true, assessments });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/obe/courses/:courseId/assessments
 * Create a new assessment component with sub-questions
 */
router.post('/courses/:courseId/assessments', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;
    const { name, maxMarks, weightage, subQuestions } = req.body;

    if (!name || !maxMarks) {
      return res.status(400).json({ success: false, message: 'Name and maxMarks are required' });
    }

    const assessId = `assess-${courseId}-${Date.now()}`;
    const insertAssess = db.prepare(`
      INSERT INTO obe_assessment_components (id, course_id, name, max_marks, weightage)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertSubQ = db.prepare(`
      INSERT INTO obe_sub_questions (id, assessment_id, question_number, co_id, max_marks, bloom_level)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    db.transaction(() => {
      insertAssess.run(assessId, courseId, name, maxMarks, weightage || 1.0);
      if (Array.isArray(subQuestions)) {
        for (const sq of subQuestions) {
          const sqId = `sq-${assessId}-${sq.questionNumber.replace(/[^a-zA-Z0-9]/g, '')}`;
          insertSubQ.run(sqId, assessId, sq.questionNumber, sq.coId, sq.maxMarks, sq.bloomLevel || 'APPLY');
        }
      }
    })();

    return res.json({ success: true, message: 'Assessment created successfully', assessmentId: assessId });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/obe/assessments/:assessmentId/marks
 * Returns the grading sheet for an assessment across enrolled students
 */
router.get('/assessments/:assessmentId/marks', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { assessmentId } = req.params;

    const assessment = db.prepare('SELECT * FROM obe_assessment_components WHERE id = ?').get(assessmentId) as any;
    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found' });
    }

    const subQuestions = db.prepare(`
      SELECT sq.*, co.code as co_code
      FROM obe_sub_questions sq
      JOIN obe_course_outcomes co ON sq.co_id = co.id
      WHERE sq.assessment_id = ?
      ORDER BY sq.question_number ASC
    `).all(assessmentId);

    // Get enrolled students
    let students = db.prepare(`
      SELECT u.id, u.enrollment_id, u.full_name, u.semester, u.section
      FROM users u
      JOIN enrollments e ON u.id = e.student_id
      WHERE e.course_id = ?
      ORDER BY u.enrollment_id ASC
    `).all(assessment.course_id);

    if (students.length === 0) {
      students = db.prepare(`
        SELECT id, enrollment_id, full_name, semester, section
        FROM users
        WHERE role = 'STUDENT'
        ORDER BY enrollment_id ASC
      `).all();
    }

    const existingMarks = db.prepare(`
      SELECT sm.* 
      FROM obe_student_submarks sm
      JOIN obe_sub_questions sq ON sm.sub_question_id = sq.id
      WHERE sq.assessment_id = ?
    `).all(assessmentId) as any[];

    // Structure marks map: { studentId: { subQuestionId: marksObtained } }
    const marksMap: Record<string, Record<string, number>> = {};
    for (const em of existingMarks) {
      if (!marksMap[em.student_id]) marksMap[em.student_id] = {};
      marksMap[em.student_id][em.sub_question_id] = em.marks_obtained;
    }

    return res.json({
      success: true,
      assessment,
      subQuestions,
      students,
      marksMap,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/obe/evaluations/batch-submarks
 * Batch entry of student sub-question marks
 */
router.post('/evaluations/batch-submarks', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { entries } = req.body; // Array of { studentId, subQuestionId, marksObtained }

    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ success: false, message: 'entries array is required' });
    }

    const evaluator = req.user?.id || 'evaluator';
    const insertSubmark = db.prepare(`
      INSERT INTO obe_student_submarks (id, student_id, sub_question_id, marks_obtained, evaluated_by, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(student_id, sub_question_id) DO UPDATE SET
        marks_obtained = excluded.marks_obtained,
        evaluated_by = excluded.evaluated_by,
        updated_at = datetime('now')
    `);

    db.transaction(() => {
      for (const e of entries) {
        const id = `sm-${e.studentId}-${e.subQuestionId}`;
        insertSubmark.run(id, e.studentId, e.subQuestionId, Number(e.marksObtained), evaluator);
      }
    })();

    return res.json({ success: true, message: `Processed ${entries.length} sub-marks records` });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================================
// 3. CONTINUOUS ATTAINMENT LEDGER & NBA/NAAC AUDIT
// ============================================================================

/**
 * GET /api/obe/courses/:courseId/attainment
 * Mathematically calculates Course Outcome (CO) attainment and Program Outcome (PO) projection
 */
router.get('/courses/:courseId/attainment', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId) as any;
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const cos = db.prepare('SELECT * FROM obe_course_outcomes WHERE course_id = ? ORDER BY code ASC').all(courseId) as any[];
    const pos = getDepartmentPOs(db, course.department || 'CSE') as any[];
    const matrix = db.prepare(`
      SELECT m.*, co.code as co_code, po.code as po_code
      FROM obe_co_po_matrix m
      JOIN obe_course_outcomes co ON m.co_id = co.id
      JOIN obe_program_outcomes po ON m.po_id = po.id
      WHERE co.course_id = ?
    `).all(courseId) as any[];

    // Calculate attainment per CO
    const coAttainmentResults = [];
    const coAttainmentLevelMap: Record<string, number> = {};

    for (const co of cos) {
      // Find all sub-questions mapped to this CO
      const subQuestions = db.prepare(`
        SELECT id, max_marks FROM obe_sub_questions WHERE co_id = ?
      `).all(co.id) as any[];

      if (subQuestions.length === 0) {
        coAttainmentResults.push({
          coId: co.id,
          code: co.code,
          description: co.description,
          bloomLevel: co.bloom_level,
          targetPercentage: co.target_percentage,
          totalAssessedStudents: 0,
          studentsMetThreshold: 0,
          attainmentPercentage: 0,
          attainmentLevel: 0,
          status: 'NO_ASSESSMENT_DATA',
        });
        coAttainmentLevelMap[co.id] = 0;
        continue;
      }

      const totalPossibleMarks = subQuestions.reduce((sum, q) => sum + q.max_marks, 0);
      const subQIds = subQuestions.map((q) => q.id);
      const placeholders = subQIds.map(() => '?').join(',');

      // Aggregate student scores for these sub-questions
      const studentAggregates = db.prepare(`
        SELECT student_id, SUM(marks_obtained) as student_total
        FROM obe_student_submarks
        WHERE sub_question_id IN (${placeholders})
        GROUP BY student_id
      `).all(...subQIds) as any[];

      const totalStudents = studentAggregates.length;
      let thresholdPassedCount = 0;
      const targetRatio = co.target_percentage / 100.0;

      for (const sa of studentAggregates) {
        const studentPercentage = totalPossibleMarks > 0 ? (sa.student_total / totalPossibleMarks) : 0;
        if (studentPercentage >= targetRatio) {
          thresholdPassedCount++;
        }
      }

      const attainmentPercentage = totalStudents > 0 ? ((thresholdPassedCount / totalStudents) * 100) : 0;
      
      // Determine Attainment Level (0-3)
      let level = 0;
      if (attainmentPercentage >= 70.0) level = 3;
      else if (attainmentPercentage >= 60.0) level = 2;
      else if (attainmentPercentage >= 50.0) level = 1;
      else level = 0;

      coAttainmentLevelMap[co.id] = level;

      coAttainmentResults.push({
        coId: co.id,
        code: co.code,
        description: co.description,
        bloomLevel: co.bloom_level,
        targetPercentage: co.target_percentage,
        totalAssessedStudents: totalStudents,
        studentsMetThreshold: thresholdPassedCount,
        attainmentPercentage: Number(attainmentPercentage.toFixed(2)),
        attainmentLevel: level,
        status: level >= 2 ? 'ATTAINED' : 'PARTIAL_GAP',
      });
    }

    // Direct PO Attainment calculation via Matrix Multiplication:
    // PO_m = Sum(AttainmentLevel(CO_k) * Weight(CO_k, PO_m)) / Sum(Weight(CO_k, PO_m))
    const poAttainmentResults = [];
    for (const po of pos) {
      const mappings = matrix.filter((m) => m.po_id === po.id);
      if (mappings.length === 0) {
        poAttainmentResults.push({
          poId: po.id,
          code: po.code,
          title: po.title,
          mappedCOCount: 0,
          attainmentValue: 0.0,
          maxScale: 3.0,
          percentage: 0.0,
        });
        continue;
      }

      let weightedSum = 0;
      let totalWeight = 0;

      for (const map of mappings) {
        const coLevel = coAttainmentLevelMap[map.co_id] || 0;
        weightedSum += coLevel * map.correlation_level;
        totalWeight += map.correlation_level;
      }

      const directPO = totalWeight > 0 ? (weightedSum / totalWeight) : 0;
      const poPercentage = (directPO / 3.0) * 100;

      poAttainmentResults.push({
        poId: po.id,
        code: po.code,
        title: po.title,
        mappedCOCount: mappings.length,
        attainmentValue: Number(directPO.toFixed(2)),
        maxScale: 3.0,
        percentage: Number(poPercentage.toFixed(1)),
      });
    }

    // NBA Tier-I / NAAC Criterion 2 Audit Summary
    const overallCoAvg = coAttainmentResults.length > 0
      ? (coAttainmentResults.reduce((s, c) => s + c.attainmentPercentage, 0) / coAttainmentResults.length)
      : 0;

    const overallPoAvg = poAttainmentResults.filter(p => p.mappedCOCount > 0).length > 0
      ? (poAttainmentResults.filter(p => p.mappedCOCount > 0).reduce((s, p) => s + p.attainmentValue, 0) / poAttainmentResults.filter(p => p.mappedCOCount > 0).length)
      : 0;

    return res.json({
      success: true,
      course,
      coAttainment: coAttainmentResults,
      poAttainment: poAttainmentResults,
      accreditationAudit: {
        complianceStandard: 'NBA Tier-I Criterion 3 / NAAC Criterion 2.6',
        averageCOAttainmentPercent: Number(overallCoAvg.toFixed(2)),
        averagePOAttainmentScale3: Number(overallPoAvg.toFixed(2)),
        accreditationReadinessStatus: overallPoAvg >= 2.0 ? 'EXCEEDS_BENCHMARK' : (overallPoAvg >= 1.5 ? 'COMPLIANT' : 'REMEDIAL_ACTION_REQUIRED'),
        auditTimestamp: new Date().toISOString(),
        verifiedChecksum: crypto.createHash('sha256').update(JSON.stringify(coAttainmentResults)).digest('hex').slice(0, 16),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================================
// 4. DEGREE PATHWAY DAG SIMULATOR & ABC (NEP 2020)
// ============================================================================

/**
 * GET /api/pathway/prereqs
 * Returns all courses and prerequisite DAG edges
 */
router.get('/prereqs', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const courses = db.prepare('SELECT id, code, title, credits, department, semester FROM courses ORDER BY semester ASC, code ASC').all();
    const prereqs = db.prepare(`
      SELECT p.*, c.code as course_code, c.title as course_title,
             pr.code as prereq_code, pr.title as prereq_title
      FROM degree_pathway_prereqs p
      JOIN courses c ON p.course_id = c.id
      JOIN courses pr ON p.prereq_course_id = pr.id
    `).all();

    return res.json({ success: true, courses, prereqs });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/pathway/student/:studentId
 * Returns student's completed courses, active progress, credits, and current NEP qualification
 */
router.get('/student/:studentId', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const studentId = req.params.studentId || resolveStudentId(req);

    const student = db.prepare('SELECT id, enrollment_id, full_name, department, semester FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Courses enrolled or completed
    const completedEnrollments = db.prepare(`
      SELECT e.*, c.code, c.title, c.credits, c.semester as course_semester
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ?
    `).all(studentId) as any[];

    // Sum internal credits
    const institutionalCredits = completedEnrollments.reduce((sum, e) => sum + (e.credits || 4), 0);

    // Sum ABC external accepted credits
    const externalCreditsRow = db.prepare(`
      SELECT SUM(credits) as extCredits
      FROM abc_credit_ledger
      WHERE student_id = ? AND status = 'ACCEPTED'
    `).get(studentId) as { extCredits: number | null };
    const externalCredits = externalCreditsRow?.extCredits || 0;

    const totalCumulativeCredits = institutionalCredits + externalCredits;

    // NEP 2020 Milestone Exit Level Qualifier
    let exitQualifier = 'UNDERGRADUATE_IN_PROGRESS';
    let nextMilestone = 'CERTIFICATE';
    let creditsToNext = 40 - totalCumulativeCredits;

    if (totalCumulativeCredits >= 160) {
      exitQualifier = 'HONORS_RESEARCH';
      nextMilestone = 'GRADUATED_WITH_HONORS';
      creditsToNext = 0;
    } else if (totalCumulativeCredits >= 120) {
      exitQualifier = 'BACHELOR_DEGREE';
      nextMilestone = 'HONORS_RESEARCH';
      creditsToNext = 160 - totalCumulativeCredits;
    } else if (totalCumulativeCredits >= 80) {
      exitQualifier = 'DIPLOMA';
      nextMilestone = 'BACHELOR_DEGREE';
      creditsToNext = 120 - totalCumulativeCredits;
    } else if (totalCumulativeCredits >= 40) {
      exitQualifier = 'CERTIFICATE';
      nextMilestone = 'DIPLOMA';
      creditsToNext = 80 - totalCumulativeCredits;
    }

    return res.json({
      success: true,
      student,
      completedCourses: completedEnrollments,
      institutionalCredits,
      externalCredits,
      totalCumulativeCredits,
      nep2020: {
        currentQualifier: exitQualifier,
        nextMilestone,
        creditsNeededForNext: Math.max(0, creditsToNext),
        progressPercentage: Math.min(100, Number(((totalCumulativeCredits / 160) * 100).toFixed(1))),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/pathway/simulate
 * Validates a proposed semester course selection against the prerequisite DAG
 */
router.post('/simulate', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { studentId, proposedCourseIds } = req.body;

    if (!proposedCourseIds || !Array.isArray(proposedCourseIds)) {
      return res.status(400).json({ success: false, message: 'proposedCourseIds array is required' });
    }

    const sId = studentId || resolveStudentId(req);

    // Get courses already completed by student
    const completedCourses = db.prepare(`
      SELECT course_id FROM enrollments WHERE student_id = ?
    `).all(sId).map((r: any) => r.course_id);

    const completedSet = new Set(completedCourses);
    const violations: any[] = [];
    const advisoryWarnings: any[] = [];
    let proposedCredits = 0;

    for (const cId of proposedCourseIds) {
      const course = db.prepare('SELECT id, code, title, credits FROM courses WHERE id = ?').get(cId) as any;
      if (!course) continue;
      proposedCredits += course.credits || 4;

      // Check all prereqs for this course
      const prereqs = db.prepare(`
        SELECT p.*, pr.code as prereq_code, pr.title as prereq_title
        FROM degree_pathway_prereqs p
        JOIN courses pr ON p.prereq_course_id = pr.id
        WHERE p.course_id = ?
      `).all(cId) as any[];

      for (const pr of prereqs) {
        if (!completedSet.has(pr.prereq_course_id)) {
          if (pr.is_strict === 1) {
            violations.push({
              courseId: cId,
              courseCode: course.code,
              courseTitle: course.title,
              prereqCourseId: pr.prereq_course_id,
              prereqCode: pr.prereq_code,
              prereqTitle: pr.prereq_title,
              rule: `Strict prerequisite unsatisfied: ${pr.prereq_code} (${pr.prereq_title}) must be completed before taking ${course.code}.`,
            });
          } else {
            advisoryWarnings.push({
              courseId: cId,
              courseCode: course.code,
              prereqCode: pr.prereq_code,
              warning: `Advisory Corequisite: It is recommended to complete ${pr.prereq_code} alongside or prior to ${course.code}.`,
            });
          }
        }
      }
    }

    // Credit limit constraint check (e.g. max 26 credits / semester)
    const MAX_SEMESTER_CREDITS = 26;
    const creditOverflow = proposedCredits > MAX_SEMESTER_CREDITS;

    const isEligible = violations.length === 0 && !creditOverflow;

    return res.json({
      success: true,
      eligible: isEligible,
      proposedCredits,
      maxAllowedCredits: MAX_SEMESTER_CREDITS,
      violations,
      advisoryWarnings,
      message: isEligible 
        ? 'Proposed semester schedule is fully prerequisite-compliant!' 
        : `Schedule has ${violations.length} strict prerequisite violation(s)${creditOverflow ? ' and exceeds credit cap' : ''}.`,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================================
// 5. APAAR ACADEMIC BANK OF CREDITS (ABC) LEDGER
// ============================================================================

/**
 * GET /api/pathway/abc/credits
 * Returns student's APAAR ABC credit ledger records
 */
router.get('/abc/credits', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const studentId = resolveStudentId(req);

    const records = db.prepare(`
      SELECT * FROM abc_credit_ledger WHERE student_id = ? ORDER BY created_at DESC
    `).all(studentId);

    const totalAcceptedCredits = db.prepare(`
      SELECT SUM(credits) as total FROM abc_credit_ledger WHERE student_id = ? AND status = 'ACCEPTED'
    `).get(studentId) as { total: number | null };

    return res.json({
      success: true,
      apaarId: records.length > 0 ? (records[0] as any).apaar_abc_id : 'APAAR-2024-998124',
      totalAcceptedCredits: totalAcceptedCredits?.total || 0,
      records,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/pathway/abc/credits
 * Ingest external university ABC credit transfer for verification
 */
router.post('/abc/credits', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const studentId = resolveStudentId(req);
    const { apaarAbcId, courseCode, courseName, credits, awardingInstitution, gradeEarned, exitLevelQualifier } = req.body;

    if (!courseCode || !courseName || !credits || !awardingInstitution || !gradeEarned) {
      return res.status(400).json({ success: false, message: 'All course and institution fields are required' });
    }

    const id = `abc-cred-${Date.now()}`;
    db.prepare(`
      INSERT INTO abc_credit_ledger 
      (id, student_id, apaar_abc_id, course_code, course_name, credits, awarding_institution, grade_earned, status, exit_level_qualifier)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_VERIFICATION', ?)
    `).run(
      id,
      studentId,
      apaarAbcId || 'APAAR-2024-998124',
      courseCode,
      courseName,
      Number(credits),
      awardingInstitution,
      gradeEarned,
      exitLevelQualifier || 'BACHELOR_DEGREE'
    );

    return res.json({ success: true, message: 'External credit submission recorded for HOD/Dean verification', creditId: id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * PUT /api/pathway/abc/credits/:id/verify
 * HOD/Dean approves or rejects external credit transfer
 */
router.put('/abc/credits/:id/verify', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { status } = req.body; // 'ACCEPTED' | 'REJECTED'

    if (!['ACCEPTED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be ACCEPTED or REJECTED' });
    }

    const verifiedBy = req.user?.email || 'dean@academia.edu';
    db.prepare(`
      UPDATE abc_credit_ledger 
      SET status = ?, verified_by = ?, verified_at = datetime('now')
      WHERE id = ?
    `).run(status, verifiedBy, id);

    return res.json({ success: true, message: `Credit transfer marked as ${status}` });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
