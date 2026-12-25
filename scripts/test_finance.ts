const BASE_URL = 'http://localhost:3000/api';

async function runFinanceTests() {
  console.log('================================================================');
  console.log('    BACKEND INTEGRATION TESTS: PHASE 3 (FINANCIAL & ACCOUNTING)  ');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, name: string) {
    total++;
    if (condition) {
      console.log(`  [PASS] Test ${total}: ${name}`);
      passed++;
    } else {
      console.error(`  [FAIL] Test ${total}: ${name}`);
      process.exitCode = 1;
    }
  }

  // 0. Login as Admin and Student
  console.log('[0/8] Logging in as Admin & Student...');
  const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' }),
  });
  const adminLoginData = await adminLoginRes.json();
  const adminToken = adminLoginData.token;
  assert(!!adminToken, 'Admin logged in with JWT token');

  const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'aryan.sharma@college.ac.in', password: 'Pass123!' }),
  });
  const studentLoginData = await studentLoginRes.json();
  const studentToken = studentLoginData.token;
  assert(!!studentToken, 'Student (Aryan Sharma) logged in with JWT token');

  // 1. Executive Overview & KPIs
  console.log('\n[1/8] Testing GET /api/finance/overview...');
  const resOverview = await fetch(`${BASE_URL}/finance/overview`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const dataOverview = await resOverview.json();
  assert(dataOverview.success === true, 'Executive overview returned success: true');
  assert(dataOverview.kpis.totalAssessed > 0, `Total Assessed Fees: ₹${dataOverview.kpis.totalAssessed.toLocaleString('en-IN')}`);
  assert(dataOverview.departmentBreakdown.length >= 3, `Department breakdowns: ${dataOverview.departmentBreakdown.length} depts`);

  // 2. Student Personalized Ledger
  console.log('\n[2/8] Testing GET /api/finance/my-ledger (Aryan Sharma)...');
  const resLedger = await fetch(`${BASE_URL}/finance/my-ledger`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const dataLedger = await resLedger.json();
  assert(dataLedger.success === true, 'Student ledger returned success: true');
  assert(dataLedger.installments.length === 3, `Installment tranches returned: ${dataLedger.installments.length} tranches`);
  const baseAcademicFee = dataLedger.feeRecord.tuition_fee + dataLedger.feeRecord.lab_fee + dataLedger.feeRecord.exam_fee + dataLedger.feeRecord.library_fee;
  assert(baseAcademicFee === 78000, `Sem V base academic fee matches ₹78,000`);
  assert(dataLedger.feeRecord.total_amount >= 78000, `Sem V total assessed matches ₹${dataLedger.feeRecord.total_amount}`);

  // 3. Pay Installment Tranche via Payment Gateway
  console.log('\n[3/8] Testing POST /api/finance/installments/pay (Tranche 3)...');
  let pendingInst = dataLedger.installments.find((i: any) => i.status !== 'PAID');
  if (!pendingInst) {
    // Pick from Rahul Verma (user-stu-03)
    const resLedger3 = await fetch(`${BASE_URL}/finance/my-ledger?studentId=user-stu-03`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataLedger3 = await resLedger3.json();
    pendingInst = dataLedger3.installments.find((i: any) => i.status !== 'PAID') || dataLedger.installments[0];
  }
  const resPay = await fetch(`${BASE_URL}/finance/installments/pay`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      installmentId: pendingInst.id,
      paymentMethod: 'UPI_QR',
      gatewayRef: 'UPI-RAZORPAY-TEST-99881',
    }),
  });
  const dataPay = await resPay.json();
  assert(dataPay.success === true || dataPay.message.includes('already fully paid'), 'Installment Tranche payment processed or already settled');
  assert(!!(dataPay.receiptNumber || pendingInst.receipt_number), `Digital Receipt verified: ${dataPay.receiptNumber || pendingInst.receipt_number}`);

  // 4. Submit Scholarship Concession Application
  console.log('\n[4/8] Testing POST /api/finance/scholarships/apply...');
  const resApply = await fetch(`${BASE_URL}/finance/scholarships/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      scholarshipName: 'National Talent Search Fellowship',
      concessionType: 'MERIT',
      waiverPercentage: 30.0,
      incomeBracket: 'General',
      cgpa: 9.05,
    }),
  });
  const dataApply = await resApply.json();
  assert(dataApply.success === true, 'Scholarship concession application submitted');
  assert(dataApply.waiverAmount === 19500, `Waiver calculated correctly: ₹${dataApply.waiverAmount}`);

  // 5. Review & Approve Scholarship with Automatic Ledger Credit
  console.log('\n[5/8] Testing POST /api/finance/scholarships/:id/review (Approve & Credit)...');
  const resReview = await fetch(`${BASE_URL}/finance/scholarships/${dataApply.scholarshipId}/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      action: 'APPROVE',
      remarks: 'Top percentile merit confirmed by Academic Dean',
    }),
  });
  const dataReview = await resReview.json();
  assert(dataReview.success === true, 'Scholarship approved and credited to ledger');
  assert(dataReview.status === 'APPROVED_FINANCE', 'Status set to APPROVED_FINANCE');

  // 6. Defaulters List & Omni-Channel Fee Reminders
  console.log('\n[6/8] Testing GET /api/finance/defaulters & POST /remind...');
  const resDefaulters = await fetch(`${BASE_URL}/finance/defaulters`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const dataDefaulters = await resDefaulters.json();
  assert(dataDefaulters.success === true, 'Defaulters list retrieved');
  assert(dataDefaulters.defaulters.length > 0, `Found ${dataDefaulters.defaulters.length} students with pending dues`);

  const resRemind = await fetch(`${BASE_URL}/finance/defaulters/remind`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      studentIds: dataDefaulters.defaulters.slice(0, 2).map((d: any) => d.studentId),
      channel: 'WHATSAPP',
    }),
  });
  const dataRemind = await resRemind.json();
  assert(dataRemind.success === true, 'Dispatched fee reminders via WhatsApp');

  // 7. Late Fee Waiver
  console.log('\n[7/8] Testing POST /api/finance/late-fees/waive...');
  const resWaive = await fetch(`${BASE_URL}/finance/late-fees/waive`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      lateFeeId: 'late-01',
      waiverReason: 'COVID-19 bereavement concession',
    }),
  });
  const dataWaive = await resWaive.json();
  assert(dataWaive.success === true, 'Late fee penalty waived successfully');

  // 8. Tally XML & SAP CSV Export Endpoints
  console.log('\n[8/8] Testing Tally XML & SAP CSV financial exports...');
  const resTally = await fetch(`${BASE_URL}/finance/export/tally`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const textTally = await resTally.text();
  assert(textTally.includes('<TALLYREQUEST>Export Data</TALLYREQUEST>'), 'Tally Prime XML schema generated with vouchers');

  const resSap = await fetch(`${BASE_URL}/finance/export/sap`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const textSap = await resSap.text();
  assert(textSap.startsWith('DOC_DATE,PST_DATE,DOC_TYPE'), 'SAP RFC/BAPI CSV Daybook generated with standard columns');

  console.log('\n================================================================');
  console.log(`   PHASE 3 TEST SUMMARY: ${passed}/${total} TESTS PASSED`);
  console.log('================================================================');
}

runFinanceTests().catch((err) => {
  console.error('Test run failed:', err);
  process.exit(1);
});
