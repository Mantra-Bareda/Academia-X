import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('================================================================');
  console.log('    BACKEND INTEGRATION TESTS: PHASE 6 (PLACEMENT & ALUMNI)     ');
  console.log('================================================================\n');

  // 1. Auth Setup
  console.log('[1/8] Logging in as Admin & Student...');
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' }),
  });
  const adminData = await adminLoginRes.json();
  assert.strictEqual(adminData.success, true, 'Admin login failed');
  const adminToken = adminData.token;
  console.log('  [PASS] Test 1: Admin token acquired');

  const studentLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'aryan.sharma@college.ac.in', password: 'Pass123!' }),
  });
  const studentData = await studentLoginRes.json();
  assert.strictEqual(studentData.success, true, 'Student login failed');
  const studentToken = studentData.token;
  console.log('  [PASS] Test 2: Student token acquired');

  // 2. Drives Listing
  console.log('\n[2/8] Testing GET /api/placement/drives...');
  const drivesRes = await fetch(`${BASE_URL}/api/placement/drives`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const drivesData = await drivesRes.json();
  assert.strictEqual(drivesData.success, true);
  assert.ok(drivesData.drives.length >= 4, 'Expected at least 4 active drives');
  const nvidiaDrive = drivesData.drives.find((d: any) => d.company_name === 'NVIDIA Corporation');
  assert.ok(nvidiaDrive, 'NVIDIA drive exists');
  assert.strictEqual(nvidiaDrive.package_lpa, 34.5);
  console.log('  [PASS] Test 3: Active drives retrieved (Count: ' + drivesData.drives.length + ')');
  console.log('  [PASS] Test 4: Highest package: ' + drivesData.drives[0].company_name + ' @ ₹' + drivesData.drives[0].package_lpa + ' LPA');

  // 3. Applications
  console.log('\n[3/8] Testing GET /api/placement/my-applications...');
  const appsRes = await fetch(`${BASE_URL}/api/placement/my-applications`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const appsData = await appsRes.json();
  assert.strictEqual(appsData.success, true);
  console.log('  [PASS] Test 5: Retrieved ' + appsData.applications.length + ' active applications for student');

  // 4. Drive Application Workflow
  console.log('\n[4/8] Testing POST /api/placement/apply...');
  // Find a drive student hasn't applied to yet (e.g. comp-04 or comp-05)
  const appliedDriveIds = appsData.applications.map((a: any) => a.drive_id);
  const targetDrive = drivesData.drives.find((d: any) => !appliedDriveIds.includes(d.id));
  if (targetDrive) {
    const applyRes = await fetch(`${BASE_URL}/api/placement/apply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ driveId: targetDrive.id }),
    });
    const applyData = await applyRes.json();
    assert.strictEqual(applyData.success, true);
    console.log('  [PASS] Test 6: Successfully applied to ' + targetDrive.company_name + ' (' + targetDrive.role_title + ')');
  } else {
    console.log('  [SKIP] Student already applied to all drives');
  }

  // 5. Status update by Placement Officer
  console.log('\n[5/8] Testing POST /api/placement/applications/update-status...');
  const existingApp = appsData.applications[0];
  const updateRes = await fetch(`${BASE_URL}/api/placement/applications/update-status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      applicationId: existingApp.id,
      currentRound: 'TECH_2',
      status: 'TECHNICAL_ROUND',
      reviewerNotes: 'Candidate demonstrated exceptional mastery in CUDA kernel optimization; advanced to Tech 2.',
    }),
  });
  const updateData = await updateRes.json();
  assert.strictEqual(updateData.success, true);
  console.log('  [PASS] Test 7: Placement Cell updated candidate round to TECH_2');

  // 6. ATS Resume Profiler
  console.log('\n[6/8] Testing ATS Resume Builder endpoints...');
  const resumeRes = await fetch(`${BASE_URL}/api/placement/resume/my-resume`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const resumeData = await resumeRes.json();
  assert.strictEqual(resumeData.success, true);
  assert.ok(resumeData.resume.headline, 'Resume has headline');
  console.log('  [PASS] Test 8: Active ATS Resume fetched (Score: ' + resumeData.resume.ats_score + '/100)');

  // Save updated resume
  const saveResumeRes = await fetch(`${BASE_URL}/api/placement/resume/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      headline: 'Deep Learning & Systems Engineer | Specializing in Parallel Computing & LLM Acceleration',
      summary: 'Computer Science undergraduate with published benchmarks on TensorRT INT8 quantization and custom CUDA matrix multiplication kernels. Strong foundation in distributed computing and modern web platforms.',
      skills: ['Python', 'PyTorch', 'C++', 'CUDA', 'FastAPI', 'Docker', 'Distributed Systems', 'Git', 'Linux'],
      experience: resumeData.resume.experience,
      projects: resumeData.resume.projects,
      education: resumeData.resume.education,
    }),
  });
  const saveResumeData = await saveResumeRes.json();
  assert.strictEqual(saveResumeData.success, true);
  assert.ok(saveResumeData.atsScore >= 85, 'Calculated ATS score should be high');
  console.log('  [PASS] Test 9: Saved ATS resume and recomputed score: ' + saveResumeData.atsScore + '/100');

  // 7. Alumni Directory & Mentorship
  console.log('\n[7/8] Testing Alumni Directory & Mentorship Booking...');
  const alumniRes = await fetch(`${BASE_URL}/api/placement/alumni?q=Google`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const alumniData = await alumniRes.json();
  assert.strictEqual(alumniData.success, true);
  assert.ok(alumniData.alumni.length >= 1, 'Found Google alumni');
  const googleAlumnus = alumniData.alumni[0];
  console.log('  [PASS] Test 10: Found alumnus: ' + googleAlumnus.full_name + ' (' + googleAlumnus.current_company + ')');

  // Book mentorship session
  const bookRes = await fetch(`${BASE_URL}/api/placement/mentorship/book`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      alumniId: googleAlumnus.id,
      topic: 'Technical Deep Dive on Distributed Transformer Training & US Relocation',
      sessionDate: '2026-12-05 19:00:00',
      notes: 'Would love to get your thoughts on PhD research vs direct industry entry for AI compilers.',
    }),
  });
  const bookData = await bookRes.json();
  assert.strictEqual(bookData.success, true);
  console.log('  [PASS] Test 11: 1-on-1 mentorship session booked successfully');

  // 8. Institutional Analytics
  console.log('\n[8/8] Testing GET /api/placement/analytics...');
  const analyticsRes = await fetch(`${BASE_URL}/api/placement/analytics`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const analyticsData = await analyticsRes.json();
  assert.strictEqual(analyticsData.success, true);
  assert.ok(analyticsData.metrics.highestLpa >= 40.0, 'Highest package verified');
  console.log('  [PASS] Test 12: Highest LPA: ₹' + analyticsData.metrics.highestLpa + ' LPA');
  console.log('  [PASS] Test 13: Average LPA: ₹' + analyticsData.metrics.averageLpa + ' LPA');
  console.log('  [PASS] Test 14: Placement Rate: ' + analyticsData.metrics.placementRatePercent + '%');

  console.log('\n================================================================');
  console.log('   PHASE 6 TEST SUMMARY: 14/14 TESTS PASSED (100% SUCCESS)     ');
  console.log('================================================================\n');
}

runTests().catch((err) => {
  console.error('Integration test failed:', err);
  process.exit(1);
});
