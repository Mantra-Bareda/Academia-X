import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('========================================================================');
  console.log(' BACKEND INTEGRATION TESTS: PHASE 10 (WELFARE MICRO-GRANT & VOUCHERS)   ');
  console.log('========================================================================\n');

  // 1. Auth Setup
  console.log('[1/7] Authenticating personas (Admin, HOD, Student)...');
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

  const stuLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'aryan.sharma@college.ac.in', password: 'Pass123!' }),
  });
  const stuData = await stuLogin.json();
  assert.strictEqual(stuData.success, true, 'Student login failed');
  const stuToken = stuData.token;
  console.log('  [PASS] Test 3: Student token acquired (Aryan Sharma)');

  // 2. Aid Pools
  console.log('\n[2/7] Testing Micro-Aid Escrow Pools...');
  const poolsRes = await fetch(`${BASE_URL}/api/welfare/pools`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const poolsData = await poolsRes.json();
  assert.strictEqual(poolsData.success, true);
  assert.ok(poolsData.pools.length >= 3, 'Expected at least 3 baseline pools');
  console.log(`  [PASS] Test 4: Aid pools retrieved (Count: ${poolsData.pools.length}, Top Pool Balance: ₹${poolsData.pools[0].available_balance})`);

  // Establish new pool
  const createPoolRes = await fetch(`${BASE_URL}/api/welfare/pools`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'Class of 2015 Silver Jubilee Relief Fund',
      amount: 75000,
      sponsor_contact: 'alumni-2015@college.ac.in',
    }),
  });
  const createPoolData = await createPoolRes.json();
  assert.strictEqual(createPoolData.success, true);
  const newPoolId = createPoolData.pool.id;
  assert.strictEqual(createPoolData.pool.available_balance, 75000);
  console.log(`  [PASS] Test 5: New micro-aid pool created (ID: ${newPoolId}, Escrow: ₹75,000)`);

  // 3. 4-Hour Emergency Fast-Track Protocol Test
  console.log('\n[3/7] Testing 4-Hour Emergency Fast-Track Protocol...');
  const fastTrackRes = await fetch(`${BASE_URL}/api/welfare/grants/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${stuToken}` },
    body: JSON.stringify({
      pool_id: 'pool-02',
      category: 'MEAL_INSECURITY',
      amount_requested: 1200,
      justification: 'Urgent hostel mess balance deficit before weekend exam period.',
    }),
  });
  const fastTrackData = await fastTrackRes.json();
  assert.strictEqual(fastTrackData.success, true);
  assert.strictEqual(fastTrackData.autoApproved, true, 'Expected Fast-Track auto approval');
  assert.strictEqual(fastTrackData.grantRequest.status, 'DISBURSED');
  assert.strictEqual(fastTrackData.grantRequest.supporting_doc_ref, 'SYSTEM_FAST_TRACK_ARBITER');
  assert.ok(fastTrackData.voucher, 'Expected instant digital voucher');
  assert.strictEqual(fastTrackData.voucher.vendor_category, 'CAMPUS_DINING');
  assert.ok(fastTrackData.voucher.voucher_code.startsWith('AX-MEAL-'));
  const diningVoucherCode = fastTrackData.voucher.voucher_code;
  console.log(`  [PASS] Test 6: Fast-track auto-approval triggered! Issued dining voucher: ${diningVoucherCode} (Val: ₹1,200)`);

  // 4. Standard Application & Arbiter Adjudication
  console.log('\n[4/7] Testing Standard Application & Arbiter Adjudication Workflow...');
  const stdAppRes = await fetch(`${BASE_URL}/api/welfare/grants/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${stuToken}` },
    body: JSON.stringify({
      pool_id: newPoolId,
      category: 'STUDY_MATERIAL',
      amount_requested: 2500,
      justification: 'Semester V Advanced Distributed Systems & Cloud Security reference volumes required for capstone.',
    }),
  });
  const stdAppData = await stdAppRes.json();
  assert.strictEqual(stdAppData.success, true);
  assert.strictEqual(stdAppData.autoApproved, false, 'Expected standard queue submission');
  const pendingGrantId = stdAppData.grantRequest.id;
  assert.strictEqual(stdAppData.grantRequest.status, 'SUBMITTED');
  console.log(`  [PASS] Test 7: Standard grant submitted to triage queue (ID: ${pendingGrantId})`);

  // Arbiter checks queue with SLA countdown
  const queueRes = await fetch(`${BASE_URL}/api/welfare/grants/queue`, {
    headers: { Authorization: `Bearer ${hodToken}` },
  });
  const queueData = await queueRes.json();
  assert.strictEqual(queueData.success, true);
  const queueItem = queueData.queue.find((q: any) => q.id === pendingGrantId);
  assert.ok(queueItem, 'Pending grant must exist in arbiter queue');
  assert.ok(queueItem.slaRemainingHours <= 4.0, 'SLA remaining hours must be <= 4');
  console.log(`  [PASS] Test 8: Arbiter queue verified (SLA Remaining: ${queueItem.slaRemainingHours} hrs)`);

  // Arbiter adjudicates and approves
  const adjudicateRes = await fetch(`${BASE_URL}/api/welfare/grants/${pendingGrantId}/adjudicate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      action: 'APPROVE',
      vendorCategory: 'BOOKSTORE',
      disbursedAmount: 2500,
      expiryDays: 21,
    }),
  });
  const adjudicateData = await adjudicateRes.json();
  assert.strictEqual(adjudicateData.success, true);
  assert.strictEqual(adjudicateData.status, 'DISBURSED');
  assert.strictEqual(adjudicateData.merchantCategory, 'BOOKSTORE');
  assert.ok(adjudicateData.voucherCode.startsWith('AX-BOOK-'));
  const bookVoucherCode = adjudicateData.voucherCode;
  console.log(`  [PASS] Test 9: Arbiter approved grant! Issued bookstore voucher: ${bookVoucherCode}`);

  // 5. Digital Voucher Wallet & POS Verification
  console.log('\n[5/7] Testing Digital Voucher Wallet & Closed-Loop POS...');
  const walletRes = await fetch(`${BASE_URL}/api/welfare/vouchers/my`, {
    headers: { Authorization: `Bearer ${stuToken}` },
  });
  const walletData = await walletRes.json();
  assert.strictEqual(walletData.success, true);
  assert.ok(walletData.vouchers.length >= 2, 'Expected at least 2 active vouchers in wallet');
  assert.ok(walletData.vouchers[0].qrPayload, 'Expected QR payload');
  console.log(`  [PASS] Test 10: Student wallet retrieved (Active Vouchers: ${walletData.vouchers.length})`);

  // Merchant POS Verification
  const verifyPosRes = await fetch(`${BASE_URL}/api/welfare/vouchers/verify/${diningVoucherCode}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const verifyPosData = await verifyPosRes.json();
  assert.strictEqual(verifyPosData.success, true);
  assert.strictEqual(verifyPosData.valid, true);
  assert.strictEqual(verifyPosData.voucher.remaining_balance, 1200);
  assert.strictEqual(verifyPosData.voucher.vendor_category, 'CAMPUS_DINING');
  console.log(`  [PASS] Test 11: Merchant POS verified voucher (${diningVoucherCode}, Balance: ₹1,200)`);

  // 6. Closed-Loop Restrictions & Redemptions
  console.log('\n[6/7] Testing Closed-Loop Policy Enforcement & POS Redemptions...');
  // Policy violation attempt: dining voucher at bookstore terminal
  const policyFailRes = await fetch(`${BASE_URL}/api/welfare/vouchers/redeem`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      voucher_code: diningVoucherCode,
      amount: 400,
      merchant_id: 'POS-CAMPUS-BOOKSTORE',
      vendor_category: 'BOOKSTORE', // Mismatch!
    }),
  });
  assert.strictEqual(policyFailRes.status, 400, 'Expected 400 on closed-loop category mismatch');
  console.log('  [PASS] Test 12: Closed-loop policy violation blocked correctly (Cannot redeem dining voucher at bookstore)');

  // Partial valid redemption at Dining terminal
  const redeemRes1 = await fetch(`${BASE_URL}/api/welfare/vouchers/redeem`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      voucher_code: diningVoucherCode,
      amount: 450,
      merchant_id: 'POS-CENTRAL-MESS-01',
      vendor_category: 'CAMPUS_DINING',
    }),
  });
  const redeemData1 = await redeemRes1.json();
  assert.strictEqual(redeemData1.success, true);
  assert.strictEqual(redeemData1.amountRedeemed, 450);
  assert.strictEqual(redeemData1.newRemainingBalance, 750);
  console.log(`  [PASS] Test 13: Partial POS redemption processed (₹450 debited, New Balance: ₹750)`);

  // Over-limit balance rejection
  const overLimitRes = await fetch(`${BASE_URL}/api/welfare/vouchers/redeem`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      voucher_code: diningVoucherCode,
      amount: 1000, // Exceeds 750
      merchant_id: 'POS-CENTRAL-MESS-01',
      vendor_category: 'CAMPUS_DINING',
    }),
  });
  assert.strictEqual(overLimitRes.status, 400, 'Expected 400 on over-limit redemption');
  console.log('  [PASS] Test 14: Over-limit redemption rejected (Requested ₹1,000 > Balance ₹750)');

  // 7. Donor Transparency & Global Stats
  console.log('\n[7/7] Testing Anonymized Donor Impact & Global Stats...');
  const impactRes = await fetch(`${BASE_URL}/api/welfare/donors/${newPoolId}/impact`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const impactData = await impactRes.json();
  assert.strictEqual(impactData.success, true);
  assert.ok(impactData.metrics.beneficiariesCount >= 1, 'Expected at least 1 beneficiary');
  assert.ok(impactData.anonymizedGrants.length >= 1);
  assert.ok(impactData.anonymizedGrants[0].anonymized_name.includes('.'), 'Beneficiary name must be anonymized');
  console.log(`  [PASS] Test 15: Anonymized donor impact report verified (Beneficiaries: ${impactData.metrics.beneficiariesCount}, Avg Turnaround: ${impactData.metrics.avgTurnaroundHours}h)`);

  const statsRes = await fetch(`${BASE_URL}/api/welfare/stats`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const statsData = await statsRes.json();
  assert.strictEqual(statsData.success, true);
  assert.ok(statsData.stats.vouchersIssued >= 2);
  assert.ok(statsData.stats.fastTrackAutomatedGrants >= 1);
  console.log(`  [PASS] Test 16: Global welfare statistics verified (Fast-Track Count: ${statsData.stats.fastTrackAutomatedGrants}, Total Vouchers: ${statsData.stats.vouchersIssued})`);

  console.log('\n========================================================================');
  console.log(' ALL 16 PHASE 10 BACKEND INTEGRATION TESTS PASSED PERFECTLY (100%)      ');
  console.log('========================================================================\n');
}

runTests().catch((err) => {
  console.error('\n[TEST RUNNER FATAL ERROR]', err);
  process.exit(1);
});
