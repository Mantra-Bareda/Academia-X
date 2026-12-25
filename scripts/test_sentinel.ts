import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('========================================================================');
  console.log(' BACKEND INTEGRATION TESTS: PHASE 9 (RETENTION SENTINEL & WORKLOAD)    ');
  console.log('========================================================================\n');

  // 1. Auth Setup
  console.log('[1/7] Authenticating personas (Admin, HOD, Faculty)...');
  const adminLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' }),
  });
  const adminData = await adminLogin.json();
  assert.strictEqual(adminData.success, true, 'Admin login failed');
  const adminToken = adminData.token;
  console.log('  [PASS] Test 1: Admin token acquired');

  const hodLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'ks.venkatesh@college.ac.in', password: 'Pass123!' }),
  });
  const hodData = await hodLogin.json();
  assert.strictEqual(hodData.success, true, 'HOD login failed');
  const hodToken = hodData.token;
  console.log('  [PASS] Test 2: HOD token acquired');

  const facLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'radhika.nair@college.ac.in', password: 'Pass123!' }),
  });
  const facData = await facLogin.json();
  assert.strictEqual(facData.success, true, 'Faculty login failed');
  const facToken = facData.token;
  console.log('  [PASS] Test 3: Faculty token acquired');

  // 2. Sentinel At-Risk Students & Telemetry
  console.log('\n[2/7] Testing Retention Sentinel & Triage Radar...');
  const atRiskRes = await fetch(`${BASE_URL}/api/sentinel/students/at-risk`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const atRiskData = await atRiskRes.json();
  assert.strictEqual(atRiskData.success, true);
  assert.ok(atRiskData.students.length >= 1, 'Expected at least 1 student profile');
  assert.ok(atRiskData.metrics.totalTracked >= 1, 'Expected totalTracked metric');
  console.log(`  [PASS] Test 4: At-risk students retrieved (Count: ${atRiskData.students.length}, Mean Risk: ${atRiskData.metrics.meanCohortRisk})`);

  // 3. Telemetry Signal Ingestion
  console.log('\n[3/7] Ingesting Campus Telemetry Signals...');
  const ingestRes = await fetch(`${BASE_URL}/api/sentinel/events/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      student_id: 'user-stu-01',
      source_channel: 'DINING_SWIPE',
      event_timestamp: new Date().toISOString(),
      metadata: { meal: 'DINNER', hall: 'North Mess Wing' },
    }),
  });
  const ingestData = await ingestRes.json();
  assert.strictEqual(ingestData.success, true);
  assert.ok(ingestData.eventId, 'Expected eventId returned');
  assert.ok(ingestData.profile, 'Expected updated profile returned');
  console.log(`  [PASS] Test 5: Telemetry event ingested (Event ID: ${ingestData.eventId}, New Risk: ${ingestData.profile.composite_risk_score})`);

  // Recent events stream
  const streamRes = await fetch(`${BASE_URL}/api/sentinel/events/recent`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const streamData = await streamRes.json();
  assert.strictEqual(streamData.success, true);
  assert.ok(streamData.events.length >= 1, 'Expected events in recent stream');
  console.log(`  [PASS] Test 6: Recent telemetry stream fetched (Events: ${streamData.events.length})`);

  // Student Longitudinal Trajectory
  const trajRes = await fetch(`${BASE_URL}/api/sentinel/student/user-stu-01/trajectory`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const trajData = await trajRes.json();
  assert.strictEqual(trajData.success, true);
  assert.strictEqual(trajData.student.id, 'user-stu-01');
  assert.ok(trajData.events.length >= 1);
  console.log(`  [PASS] Test 7: Longitudinal trajectory retrieved for user-stu-01 (${trajData.events.length} multi-signal points)`);

  // 4. Counselor Interventions Case Management
  console.log('\n[4/7] Testing Counselor Interventions Workflow...');
  const createInvRes = await fetch(`${BASE_URL}/api/sentinel/interventions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      student_id: 'user-stu-01',
      intervention_type: 'WELLNESS_CHECK',
      notes: 'Initial counselor dialogue conducted. Academic stress addressed with peer mentoring recommendation.',
      follow_up_date: '2026-12-05',
    }),
  });
  const createInvData = await createInvRes.json();
  assert.strictEqual(createInvData.success, true);
  const interventionId = createInvData.intervention.id;
  assert.strictEqual(createInvData.intervention.status, 'OPEN');
  console.log(`  [PASS] Test 8: Intervention case created (ID: ${interventionId})`);

  // Update status
  const updateInvRes = await fetch(`${BASE_URL}/api/sentinel/interventions/${interventionId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'RESOLVED' }),
  });
  const updateInvData = await updateInvRes.json();
  assert.strictEqual(updateInvData.success, true);
  console.log(`  [PASS] Test 9: Intervention status updated to RESOLVED`);

  // Re-evaluate cohort
  const evalRes = await fetch(`${BASE_URL}/api/sentinel/evaluate-cohort`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const evalData = await evalRes.json();
  assert.strictEqual(evalData.success, true);
  assert.ok(evalData.totalEvaluated >= 1);
  console.log(`  [PASS] Test 10: Cohort re-evaluation synthesized (${evalData.totalEvaluated} student profiles refreshed)`);

  // 5. Faculty Workload Equilibrium Ledger
  console.log('\n[5/7] Testing Faculty Workload Ledger & Burnout Radar...');
  const facLoadRes = await fetch(`${BASE_URL}/api/workload/faculty?term=2025-SPRING`, {
    headers: { Authorization: `Bearer ${hodToken}` },
  });
  const facLoadData = await facLoadRes.json();
  assert.strictEqual(facLoadData.success, true);
  assert.ok(facLoadData.faculty.length >= 1, 'Expected faculty in workload list');
  assert.ok(facLoadData.summary.totalFaculty >= 1);
  console.log(`  [PASS] Test 11: Faculty workload list retrieved (Faculty Count: ${facLoadData.faculty.length}, Burnout Alerts: ${facLoadData.summary.burnoutAlertCount})`);

  // Specific faculty equilibrium
  const eqRes = await fetch(`${BASE_URL}/api/workload/faculty/user-fac-01/equilibrium?term=2025-SPRING`, {
    headers: { Authorization: `Bearer ${facToken}` },
  });
  const eqData = await eqRes.json();
  assert.strictEqual(eqData.success, true);
  assert.ok(eqData.items.length >= 1);
  assert.ok(eqData.metrics.totalWeightedHours > 0);
  console.log(`  [PASS] Test 12: Dr. Radhika Nair equilibrium verified (Weighted Load: ${eqData.metrics.totalWeightedHours} hrs/wk)`);

  // Allocate new workload item
  const allocRes = await fetch(`${BASE_URL}/api/workload/allocate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hodToken}` },
    body: JSON.stringify({
      faculty_id: 'user-fac-01',
      term_id: '2025-SPRING',
      activity_category: 'DIRECT_TEACHING',
      description: 'CS502 Cloud Security Principles (Additional Lecture)',
      hours_per_week: 3.0,
    }),
  });
  const allocData = await allocRes.json();
  assert.strictEqual(allocData.success, true);
  const allocatedId = allocData.item.id;
  console.log(`  [PASS] Test 13: Workload item allocated (ID: ${allocatedId}, Category: DIRECT_TEACHING)`);

  // HOD verify workload
  const verifyRes = await fetch(`${BASE_URL}/api/workload/verify/${allocatedId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${hodToken}` },
  });
  const verifyData = await verifyRes.json();
  assert.strictEqual(verifyData.success, true);
  assert.strictEqual(verifyData.item.verified_by_hod, 1);
  console.log(`  [PASS] Test 14: Workload item verified by HOD`);

  // 6. UGC / AICTE CAS Promotion & PBAS Dossier
  console.log('\n[6/7] Testing UGC/AICTE CAS Promotion Dossier...');
  const dossierRes = await fetch(`${BASE_URL}/api/workload/faculty/user-fac-01/dossier`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const dossierData = await dossierRes.json();
  assert.strictEqual(dossierData.success, true);
  assert.ok(dossierData.metrics.totalApiScore >= 75.0, 'Expected API score >= 75 for promotion eligibility');
  assert.strictEqual(dossierData.metrics.eligibleForPromotion, true);
  console.log(`  [PASS] Test 15: CAS PBAS Scorecard retrieved (Total API: ${dossierData.metrics.totalApiScore} pts, Eligible: true)`);

  // Add PBAS milestone
  const addMilestoneRes = await fetch(`${BASE_URL}/api/workload/dossier/milestone`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      faculty_id: 'user-fac-01',
      milestone_type: 'PUB_SCOPUS',
      title: 'Scalable Consensus Protocols in Byzantine Environments (ACM TOCS)',
      points_awarded: 15.0,
      audit_ref: 'DOI:10.1145/3698124',
    }),
  });
  const addMilestoneData = await addMilestoneRes.json();
  assert.strictEqual(addMilestoneData.success, true);
  console.log(`  [PASS] Test 16: New PBAS milestone logged (+15 pts)`);

  // 7. Cryptographic CAS Promotion Dossier Generation
  console.log('\n[7/7] Synthesizing Official UGC/AICTE CAS Promotion Dossier...');
  const genDossierRes = await fetch(`${BASE_URL}/api/workload/dossier/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ faculty_id: 'user-fac-01' }),
  });
  const genDossierData = await genDossierRes.json();
  assert.strictEqual(genDossierData.success, true);
  assert.ok(genDossierData.dossier.cryptographicProofHash, 'Expected cryptographic SHA-256 hash');
  assert.strictEqual(genDossierData.dossier.promotionRecommendation, 'RECOMMENDED_FOR_CAS_STAGE_IV');
  console.log(`  [PASS] Test 17: Official CAS Promotion Dossier synthesized!`);
  console.log(`    Ref: ${genDossierData.dossier.dossierNumber}`);
  console.log(`    Recommendation: ${genDossierData.dossier.promotionRecommendation}`);
  console.log(`    SHA-256 Proof: ${genDossierData.dossier.cryptographicProofHash}`);

  console.log('\n========================================================================');
  console.log('  ALL 17 PHASE 9 BACKEND INTEGRATION TESTS PASSED PERFECTLY (100%)      ');
  console.log('========================================================================\n');
}

runTests().catch((err) => {
  console.error('\n[TEST RUNNER FATAL ERROR]', err);
  process.exit(1);
});
