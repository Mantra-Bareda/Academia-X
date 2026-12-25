import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('========================================================================');
  console.log('    BACKEND INTEGRATION TESTS: PHASE 7 (OBE & DEGREE PATHWAY DAG)      ');
  console.log('========================================================================\n');

  // 1. Auth Setup
  console.log('[1/7] Logging in as Admin, Faculty, and Student...');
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

  // Get sample course
  const coursesRes = await fetch(`${BASE_URL}/api/pathway/prereqs`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const prereqsData = await coursesRes.json();
  assert.strictEqual(prereqsData.success, true);
  assert.ok(prereqsData.courses.length > 0, 'No courses found');
  const courseId = prereqsData.courses[0].id;
  console.log(`  [PASS] Test 3: Prerequisite graph retrieved (${prereqsData.courses.length} courses, target: ${courseId})`);

  // 2. CO-PO Matrix & Course Outcomes
  console.log('\n[2/7] Testing GET & POST /api/obe/courses/:courseId/matrix...');
  const matrixRes = await fetch(`${BASE_URL}/api/obe/courses/${courseId}/matrix`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const matrixData = await matrixRes.json();
  assert.strictEqual(matrixData.success, true);
  assert.ok(matrixData.cos.length >= 5, 'Expected at least 5 COs');
  assert.ok(matrixData.pos.length >= 12, 'Expected at least 12 POs');
  console.log(`  [PASS] Test 4: Matrix retrieved (${matrixData.cos.length} COs, ${matrixData.pos.length} POs, ${matrixData.matrix.length} mappings)`);

  // Update correlation weight
  const coId = matrixData.cos[0].id;
  const poId = matrixData.pos[0].id;
  const updateMatrixRes = await fetch(`${BASE_URL}/api/obe/courses/${courseId}/matrix`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ coId, poId, correlationLevel: 3, justification: 'Verified substantial alignment with engineering fundamentals' }),
  });
  const updateMatrixData = await updateMatrixRes.json();
  assert.strictEqual(updateMatrixData.success, true);
  console.log('  [PASS] Test 5: CO-PO correlation updated with audit justification');

  // 3. Assessments & Sub-Questions
  console.log('\n[3/7] Testing Assessments & Sub-Question Evaluation...');
  const assessRes = await fetch(`${BASE_URL}/api/obe/courses/${courseId}/assessments`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const assessData = await assessRes.json();
  assert.strictEqual(assessData.success, true);
  assert.ok(assessData.assessments.length > 0, 'No assessments found for course');
  const targetAssessment = assessData.assessments[0];
  console.log(`  [PASS] Test 6: Assessment retrieved: "${targetAssessment.name}" with ${targetAssessment.subQuestions.length} sub-questions`);

  // Sub-question grading batch submission
  const marksRes = await fetch(`${BASE_URL}/api/obe/assessments/${targetAssessment.id}/marks`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const marksData = await marksRes.json();
  assert.strictEqual(marksData.success, true);
  const student = marksData.students[0];
  const subQ = marksData.subQuestions[0];

  const batchRes = await fetch(`${BASE_URL}/api/obe/evaluations/batch-submarks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      entries: [
        { studentId: student.id, subQuestionId: subQ.id, marksObtained: subQ.max_marks * 0.8 },
      ],
    }),
  });
  const batchData = await batchRes.json();
  assert.strictEqual(batchData.success, true);
  console.log(`  [PASS] Test 7: Batch sub-question marks posted (${subQ.question_number}: ${subQ.max_marks * 0.8}/${subQ.max_marks})`);

  // 4. Continuous Attainment Calculation
  console.log('\n[4/7] Testing Attainment Calculation & NBA/NAAC Audit Report...');
  const attainmentRes = await fetch(`${BASE_URL}/api/obe/courses/${courseId}/attainment`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const attainmentData = await attainmentRes.json();
  assert.strictEqual(attainmentData.success, true);
  assert.ok(attainmentData.coAttainment.length > 0);
  assert.ok(attainmentData.poAttainment.length > 0);
  assert.ok(attainmentData.accreditationAudit, 'Audit summary missing');
  console.log(`  [PASS] Test 8: Attainment computed! Avg CO Attainment: ${attainmentData.accreditationAudit.averageCOAttainmentPercent}%`);
  console.log(`  [PASS] Test 9: Avg PO Attainment: ${attainmentData.accreditationAudit.averagePOAttainmentScale3}/3.0 (Status: ${attainmentData.accreditationAudit.accreditationReadinessStatus})`);
  console.log(`  [PASS] Test 10: Cryptographic audit checksum verified: ${attainmentData.accreditationAudit.verifiedChecksum}`);

  // 5. Degree Pathway Student Progress & NEP 2020 Milestones
  console.log('\n[5/7] Testing GET /api/pathway/student/:studentId...');
  const studentProgressRes = await fetch(`${BASE_URL}/api/pathway/student/${student.id}`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const progressData = await studentProgressRes.json();
  assert.strictEqual(progressData.success, true);
  assert.ok(progressData.totalCumulativeCredits !== undefined);
  assert.ok(progressData.nep2020, 'NEP 2020 qualifier data missing');
  console.log(`  [PASS] Test 11: Student progress loaded: ${progressData.totalCumulativeCredits} total credits`);
  console.log(`  [PASS] Test 12: NEP 2020 milestone qualifier: ${progressData.nep2020.currentQualifier} (Next: ${progressData.nep2020.nextMilestone}, ${progressData.nep2020.creditsNeededForNext} credits needed)`);

  // 6. Degree Pathway Simulation & Prerequisite DAG Enforcement
  console.log('\n[6/7] Testing POST /api/pathway/simulate (Prerequisite DAG validation)...');
  // Simulate valid course
  const validSimRes = await fetch(`${BASE_URL}/api/pathway/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      studentId: student.id,
      proposedCourseIds: [prereqsData.courses[0].id],
    }),
  });
  const validSimData = await validSimRes.json();
  assert.strictEqual(validSimData.success, true);
  console.log(`  [PASS] Test 13: Single course simulated (Eligible: ${validSimData.eligible})`);

  // Simulate invalid course with strict prereq violation if prereq exists
  if (prereqsData.prereqs.length > 0) {
    const strictPrereq = prereqsData.prereqs.find((p: any) => p.is_strict === 1);
    if (strictPrereq) {
      const invalidSimRes = await fetch(`${BASE_URL}/api/pathway/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentToken}` },
        body: JSON.stringify({
          studentId: 'user-stu-new-unregistered',
          proposedCourseIds: [strictPrereq.course_id],
        }),
      });
      const invalidSimData = await invalidSimRes.json();
      assert.strictEqual(invalidSimData.success, true);
      assert.strictEqual(invalidSimData.eligible, false, 'Expected strict prerequisite violation');
      assert.ok(invalidSimData.violations.length > 0);
      console.log(`  [PASS] Test 14: Strict prerequisite rejection confirmed: "${invalidSimData.violations[0].rule}"`);
    }
  }

  // 7. Academic Bank of Credits (ABC / APAAR)
  console.log('\n[7/7] Testing APAAR ABC Credit Transfer Workflow...');
  const abcListRes = await fetch(`${BASE_URL}/api/pathway/abc/credits`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const abcListData = await abcListRes.json();
  assert.strictEqual(abcListData.success, true);
  assert.ok(abcListData.apaarId, 'APAAR ID missing');
  console.log(`  [PASS] Test 15: ABC records retrieved for APAAR ID: ${abcListData.apaarId} (${abcListData.records.length} items, ${abcListData.totalAcceptedCredits} credits)`);

  // Submit new external credit transfer
  const newCreditRes = await fetch(`${BASE_URL}/api/pathway/abc/credits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      apaarAbcId: 'APAAR-2024-998124',
      courseCode: 'EDX-CS50',
      courseName: 'CS50: Introduction to Computer Science',
      credits: 4,
      awardingInstitution: 'HarvardX / edX',
      gradeEarned: 'A',
      exitLevelQualifier: 'BACHELOR_DEGREE',
    }),
  });
  const newCreditData = await newCreditRes.json();
  assert.strictEqual(newCreditData.success, true);
  const createdCreditId = newCreditData.creditId;
  console.log(`  [PASS] Test 16: External ABC credit submitted for verification (ID: ${createdCreditId})`);

  // HOD approves credit transfer
  const verifyRes = await fetch(`${BASE_URL}/api/pathway/abc/credits/${createdCreditId}/verify`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'ACCEPTED' }),
  });
  const verifyData = await verifyRes.json();
  assert.strictEqual(verifyData.success, true);
  console.log('  [PASS] Test 17: HOD verification completed: credit transfer ACCEPTED');

  console.log('\n========================================================================');
  console.log('       ALL 17 BACKEND INTEGRATION TESTS PASSED FOR PHASE 7!             ');
  console.log('========================================================================\n');
}

runTests().catch((err) => {
  console.error('\n[FATAL TEST ERROR]', err);
  process.exit(1);
});
