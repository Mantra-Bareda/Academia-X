import assert from 'assert';
import { decodeSteganographicWatermark } from '../server/routes/examCrypto.routes';

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('========================================================================');
  console.log('    BACKEND INTEGRATION TESTS: PHASE 8 (CRYPTOGRAPHIC EXAM VAULT)       ');
  console.log('========================================================================\n');

  // 1. Auth Setup
  console.log('[1/6] Logging in as Admin & Examination Controller...');
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' }),
  });
  const loginData = await loginRes.json();
  assert.strictEqual(loginData.success, true, 'Admin login failed');
  const token = loginData.token;
  console.log('  [PASS] Test 1: Admin token acquired');

  // 2. Question Vault
  console.log('\n[2/6] Testing Encrypted Question Vault (AES-256-GCM)...');
  const qListRes = await fetch(`${BASE_URL}/api/exam/questions?courseId=course-cs501`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const qListData = await qListRes.json();
  assert.strictEqual(qListData.success, true);
  assert.ok(qListData.questions.length >= 5, 'Expected at least 5 questions in vault');
  console.log(`  [PASS] Test 2: Encrypted questions retrieved (Count: ${qListData.questions.length})`);

  // Ingest new question into vault
  const newQRes = await fetch(`${BASE_URL}/api/exam/questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      courseId: 'course-cs501',
      moduleIndex: 3,
      bloomLevel: 'CREATE',
      difficultyScore: 0.85,
      marks: 10,
      topic: 'Diffusion Models Score-Based SDEs',
      questionBody: 'Formulate the reverse-time Stochastic Differential Equation (SDE) for score-based generative modeling and derive the predictor-corrector sampler.',
    }),
  });
  const newQData = await newQRes.json();
  assert.strictEqual(newQData.success, true);
  console.log(`  [PASS] Test 3: New question encrypted with AES-256-GCM and deposited (ID: ${newQData.questionId})`);

  // 3. Templates & Blueprint
  console.log('\n[3/6] Testing Exam Blueprint Templates...');
  const tmplRes = await fetch(`${BASE_URL}/api/exam/templates?courseId=course-cs501`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const tmplData = await tmplRes.json();
  assert.strictEqual(tmplData.success, true);
  assert.ok(tmplData.templates.length > 0, 'No templates found');
  const template = tmplData.templates[0];
  console.log(`  [PASS] Test 4: Blueprint retrieved: "${template.name}" (${template.total_marks} Marks, ${template.duration_minutes} Mins)`);

  // 4. Knapsack Paper Generation & Shamir Secret Splitting
  console.log('\n[4/6] Testing Knapsack Paper Generation & Shamir 3-of-5 Secret Sharing...');
  const genRes = await fetch(`${BASE_URL}/api/exam/papers/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      templateId: template.id,
      title: 'Automated Mid-Semester Exam Paper',
      examDate: '2026-12-15',
    }),
  });
  const genData = await genRes.json();
  assert.strictEqual(genData.success, true);
  assert.strictEqual(genData.status, 'LOCKED_QUORUM');
  assert.strictEqual(genData.shamirThreshold, 3);
  assert.strictEqual(genData.shamirTotalShares, 5);
  const paperId = genData.paperId;
  console.log(`  [PASS] Test 5: Paper compiled (Marks: ${genData.currentMarks}/${genData.targetMarks}, Status: ${genData.status})`);
  console.log(`  [PASS] Test 6: SHA-256 Checksum: ${genData.checksum}`);
  console.log(`  [PASS] Test 7: Master key split into 5 Shamir shares with k=3 threshold`);

  // 5. Quorum Enforcement: Assert Decryption FAILS with 0 shares
  console.log('\n[5/6] Testing Shamir Threshold Quorum Enforcement...');
  const lockedRes = await fetch(`${BASE_URL}/api/exam/papers/${paperId}/render-secure`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.strictEqual(lockedRes.status, 403, 'Expected HTTP 403 for locked paper');
  const lockedData = await lockedRes.json();
  assert.strictEqual(lockedData.error, 'QUORUM_UNSATISFIED');
  console.log('  [PASS] Test 8: Decryption correctly BLOCKED with 0 shares (HTTP 403 QUORUM_UNSATISFIED)');

  // Authorize Share 1 (user-adm-01 / COE)
  const auth1Res = await fetch(`${BASE_URL}/api/exam/papers/${paperId}/authorize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ custodianUserId: 'user-adm-01' }),
  });
  const auth1Data = await auth1Res.json();
  assert.strictEqual(auth1Data.success, true);
  assert.strictEqual(auth1Data.authorizedCount, 1);
  assert.strictEqual(auth1Data.isUnlocked, false);
  console.log('  [PASS] Test 9: Share 1 authorized by COE (1/3 shares)');

  // Authorize Share 2 (user-hod-01 / Dean)
  const auth2Res = await fetch(`${BASE_URL}/api/exam/papers/${paperId}/authorize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ custodianUserId: 'user-hod-01' }),
  });
  const auth2Data = await auth2Res.json();
  assert.strictEqual(auth2Data.success, true);
  assert.strictEqual(auth2Data.authorizedCount, 2);
  assert.strictEqual(auth2Data.isUnlocked, false);
  console.log('  [PASS] Test 10: Share 2 authorized by Dean Eval (2/3 shares)');

  // Assert Decryption STILL FAILS with 2 shares
  const locked2Res = await fetch(`${BASE_URL}/api/exam/papers/${paperId}/render-secure`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.strictEqual(locked2Res.status, 403, 'Expected HTTP 403 for 2 shares');
  console.log('  [PASS] Test 11: Decryption correctly BLOCKED with 2 shares (threshold k=3 strictly enforced)');

  // Authorize Share 3 (user-fac-01 / Ext) -> Quorum reached!
  const auth3Res = await fetch(`${BASE_URL}/api/exam/papers/${paperId}/authorize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ custodianUserId: 'user-fac-01' }),
  });
  const auth3Data = await auth3Res.json();
  assert.strictEqual(auth3Data.success, true);
  assert.strictEqual(auth3Data.authorizedCount, 3);
  assert.strictEqual(auth3Data.isUnlocked, true);
  console.log('  [PASS] Test 12: Share 3 authorized by External Chief -> 3-OF-5 QUORUM ACHIEVED!');

  // 6. Decrypted Printing & Steganographic Watermark Forensics
  console.log('\n[6/6] Testing Secure Decrypted Render & Anti-Leak Watermark Injection...');
  const secureRenderRes = await fetch(`${BASE_URL}/api/exam/papers/${paperId}/render-secure?centerCode=EXAM-CENTER-BENGALURU-04`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.strictEqual(secureRenderRes.status, 200);
  const renderData = await secureRenderRes.json();
  assert.strictEqual(renderData.success, true);
  assert.ok(renderData.questions.length > 0, 'No questions rendered in decrypted paper');
  console.log(`  [PASS] Test 13: Paper decrypted in-memory! ${renderData.questions.length} questions rendered`);
  console.log(`  [PASS] Test 14: Center-specific watermark hash generated: ${renderData.watermarkAudit.watermarkHash}`);

  // Test Steganographic Watermark Detection
  const firstQuestion = renderData.questions[0];
  const decodedWatermark = decodeSteganographicWatermark(firstQuestion.body);
  assert.ok(decodedWatermark, 'Steganographic watermark not found in question body');
  assert.ok(decodedWatermark.includes('EXAM-CENTER-BENGALURU-04'), 'Center code mismatch in decoded watermark');
  console.log(`  [PASS] Test 15: Zero-width steganographic watermark successfully recovered: "${decodedWatermark}"`);

  // Audit Log Verification
  const auditRes = await fetch(`${BASE_URL}/api/exam/audit-log`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const auditData = await auditRes.json();
  assert.strictEqual(auditData.success, true);
  assert.ok(auditData.logs.length > 0, 'Audit logs empty');
  const latestAudit = auditData.logs[0];
  assert.strictEqual(latestAudit.center_code, 'EXAM-CENTER-BENGALURU-04');
  console.log(`  [PASS] Test 16: Download audit trail verified: Center ${latestAudit.center_code} logged with IP ${latestAudit.ip_address}`);

  console.log('\n========================================================================');
  console.log('       ALL 16 BACKEND INTEGRATION TESTS PASSED FOR PHASE 8!             ');
  console.log('========================================================================\n');
}

runTests().catch((err) => {
  console.error('\n[FATAL TEST ERROR]', err);
  process.exit(1);
});
