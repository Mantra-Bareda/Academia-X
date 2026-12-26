import bcrypt from 'bcryptjs';
import { getDb } from './connection';

export function seedWorkerIfEmpty(): void {
  const db = getDb();
  const existing = db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
  if (existing && existing.cnt > 0) {
    return;
  }

  const passwordHash = bcrypt.hashSync('Pass123!', 10);
  const now = new Date().toISOString();

  db.transaction(() => {
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (id, email, enrollment_id, password_hash, full_name, role, department, semester, section, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertUser.run('user-stu-01', 'aryan.sharma@college.ac.in', '25ENG3CAI1025', passwordHash, 'Aryan Sharma', 'STUDENT', 'Computer Science & Engineering (AI)', 5, 'A', now);
    insertUser.run('user-stu-02', 'sneha.patel@college.ac.in', '25ENG3CAI1026', passwordHash, 'Sneha Patel', 'STUDENT', 'Computer Science & Engineering (AI)', 5, 'A', now);
    insertUser.run('user-fac-01', 'radhika.nair@college.ac.in', 'FAC-CSE-042', passwordHash, 'Dr. Radhika Nair', 'FACULTY', 'Computer Science & Engineering', null, null, now);
    insertUser.run('user-hod-01', 'ks.venkatesh@college.ac.in', 'HOD-CSE-001', passwordHash, 'Prof. K. S. Venkatesh', 'HOD', 'Computer Science & Engineering', null, null, now);
    insertUser.run('user-adm-01', 'admin@college.ac.in', 'ADM-INST-001', passwordHash, 'Dr. S. Ramanujan', 'ADMINISTRATOR', 'Academic Administration', null, null, now);

    const courses = [
      { id: 'course-cs101', code: 'CS101', title: 'Problem Solving & C Programming', sem: 5, cred: 4, fac: 'user-fac-01', total: 28, present: 24 },
      { id: 'course-cs201', code: 'CS201', title: 'Data Structures & Algorithms', sem: 5, cred: 4, fac: 'user-fac-01', total: 28, present: 24 },
      { id: 'course-cs301', code: 'CS301', title: 'Object Oriented Design & Java', sem: 5, cred: 4, fac: 'user-fac-01', total: 28, present: 24 },
      { id: 'course-cs401', code: 'CS401', title: 'Database Management Systems', sem: 5, cred: 4, fac: 'user-fac-01', total: 28, present: 24 },
      { id: 'course-cs501', code: 'CS501', title: 'Deep Learning & Neural Architectures', sem: 5, cred: 4, fac: 'user-fac-01', total: 30, present: 27 },
    ];

    const insertCourse = db.prepare(`
      INSERT OR IGNORE INTO courses (id, code, title, department, semester, credits, faculty_id, syllabus_pdf_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertEnrollment = db.prepare(`
      INSERT OR IGNORE INTO enrollments (id, student_id, course_id, academic_year, enrolled_at)
      VALUES (?, ?, ?, '2026-27', ?)
    `);
    const insertAtt = db.prepare(`
      INSERT OR IGNORE INTO attendance_logs (id, student_id, course_id, date, status, conducted_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertCie = db.prepare(`
      INSERT OR IGNORE INTO cie_marks (id, student_id, course_id, unit_test_1, unit_test_2, assignment_score, total_internal, max_internal)
      VALUES (?, ?, ?, ?, ?, ?, ?, 50)
    `);
    const insertUnit = db.prepare(`
      INSERT OR IGNORE INTO syllabus_units (id, course_id, unit_number, title, topics_json)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const c of courses) {
      insertCourse.run(c.id, c.code, c.title, 'Computer Science & Engineering (AI)', c.sem, c.cred, c.fac, `/uploads/materials/syllabus_${c.code.toLowerCase()}.pdf`);
      for (let u = 1; u <= 5; u++) {
        insertUnit.run(`unit-${c.id}-${u}`, c.id, u, `Unit ${u}: ${c.title} Module ${u}`, JSON.stringify([`Topic ${u}.1`, `Topic ${u}.2`, `Topic ${u}.3`]));
      }
      for (const stuId of ['user-stu-01', 'user-stu-02']) {
        insertEnrollment.run(`enr-${stuId}-${c.id}`, stuId, c.id, now);
        insertCie.run(`cie-${stuId}-${c.id}`, stuId, c.id, 17, 18, 9, 44);
        for (let i = 1; i <= c.total; i++) {
          const day = String(((i - 1) % 28) + 1).padStart(2, '0');
          const month = i <= 20 ? '10' : '11';
          const status = i <= c.present ? 'PRESENT' : 'ABSENT';
          insertAtt.run(`att-${stuId}-${c.id}-${i}`, stuId, c.id, `2026-${month}-${day}`, status, c.fac);
        }
      }
    }

    const insertAssignment = db.prepare(`
      INSERT OR IGNORE INTO assignments (id, course_id, title, description, unit_number, due_date, max_marks, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAssignment.run('assign-cs501-01', 'course-cs501', 'Neural Network Backpropagation Implementation', 'Implement a 2-layer MLP from scratch with vectorized gradients.', 1, '2026-12-28', 25, 'user-fac-01', now);
    insertAssignment.run('assign-cs401-01', 'course-cs401', 'BCNF Normalization & Query Indexing Lab', 'Decompose schema into BCNF and benchmark B+ Tree execution.', 3, '2026-12-30', 20, 'user-fac-01', now);

    const insertExam = db.prepare(`
      INSERT OR IGNORE INTO exam_schedules (id, course_id, exam_type, exam_date, start_time, end_time, hall, max_marks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertExam.run('exam-cs501-end', 'course-cs501', 'END_SEMESTER', '2026-12-29', '10:00', '13:00', 'Hall 302', 70);
    insertExam.run('exam-cs401-end', 'course-cs401', 'END_SEMESTER', '2027-01-02', '10:00', '13:00', 'Hall 304', 70);

    const insertPolicy = db.prepare('INSERT OR IGNORE INTO institutional_policies (key, value, description) VALUES (?, ?, ?)');
    insertPolicy.run('attendance_threshold', '75', 'Minimum AICTE statutory attendance percentage');
    insertPolicy.run('condonation_floor', '65', 'Minimum attendance percentage eligible for condonation');
    insertPolicy.run('condonation_fee', '1000', 'Standard condonation fee in INR');
    insertPolicy.run('current_academic_year', '2026-27', 'Active academic session');

    const insertFee = db.prepare(`
      INSERT OR IGNORE INTO fee_records (id, student_id, semester, tuition_fee, exam_fee, other_fee, amount_paid, due_date, status, receipt_number, updated_at)
      VALUES (?, ?, 5, 65000, 3000, 10000, 78000, '2026-11-30', 'PAID', ?, ?)
    `);
    insertFee.run('fee-stu01-s5', 'user-stu-01', 'REC-2026-1025', now);
    insertFee.run('fee-stu02-s5', 'user-stu-02', 'REC-2026-1026', now);
  })();
}
