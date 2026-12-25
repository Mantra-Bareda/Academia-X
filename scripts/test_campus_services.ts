const BASE_URL = 'http://localhost:3000/api';

async function runCampusServicesTests() {
  console.log('================================================================');
  console.log('    BACKEND INTEGRATION TESTS: PHASE 5 (CAMPUS SERVICES)         ');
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

  // 1. Authentication Login
  console.log('[1/7] Logging in as Admin & Student...');
  const adminLogin = await (await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' }),
  })).json();
  const adminToken = adminLogin.token;
  assert(!!adminToken, 'Admin token acquired');

  const studentLogin = await (await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'aryan.sharma@college.ac.in', password: 'Pass123!' }),
  })).json();
  const studentToken = studentLogin.token;
  assert(!!studentToken, 'Student token acquired');

  // 2. Hostel Allocation & Roommates
  console.log('\n[2/7] Testing GET /api/campus-services/hostel/my-allocation...');
  const resHostel = await (await fetch(`${BASE_URL}/campus-services/hostel/my-allocation`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resHostel.success === true && resHostel.allocated === true, 'Hostel allocation found for student');
  assert(resHostel.allocation.room_number === 'A-304', 'Assigned Room A-304 in Aryabhata Boys Hostel Block A');

  // 3. Report & Resolve Hostel Maintenance Ticket
  console.log('\n[3/7] Testing Hostel Maintenance Ticket lifecycle...');
  const resTicket = await (await fetch(`${BASE_URL}/campus-services/hostel/maintenance/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      category: 'WIFI',
      description: 'Hostel LAN port RJ-45 clipping broken in Room A-304',
      urgency: 'STANDARD',
    }),
  })).json();
  assert(resTicket.success === true, 'Hostel maintenance grievance logged');

  const resResolve = await (await fetch(`${BASE_URL}/campus-services/hostel/maintenance/resolve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      ticketId: resTicket.ticketId,
      remarks: 'Crimped new RJ-45 modular connector and tested 1000Mbps link',
    }),
  })).json();
  assert(resResolve.success === true, 'Warden resolved maintenance ticket');

  // 4. Mess Menu & Fee Rebate
  console.log('\n[4/7] Testing Mess Menu Schedules & Rebate Application...');
  const resMenu = await (await fetch(`${BASE_URL}/campus-services/mess/menu?day=MONDAY`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resMenu.success === true && resMenu.menu.length >= 3, `Monday mess menu returned (${resMenu.menu.length} meal timings)`);

  const resRebate = await (await fetch(`${BASE_URL}/campus-services/mess/rebate/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      startDate: '2026-10-01',
      endDate: '2026-10-04',
      reason: 'Diwali break journey to hometown',
    }),
  })).json();
  assert(resRebate.success === true, 'Mess rebate applied and calculated');
  assert(resRebate.rebateAmount === 450, `Calculated ₹450 rebate for 3 days absence`);

  // 5. Library OPAC Catalog & Book Loan
  console.log('\n[5/7] Testing Library OPAC Search & Borrowing...');
  const resCatalog = await (await fetch(`${BASE_URL}/campus-services/library/catalog?q=Algorithms`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resCatalog.success === true, 'Library OPAC search returned results');
  assert(resCatalog.books.length > 0, `Found book: ${resCatalog.books[0].title}`);

  const resBorrowings = await (await fetch(`${BASE_URL}/campus-services/library/my-borrowings`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resBorrowings.success === true, 'Student borrowed books retrieved');
  assert(resBorrowings.borrowings.length > 0, `Active loans: ${resBorrowings.borrowings.length}`);

  // 6. Renew Library Book Loan
  console.log('\n[6/7] Testing POST /api/campus-services/library/renew...');
  const targetLoan = resBorrowings.borrowings[0];
  const resRenew = await (await fetch(`${BASE_URL}/campus-services/library/renew`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({ borrowingId: targetLoan.borrowing_id }),
  })).json();
  assert(resRenew.success === true, 'Book loan renewed for +14 days');

  // 7. Campus Transport & Live GPS Telemetry
  console.log('\n[7/7] Testing Campus Transport Routes & Live Bus Pass...');
  const resRoutes = await (await fetch(`${BASE_URL}/campus-services/transport/routes`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resRoutes.success === true && resRoutes.routes.length >= 2, `Campus transport fleet active (${resRoutes.routes.length} routes)`);
  assert(resRoutes.routes[0].speed_kmh > 0, `Live GPS Telemetry: Bus moving at ${resRoutes.routes[0].speed_kmh} km/h`);

  const resPass = await (await fetch(`${BASE_URL}/campus-services/transport/my-pass`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resPass.success === true && resPass.hasPass === true, 'Student digital bus pass verified');
  assert(resPass.pass.pass_number.startsWith('BUS-2026-'), `Digital Bus Pass: ${resPass.pass.pass_number}`);

  console.log('\n================================================================');
  console.log(`   PHASE 5 TEST SUMMARY: ${passed}/${total} TESTS PASSED`);
  console.log('================================================================');
}

runCampusServicesTests().catch((err) => {
  console.error('Test run failed:', err);
  process.exit(1);
});
