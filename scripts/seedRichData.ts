import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'data', 'academia_x.db');
const db = new Database(dbPath);

console.log('--- GENERATING REAL MULTI-DEPARTMENT, MULTI-YEAR, MULTI-STUDENT DATA ---');

const passwordHash = bcrypt.hashSync('Pass123!', 10);

// 1. Departments to seed
// - Computer Science & Engineering (AI) [CSE]
// - Electronics & Communication Engineering [ECE]
// - Information Technology [IT]
// - Mechanical Engineering [ME]

// 2. Extra Faculty
const extraFaculty = [
  {
    id: 'user-fac-ece-01',
    email: 'ananya.deshmukh@college.ac.in',
    enrollmentId: 'FAC-ECE-012',
    fullName: 'Dr. Ananya Deshmukh',
    role: 'FACULTY',
    department: 'Electronics & Communication Engineering',
  },
  {
    id: 'user-fac-it-01',
    email: 'suresh.menon@college.ac.in',
    enrollmentId: 'FAC-IT-008',
    fullName: 'Prof. Suresh Menon',
    role: 'FACULTY',
    department: 'Information Technology',
  },
  {
    id: 'user-fac-me-01',
    email: 'vikas.sharma@college.ac.in',
    enrollmentId: 'FAC-ME-015',
    fullName: 'Dr. Vikas Sharma',
    role: 'FACULTY',
    department: 'Mechanical Engineering',
  },
  {
    id: 'user-fac-cse-02',
    email: 'amitabh.roy@college.ac.in',
    enrollmentId: 'FAC-CSE-055',
    fullName: 'Prof. Amitabh Roy',
    role: 'FACULTY',
    department: 'Computer Science & Engineering',
  },
];

const insertUser = db.prepare(`
  INSERT OR REPLACE INTO users (
    id, email, enrollment_id, password_hash, full_name, role, department,
    semester, section, avatar_url, is_active, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
`);

for (const f of extraFaculty) {
  insertUser.run(
    f.id,
    f.email,
    f.enrollmentId,
    passwordHash,
    f.fullName,
    f.role,
    f.department,
    null,
    null,
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'
  );
}

// 3. Extra Courses across Departments & Semesters
// Year 1: Sem 1, 2
// Year 2: Sem 3, 4
// Year 3: Sem 5, 6
// Year 4: Sem 7, 8
const extraCourses = [
  // ECE Courses
  {
    id: 'course-ec301',
    code: 'EC301',
    title: 'Signals & Systems',
    department: 'Electronics & Communication Engineering',
    semester: 3,
    credits: 4,
    faculty_id: 'user-fac-ece-01',
  },
  {
    id: 'course-ec501',
    code: 'EC501',
    title: 'Digital Signal Processing & VLSI',
    department: 'Electronics & Communication Engineering',
    semester: 5,
    credits: 4,
    faculty_id: 'user-fac-ece-01',
  },
  // IT Courses
  {
    id: 'course-it301',
    code: 'IT301',
    title: 'Web Architectures & Cloud Microservices',
    department: 'Information Technology',
    semester: 3,
    credits: 4,
    faculty_id: 'user-fac-it-01',
  },
  {
    id: 'course-it501',
    code: 'IT501',
    title: 'Information Security & Ethical Hacking',
    department: 'Information Technology',
    semester: 5,
    credits: 4,
    faculty_id: 'user-fac-it-01',
  },
  {
    id: 'course-it701',
    code: 'IT701',
    title: 'Enterprise Big Data Analytics',
    department: 'Information Technology',
    semester: 7,
    credits: 3,
    faculty_id: 'user-fac-it-01',
  },
  // Mechanical Engineering Courses
  {
    id: 'course-me301',
    code: 'ME301',
    title: 'Thermodynamics & Heat Transfer',
    department: 'Mechanical Engineering',
    semester: 3,
    credits: 4,
    faculty_id: 'user-fac-me-01',
  },
  {
    id: 'course-me501',
    code: 'ME501',
    title: 'Fluid Dynamics & Turbo Machinery',
    department: 'Mechanical Engineering',
    semester: 5,
    credits: 4,
    faculty_id: 'user-fac-me-01',
  },
  // CSE Year 1, Year 2, Year 4 courses
  {
    id: 'course-cs101',
    code: 'CS101',
    title: 'Problem Solving & C Programming',
    department: 'Computer Science & Engineering',
    semester: 1,
    credits: 4,
    faculty_id: 'user-fac-cse-02',
  },
  {
    id: 'course-cs301',
    code: 'CS301',
    title: 'Object-Oriented Programming with Java',
    department: 'Computer Science & Engineering',
    semester: 3,
    credits: 4,
    faculty_id: 'user-fac-cse-02',
  },
  {
    id: 'course-cs701',
    code: 'CS701',
    title: 'Distributed Systems & Blockchain',
    department: 'Computer Science & Engineering',
    semester: 7,
    credits: 4,
    faculty_id: 'user-fac-cse-02',
  },
];

const insertCourse = db.prepare(`
  INSERT OR REPLACE INTO courses (id, code, title, department, semester, credits, faculty_id)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

for (const c of extraCourses) {
  insertCourse.run(c.id, c.code, c.title, c.department, c.semester, c.credits, c.faculty_id);
}

// 4. Students across Departments, Years (Sem 1, Sem 3, Sem 5, Sem 7)
// Years:
// Year 1 (Sem 1)
// Year 2 (Sem 3)
// Year 3 (Sem 5)
// Year 4 (Sem 7)
const studentsToSeed = [
  // CSE Year 1 (Sem 1)
  {
    id: 'stu-cse-y1-01',
    name: 'Aarav Gupta',
    enroll: '26ENG3CSE1001',
    dept: 'Computer Science & Engineering',
    sem: 1,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 3000,
    courses: ['course-cs101'],
    cieMarks: 44,
    attPct: 88,
  },
  {
    id: 'stu-cse-y1-02',
    name: 'Ishaan Reddy',
    enroll: '26ENG3CSE1002',
    dept: 'Computer Science & Engineering',
    sem: 1,
    sec: 'B',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 3000,
    courses: ['course-cs101'],
    cieMarks: 22,
    attPct: 68,
  },

  // CSE Year 2 (Sem 3)
  {
    id: 'stu-cse-y2-01',
    name: 'Rohan Mehra',
    enroll: '25ENG3CSE2001',
    dept: 'Computer Science & Engineering',
    sem: 3,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 3500,
    courses: ['course-cs301'],
    cieMarks: 41,
    attPct: 91,
  },
  {
    id: 'stu-cse-y2-02',
    name: 'Kavya Sen',
    enroll: '25ENG3CSE2002',
    dept: 'Computer Science & Engineering',
    sem: 3,
    sec: 'B',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 3500,
    courses: ['course-cs301'],
    cieMarks: 24,
    attPct: 71,
  },

  // CSE Year 3 (Sem 5) - Adding to existing Aryan Sharma & Sneha Patel
  {
    id: 'stu-cse-y3-03',
    name: 'Tanya Iyer',
    enroll: '24ENG3CAI1028',
    dept: 'Computer Science & Engineering',
    sem: 5,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 5000,
    courses: ['course-cs501', 'course-cs502', 'course-cs503', 'course-cs504', 'course-cs505'],
    cieMarks: 46,
    attPct: 94,
  },
  {
    id: 'stu-cse-y3-04',
    name: 'Aditya Kulkarni',
    enroll: '24ENG3CAI1029',
    dept: 'Computer Science & Engineering',
    sem: 5,
    sec: 'B',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 5000,
    courses: ['course-cs501', 'course-cs502', 'course-cs503', 'course-cs504', 'course-cs505'],
    cieMarks: 19,
    attPct: 62,
  },

  // CSE Year 4 (Sem 7)
  {
    id: 'stu-cse-y4-01',
    name: 'Nikhil Saxena',
    enroll: '23ENG3CSE4001',
    dept: 'Computer Science & Engineering',
    sem: 7,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 4000,
    courses: ['course-cs701'],
    cieMarks: 45,
    attPct: 89,
  },
  {
    id: 'stu-cse-y4-02',
    name: 'Divya Nair',
    enroll: '23ENG3CSE4002',
    dept: 'Computer Science & Engineering',
    sem: 7,
    sec: 'A',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 4000,
    courses: ['course-cs701'],
    cieMarks: 32,
    attPct: 74,
  },

  // ECE Year 2 (Sem 3) & Year 3 (Sem 5)
  {
    id: 'stu-ece-y2-01',
    name: 'Manish Tiwari',
    enroll: '25ENG3ECE2011',
    dept: 'Electronics & Communication Engineering',
    sem: 3,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 3500,
    courses: ['course-ec301'],
    cieMarks: 38,
    attPct: 83,
  },
  {
    id: 'stu-ece-y3-01',
    name: 'Priyanka Chopra',
    enroll: '24ENG3ECE3012',
    dept: 'Electronics & Communication Engineering',
    sem: 5,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 4500,
    courses: ['course-ec501'],
    cieMarks: 42,
    attPct: 86,
  },
  {
    id: 'stu-ece-y3-02',
    name: 'Rajesh Koothrappali',
    enroll: '24ENG3ECE3015',
    dept: 'Electronics & Communication Engineering',
    sem: 5,
    sec: 'B',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 4500,
    courses: ['course-ec501'],
    cieMarks: 21,
    attPct: 64,
  },

  // IT Year 2 (Sem 3) & Year 3 (Sem 5) & Year 4 (Sem 7)
  {
    id: 'stu-it-y2-01',
    name: 'Rahul Dravid',
    enroll: '25ENG3IT2021',
    dept: 'Information Technology',
    sem: 3,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 3500,
    courses: ['course-it301'],
    cieMarks: 44,
    attPct: 92,
  },
  {
    id: 'stu-it-y3-01',
    name: 'Anjali Menon',
    enroll: '24ENG3IT3022',
    dept: 'Information Technology',
    sem: 5,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 4500,
    courses: ['course-it501'],
    cieMarks: 39,
    attPct: 84,
  },
  {
    id: 'stu-it-y4-01',
    name: 'Siddharth Rao',
    enroll: '23ENG3IT4025',
    dept: 'Information Technology',
    sem: 7,
    sec: 'A',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 4000,
    courses: ['course-it701'],
    cieMarks: 25,
    attPct: 70,
  },

  // Mechanical Engineering Year 2 (Sem 3) & Year 3 (Sem 5)
  {
    id: 'stu-me-y2-01',
    name: 'Harpreet Singh',
    enroll: '25ENG3ME2031',
    dept: 'Mechanical Engineering',
    sem: 3,
    sec: 'A',
    feeStatus: 'PAID',
    examFormStatus: 'REGISTERED',
    examFee: 3500,
    courses: ['course-me301'],
    cieMarks: 36,
    attPct: 81,
  },
  {
    id: 'stu-me-y3-01',
    name: 'Gaurav Bhatt',
    enroll: '24ENG3ME3032',
    dept: 'Mechanical Engineering',
    sem: 5,
    sec: 'A',
    feeStatus: 'PENDING',
    examFormStatus: 'PENDING_APPROVAL',
    examFee: 4500,
    courses: ['course-me501'],
    cieMarks: 18,
    attPct: 58,
  },
];

const insertEnrollment = db.prepare(`
  INSERT OR REPLACE INTO enrollments (id, student_id, course_id, semester, academic_year)
  VALUES (?, ?, ?, ?, '2026-27')
`);

const insertFeeRecord = db.prepare(`
  INSERT OR REPLACE INTO fee_records (
    id, student_id, semester, academic_year, tuition_fee, exam_fee,
    lab_fee, library_fee, total_amount, amount_paid, balance_due,
    status, payment_date, receipt_number
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertExamReg = db.prepare(`
  INSERT OR REPLACE INTO exam_registrations (
    id, student_id, semester, academic_year, status, hall_ticket_code, registered_at
  ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
`);

const insertCIE = db.prepare(`
  INSERT OR REPLACE INTO cie_marks (
    id, student_id, course_id, unit_test_1, unit_test_2, assignment_score,
    total_internal, max_internal
  ) VALUES (?, ?, ?, ?, ?, ?, ?, 50)
`);

const insertAtt = db.prepare(`
  INSERT OR REPLACE INTO attendance_logs (
    id, student_id, course_id, date, status, conducted_by, created_at
  ) VALUES (?, ?, ?, ?, ?, 'user-fac-01', datetime('now'))
`);

for (const s of studentsToSeed) {
  const email = `${s.name.toLowerCase().replace(/[^a-z]/g, '.')}@college.ac.in`;
  insertUser.run(
    s.id,
    email,
    s.enroll,
    passwordHash,
    s.name,
    'STUDENT',
    s.dept,
    s.sem,
    s.sec,
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80'
  );

  // Fee record
  const isPaid = s.feeStatus === 'PAID';
  const tuition = 45000;
  const lab = 8000;
  const lib = 4000;
  const total = tuition + s.examFee + lab + lib;
  const paid = isPaid ? total : 0;
  const due = isPaid ? 0 : total;
  const receipt = isPaid ? `REC-2026-${s.enroll.slice(-4)}-AUTO` : null;
  const pDate = isPaid ? '2026-10-15 11:30:00' : null;

  insertFeeRecord.run(
    `fee-${s.id}-sem${s.sem}`,
    s.id,
    s.sem,
    '2026-27',
    tuition,
    s.examFee,
    lab,
    lib,
    total,
    paid,
    due,
    s.feeStatus,
    pDate,
    receipt
  );

  // Exam registration
  insertExamReg.run(
    `reg-${s.id}-sem${s.sem}`,
    s.id,
    s.sem,
    '2026-27',
    s.examFormStatus,
    `HT-2026-${s.enroll.slice(-4)}`
  );

  // Enrollments and Marks
  for (const cId of s.courses) {
    insertEnrollment.run(`enr-${s.id}-${cId}`, s.id, cId, s.sem);

    const ut1 = Math.round((s.cieMarks * 0.4) * 10) / 10;
    const ut2 = Math.round((s.cieMarks * 0.4) * 10) / 10;
    const asg = Math.round((s.cieMarks * 0.2) * 10) / 10;

    insertCIE.run(
      `cie-${s.id}-${cId}`,
      s.id,
      cId,
      ut1,
      ut2,
      asg,
      s.cieMarks
    );

    // Seed 10 attendance sessions
    const totalLectures = 20;
    const presentLectures = Math.round((s.attPct / 100) * totalLectures);
    for (let day = 1; day <= totalLectures; day++) {
      const dateStr = `2026-10-${String(day).padStart(2, '0')}`;
      const status = day <= presentLectures ? 'PRESENT' : 'ABSENT';
      insertAtt.run(
        `att-${s.id}-${cId}-${dateStr}`,
        s.id,
        cId,
        dateStr,
        status
      );
    }
  }
}

console.log('Successfully seeded rich mock data!');
console.log('Total students seeded:', studentsToSeed.length);
db.close();
