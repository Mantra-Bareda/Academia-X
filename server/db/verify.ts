import { getDb, initDb, closeDb } from './connection';
import { seedDatabase } from './seed';
import bcrypt from 'bcryptjs';

export async function verifyDatabase(): Promise<boolean> {
  console.log('====================================================');
  console.log('   AcademiaX AI - SQLite & Seed Verification Suite  ');
  console.log('====================================================\n');

  // 1. Initialize and Seed
  console.log('[1/6] Initializing database and running migrations...');
  const db = initDb();

  console.log('[2/6] Executing seed script...');
  await seedDatabase();

  // 2. Verify all 15 tables exist
  console.log('[3/6] Verifying all 15 tables in SQLite schema...');
  const expectedTables = [
    'users',
    'courses',
    'syllabus_units',
    'enrollments',
    'attendance_logs',
    'cie_marks',
    'study_materials',
    'doubts',
    'assignment_submissions',
    'question_papers',
    'interventions',
    'fee_records',
    'institutional_policies',
    'notifications',
    'recovery_packs',
  ];

  const existingTables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all()
    .map((row: any) => row.name);

  for (const table of expectedTables) {
    if (!existingTables.includes(table)) {
      throw new Error(`CRITICAL: Table "${table}" is missing from SQLite database!`);
    }
  }
  console.log(`  -> Verified ${expectedTables.length}/${expectedTables.length} tables present.`);

  // 3. Query and verify all 4 user roles
  console.log('[4/6] Querying and validating all 4 seeded user roles...');
  const roles = ['STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR'];
  for (const role of roles) {
    const user = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1').get(role) as any;
    if (!user) {
      throw new Error(`CRITICAL: No user found for role "${role}"!`);
    }
    const passwordValid = bcrypt.compareSync('Pass123!', user.password_hash);
    if (!passwordValid) {
      throw new Error(`CRITICAL: Password hash verification failed for role "${role}" (${user.email})!`);
    }
    console.log(`  -> [${role}] ${user.full_name} (${user.enrollment_id}) - Verified & Active`);
  }

  // Check specific test persona IDs
  const student = db.prepare('SELECT * FROM users WHERE enrollment_id = ?').get('25ENG3CAI1025') as any;
  if (!student || student.full_name !== 'Aryan Sharma') {
    throw new Error('CRITICAL: Primary student 25ENG3CAI1025 (Aryan Sharma) not found!');
  }

  const faculty = db.prepare('SELECT * FROM users WHERE enrollment_id = ?').get('FAC-CSE-042') as any;
  if (!faculty || faculty.full_name !== 'Dr. Radhika Nair') {
    throw new Error('CRITICAL: Faculty FAC-CSE-042 (Dr. Radhika Nair) not found!');
  }

  // 4. Verify Attendance Shortage (<75%)
  console.log('[5/6] Verifying <75% attendance shortage scenario for Aryan Sharma...');
  const cs501 = db.prepare("SELECT id FROM courses WHERE code = 'CS501'").get() as any;
  if (!cs501) throw new Error('CS501 course not found!');

  const attendanceCount = db
    .prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as attended FROM attendance_logs WHERE student_id = ? AND course_id = ?")
    .get('user-stu-01', cs501.id) as any;

  const pct = (attendanceCount.attended / attendanceCount.total) * 100;
  console.log(`  -> CS501 Attendance: ${attendanceCount.attended}/${attendanceCount.total} (${pct.toFixed(2)}%)`);
  if (pct >= 75.0) {
    throw new Error(`CRITICAL: Expected CS501 attendance <75.0% for shortage case, but got ${pct.toFixed(2)}%!`);
  }
  console.log('  -> Shortage trigger successfully verified (<75.0% Condonation Zone).');

  // 5. Verify Domain Fixtures (CIE, Doubts, Fees, Policies)
  console.log('[6/6] Verifying CIE, Doubt pipeline states, ₹ Fees, and Policies...');
  const weakCIE = db.prepare('SELECT * FROM cie_marks WHERE student_id = ? AND total_internal < 25').get('user-stu-01') as any;
  if (!weakCIE) throw new Error('Weak CIE marks record (<25/50) missing!');
  console.log(`  -> Weak CIE detected for course ${weakCIE.course_id} (${weakCIE.total_internal}/50)`);

  const doubtStates = db.prepare('SELECT DISTINCT state FROM doubts').all().map((r: any) => r.state);
  const requiredStates = ['SUBMITTED', 'AI_DRAFTED', 'ESCALATED', 'VERIFIED_PUBLISHED'];
  for (const s of requiredStates) {
    if (!doubtStates.includes(s)) {
      throw new Error(`Doubt lifecycle state "${s}" missing from seeded doubts!`);
    }
  }
  console.log(`  -> Doubt pipeline lifecycle verified: ${doubtStates.join(' -> ')}`);

  const feeRecord = db.prepare('SELECT * FROM fee_records WHERE student_id = ? AND semester = 5').get('user-stu-01') as any;
  if (!feeRecord || feeRecord.total_amount <= 0) throw new Error('Fee record missing or invalid!');
  console.log(`  -> Fee record verified: ₹${feeRecord.total_amount.toLocaleString('en-IN')} (Status: ${feeRecord.status}, Receipt: ${feeRecord.receipt_number})`);

  const recoveryPack = db.prepare('SELECT * FROM recovery_packs WHERE student_id = ?').get('user-stu-01') as any;
  if (!recoveryPack) throw new Error('Recovery study pack missing!');
  console.log(`  -> Recovery pack verified: Triggered by ${recoveryPack.trigger_reason}`);

  console.log('\n====================================================');
  console.log('   ALL DB MIGRATION & SEED VERIFICATION CHECKS PASSED');
  console.log('====================================================\n');
  return true;
}

if (require.main === module) {
  verifyDatabase()
    .then(() => {
      closeDb();
      process.exit(0);
    })
    .catch((err: any) => {
      console.error('\n[VERIFICATION FAILED]', err.message || err);
      closeDb();
      process.exit(1);
    });
}
