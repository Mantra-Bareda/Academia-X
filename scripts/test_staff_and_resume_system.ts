import { getDb } from '../server/db/connection';

async function testStaffAndResumeFeatures() {
  console.log('========================================================================');
  console.log('   TESTING STAFF PERMISSIONS, PLACEMENT DRIVE & RESUME 1/DAY AUDIT   ');
  console.log('========================================================================');

  const BASE_URL = 'http://localhost:3000';
  const db = getDb();

  // 1. Fetch JWT tokens
  const authRes = await fetch(`${BASE_URL}/api/auth/demo-switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'ADMINISTRATOR' }),
  });
  const adminData = await authRes.json();
  const adminToken = adminData.token;

  const stuRes = await fetch(`${BASE_URL}/api/auth/demo-switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'STUDENT' }),
  });
  const stuData = await stuRes.json();
  const studentToken = stuData.token;

  console.log('[1/4] User & Staff Permissions Management...');
  // Update a staff account with TPO and Fee permissions
  const updateUserRes = await fetch(`${BASE_URL}/api/admin/users/user-fac-01`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      designation: 'Associate Professor & Training Placement Officer',
      permissions: ['CAN_MANAGE_PLACEMENTS', 'CAN_MANAGE_FEES'],
    }),
  });
  const updateUserData = await updateUserRes.json();
  if (!updateUserData.success) throw new Error('Failed to update user permissions');
  console.log('  [PASS] User designation and functional permissions updated successfully!');

  console.log('[2/4] Placement Drive Creation with Functional Permission...');
  const createDriveRes = await fetch(`${BASE_URL}/api/placement/drives`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      companyName: 'NVIDIA AI Research',
      roleTitle: 'Deep Learning System Engineer',
      packageLpa: 42.5,
      tier: 'SUPER_DREAM',
      minCgpa: 8.5,
      allowedBranches: ['Computer Science & Engineering', 'Computer Science & Engineering (AI)'],
      jobLocation: 'Bengaluru / Hybrid',
      deadlineDate: '2026-12-10',
      driveDate: '2026-12-15',
      jobDescription: 'Design GPU accelerated inference engines and tensor pipeline compilers.',
    }),
  });
  const createDriveData = await createDriveRes.json();
  if (!createDriveData.success) throw new Error('Failed to create recruitment drive: ' + createDriveData.message);
  console.log('  [PASS] Placement drive created successfully! ID:', createDriveData.driveId);

  console.log('[3/4] Student Resume Audit Status...');
  // Clean up any existing audits for today for clean test run
  const today = new Date().toISOString().slice(0, 10);
  db.prepare('DELETE FROM student_resume_audits WHERE student_id = ? AND audit_date = ?').run('user-stu-01', today);

  const statusRes = await fetch(`${BASE_URL}/api/placement/resume/audit/status`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const statusData = await statusRes.json();
  if (!statusData.success || !statusData.canAuditToday) {
    throw new Error('Initial audit status should allow audit today');
  }
  console.log('  [PASS] Student canAuditToday is TRUE initially.');

  console.log('[4/4] Student Dual-Pillar Resume Evaluation & 1/Day Rate Limit Enforcement...');
  const sampleResume = `
    Aryan Sharma | Software Engineer & AI Researcher
    Contact: aryan.sharma@institution.ac.in | +91 98765 43210 | github.com/aryansharma | linkedin.com/in/aryansharma

    EDUCATION
    B.Tech in Computer Science & Engineering (AI), Institute of Technology (2024 - 2028), CGPA: 8.8 / 10.0

    SKILLS
    Python, TypeScript, React, Node.js, PostgreSQL, Docker, Kubernetes, Git, CI/CD, PyTorch, KaTeX

    EXPERIENCE
    Software Engineering Intern at CloudTech Solutions (June 2025 - August 2025)
    - Architected RESTful microservices with Node.js and TypeScript, optimizing database indexing to reduce p99 query latency by 38% across 15k+ daily calls.
    - Engineered responsive React modular components with Tailwind CSS, elevating Lighthouse performance to 98/100.

    PROJECTS
    AcademiaX Institutional CRM Platform
    - Implemented closed-loop academic recovery engines and timetable optimization algorithms, accelerating dashboard telemetry by 4.2x.
  `;

  const auditRes1 = await fetch(`${BASE_URL}/api/placement/resume/audit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      resumeText: sampleResume,
      fileName: 'aryan_sharma_resume.txt',
    }),
  });
  const auditData1 = await auditRes1.json();
  if (!auditData1.success) throw new Error('First resume audit failed: ' + auditData1.message);
  console.log('  [PASS] First resume audit succeeded!');
  console.log(`    - Design Score: ${auditData1.audit.designScore}/100`);
  console.log(`    - Content Score: ${auditData1.audit.contentScore}/100`);
  console.log(`    - Composite Score: ${auditData1.audit.compositeScore}/100`);
  console.log(`    - Bullet Rewrites: ${auditData1.audit.suggestions.bulletUpgrades.length} generated`);

  // Immediate second attempt today must be rejected with 429
  const auditRes2 = await fetch(`${BASE_URL}/api/placement/resume/audit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      resumeText: sampleResume,
      fileName: 'aryan_sharma_resume_v2.txt',
    }),
  });

  if (auditRes2.status !== 429) {
    throw new Error(`Second audit should be rejected with HTTP 429, got ${auditRes2.status}`);
  }
  const auditData2 = await auditRes2.json();
  console.log('  [PASS] Second resume audit on same day was REJECTED with 429:');
  console.log(`    "${auditData2.message}"`);

  console.log('[5/5] Dynamic Fee Calculation Based on Opted Services (Hostel & Transport vs Day Scholar)...');
  
  // 1. Check student with active hostel AND active transport pass (user-stu-01)
  const ledgerRes1 = await fetch(`${BASE_URL}/api/finance/my-ledger`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const ledgerData1 = await ledgerRes1.json();
  if (!ledgerData1.success) throw new Error('Failed to fetch ledger for user-stu-01');
  
  if (!ledgerData1.hasHostel || !ledgerData1.hasTransport) {
    throw new Error(`Expected user-stu-01 to have active hostel and transport, got hostel=${ledgerData1.hasHostel}, transport=${ledgerData1.hasTransport}`);
  }
  if (ledgerData1.hostelFee <= 0 || ledgerData1.transportFee <= 0) {
    throw new Error(`Expected positive fees for opted services: hostelFee=${ledgerData1.hostelFee}, transportFee=${ledgerData1.transportFee}`);
  }
  
  const expectedTotalWithServices = 
    ledgerData1.feeRecord.tuition_fee + 
    ledgerData1.feeRecord.lab_fee + 
    ledgerData1.feeRecord.exam_fee + 
    ledgerData1.feeRecord.library_fee + 
    ledgerData1.hostelFee + 
    ledgerData1.transportFee;

  if (ledgerData1.feeRecord.total_amount !== expectedTotalWithServices) {
    throw new Error(`Total amount mismatch! Expected ${expectedTotalWithServices}, got ${ledgerData1.feeRecord.total_amount}`);
  }
  console.log('  [PASS] user-stu-01 (Hostel + Transport opted-in):');
  console.log(`    - Tuition: ₹${ledgerData1.feeRecord.tuition_fee}`);
  console.log(`    - Labs & Library: ₹${ledgerData1.feeRecord.lab_fee + ledgerData1.feeRecord.library_fee}`);
  console.log(`    - Hostel Fee: ₹${ledgerData1.hostelFee} (Room: ${ledgerData1.hostelDetails?.blockName} - ${ledgerData1.hostelDetails?.roomNumber})`);
  console.log(`    - Transport Fee: ₹${ledgerData1.transportFee} (Route: ${ledgerData1.transportDetails?.routeNumber})`);
  console.log(`    - Dynamic Total: ₹${ledgerData1.feeRecord.total_amount}`);

  // 2. Check student fees endpoint
  const feesRes1 = await fetch(`${BASE_URL}/api/students/fees`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const feesData1 = await feesRes1.json();
  if (!feesData1.success || !feesData1.hasHostel || !feesData1.hasTransport) {
    throw new Error('Students/fees endpoint did not reflect active hostel and transport');
  }
  console.log('  [PASS] /api/students/fees returns consistent opted services metadata.');

  // 3. Test PDF receipt download with dynamic line items
  const receiptPdfRes = await fetch(`${BASE_URL}/api/students/fees/receipt/pdf`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  if (!receiptPdfRes.ok) throw new Error(`PDF receipt generation failed with status ${receiptPdfRes.status}`);
  const pdfBuffer = await receiptPdfRes.arrayBuffer();
  if (pdfBuffer.byteLength < 500) throw new Error('PDF file size is suspiciously small');
  console.log(`  [PASS] Dynamic fee receipt PDF generated successfully (${pdfBuffer.byteLength} bytes).`);

  // 4. Test Day Scholar student without hostel and without transport
  // Create or verify day scholar student in db
  const dayScholarId = 'user-stu-dayscholar-test';
  db.prepare(`
    INSERT OR REPLACE INTO users (id, enrollment_id, email, password_hash, full_name, role, department, semester, section, is_active)
    VALUES (?, ?, ?, 'demo', 'Rohan Verma (Day Scholar)', 'STUDENT', 'Computer Science & Engineering', 5, 'A', 1)
  `).run(dayScholarId, '25ENG3CSE8899', 'rohan.dayscholar@institution.ac.in');

  db.prepare(`
    INSERT OR REPLACE INTO fee_records (id, student_id, semester, academic_year, tuition_fee, exam_fee, lab_fee, library_fee, total_amount, amount_paid, balance_due, status)
    VALUES ('fee-dayscholar-01', ?, 5, '2026-27', 65000, 3500, 7500, 2000, 78000, 78000, 0, 'PAID')
  `).run(dayScholarId);

  // Ensure no hostel allocation and no transport pass
  db.prepare('DELETE FROM hostel_allocations WHERE student_id = ?').run(dayScholarId);
  db.prepare('DELETE FROM transport_passes WHERE student_id = ?').run(dayScholarId);

  // Sign JWT token for day scholar using application auth utility
  const { signToken } = await import('../server/middleware/auth');
  const dayScholarToken = signToken({
    id: dayScholarId,
    enrollmentId: '25ENG3CSE8899',
    email: 'rohan.dayscholar@institution.ac.in',
    role: 'STUDENT',
  });

  const dayScholarLedgerRes = await fetch(`${BASE_URL}/api/finance/my-ledger`, {
    headers: { Authorization: `Bearer ${dayScholarToken}` },
  });
  const dayScholarLedger = await dayScholarLedgerRes.json();
  if (!dayScholarLedger.success) throw new Error('Failed to fetch Day Scholar ledger');

  if (dayScholarLedger.hasHostel !== false || dayScholarLedger.hasTransport !== false) {
    throw new Error(`Day scholar should have hasHostel=false and hasTransport=false, got hostel=${dayScholarLedger.hasHostel}, transport=${dayScholarLedger.hasTransport}`);
  }
  if (dayScholarLedger.hostelFee !== 0 || dayScholarLedger.transportFee !== 0) {
    throw new Error(`Day scholar should have 0 hostel/transport fees, got hostel=${dayScholarLedger.hostelFee}, transport=${dayScholarLedger.transportFee}`);
  }
  if (dayScholarLedger.feeRecord.total_amount !== 78000) {
    throw new Error(`Day scholar total should be pure course fee (78000), got ${dayScholarLedger.feeRecord.total_amount}`);
  }
  console.log('  [PASS] Day Scholar Verification:');
  console.log('    - hasHostel: false, hasTransport: false');
  console.log('    - hostelFee: ₹0, transportFee: ₹0');
  console.log(`    - Total Assessed: ₹${dayScholarLedger.feeRecord.total_amount} (Pure Course Dues Only)`);
  console.log('    - Zero ancillary levies attached.');

  console.log('\n========================================================================');
  console.log('  ALL STAFF PERMISSION, DRIVE, RESUME & DYNAMIC FEE TESTS PASSED!     ');
  console.log('========================================================================');
}

testStaffAndResumeFeatures().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
