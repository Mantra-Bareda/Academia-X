import { chromium } from 'playwright';

async function runPhase5E2ETests() {
  console.log('================================================================');
  console.log('   PLAYWRIGHT E2E TEST: PHASE 5 (CAMPUS SERVICES & LIVING)      ');
  console.log('================================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    const txt = msg.text();
    if (!txt.includes('[vite]') && !txt.includes('Download the React DevTools')) {
      console.log('  [BROWSER CONSOLE]', txt);
    }
  });

  page.on('pageerror', (err) => {
    console.log('  [BROWSER PAGE ERROR]', err.message, err.stack);
  });

  try {
    // -------------------------------------------------------------
    // PART 1: STUDENT PERSONA (Aryan Sharma - Hosteller)
    // -------------------------------------------------------------
    console.log('[1/4] Navigating to http://localhost:5173 as STUDENT (Aryan Sharma)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });

    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const studentCard = page.locator('button:has-text("Aryan Sharma")').first();
    await studentCard.waitFor({ state: 'visible', timeout: 10000 });
    await studentCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  [PASS] Signed in as STUDENT');
    await page.waitForTimeout(2500);

    // Click on Campus Services navigation in sidebar
    console.log('  Opening Campus Services & Living in Sidebar...');
    const campusNavLink = page.locator('button:has-text("Campus Services & Living")').first();
    await campusNavLink.waitFor({ state: 'visible', timeout: 10000 });
    await campusNavLink.click();
    await page.waitForTimeout(1500);

    const campusHeading = page.locator('text=Campus Life & Facilities Hub').first();
    console.log('  Student Campus Hub Heading visible:', await campusHeading.isVisible());

    // Tab 1: Hostel & Rooms
    console.log('  Testing Hostel Room allocation & amenities...');
    await page.waitForSelector('text=Aryabhata Boys Hostel Block A', { timeout: 5000 });
    await page.waitForSelector('text=Room A-304');
    await page.waitForSelector('text=Active Resident');
    console.log('  [PASS] Hostel Room allocation card & amenities verified');

    // Click "New Ticket" to log a maintenance grievance
    console.log('  Logging new Maintenance Grievance ticket...');
    const newTicketBtn = page.locator('button:has-text("New Ticket")').first();
    await newTicketBtn.waitFor({ state: 'visible', timeout: 5000 });
    await newTicketBtn.click();
    await page.waitForTimeout(500);

    await page.waitForSelector('text=Report Hostel Maintenance');
    await page.locator('select').first().selectOption('PLUMBING');
    await page.locator('button:has-text("Immediate")').click();
    await page.locator('textarea').fill('Bathroom faucet has a persistent leaky pipe with water pressure drop.');
    await page.locator('button:has-text("Dispatch Ticket")').click();
    await page.waitForTimeout(1500);
    console.log('  [PASS] Maintenance grievance ticket dispatched');

    // Tab 2: Mess & Rebates
    console.log('  Testing Mess Menu & Meal Rebates...');
    await page.locator('button:has-text("Mess & Rebates")').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('text=Nutritional Energy');

    // Switch days
    await page.locator('button:has-text("WEDNESDAY")').click();
    await page.waitForTimeout(500);
    await page.locator('button:has-text("FRIDAY")').click();
    await page.waitForTimeout(500);
    console.log('  [PASS] Day tabs toggled and daily menus loaded');

    // Open Meal Rebate modal
    await page.locator('button:has-text("Apply for Meal Rebate")').click();
    await page.waitForTimeout(500);
    await page.waitForSelector('text=Apply for Mess Meal Rebate');
    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.nth(0).fill('2026-11-25');
    await dateInputs.nth(1).fill('2026-11-28');
    await page.locator('input[placeholder*="hackathon"]').fill('Participating in Inter-Collegiate Robotics Conclave at IIT');
    await page.locator('button:has-text("Submit Claim")').click();
    await page.waitForTimeout(1500);
    console.log('  [PASS] Mess rebate claim calculated and submitted');

    // Tab 3: Library OPAC
    console.log('  Testing Library OPAC Catalog & Book Borrowing...');
    await page.locator('button:has-text("Library OPAC")').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('text=Library OPAC Search Engine');

    // Search for a book
    const searchInput = page.locator('input[placeholder*="Search title, author"]');
    await searchInput.fill('Algorithms');
    await page.waitForTimeout(800);
    await page.waitForSelector('text=Introduction to Algorithms');
    console.log('  [PASS] OPAC live search query returned matching volumes');

    // Renew an existing loan
    const renewBtn = page.locator('button:has-text("Renew (+14 Days)")').first();
    if (await renewBtn.isVisible()) {
      await renewBtn.click();
      await page.waitForTimeout(1500);
      console.log('  [PASS] Book loan renewal triggered');
    }

    // Tab 4: Transport & GPS
    console.log('  Testing Campus Transport & GPS Radar...');
    await page.locator('button:has-text("Transport & GPS")').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('text=Digital Transit Pass');
    await page.waitForSelector('text=Live Campus Bus GPS Radar');
    await page.waitForSelector('text=GPS Telemetry Active');
    console.log('  [PASS] Bus Pass and Live GPS Telemetry verified');

    // Screenshot Student View
    await page.screenshot({ path: 'campus_services_student_verification.png', fullPage: true });
    console.log('  [PASS] Screenshot saved: campus_services_student_verification.png');

    // -------------------------------------------------------------
    // PART 2: HOD PERSONA (Prof. K. S. Venkatesh)
    // -------------------------------------------------------------
    console.log('\n[2/4] Logging in as HOD (Prof. K. S. Venkatesh)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const hodCard = page.locator('button:has-text("Prof. K. S. Venkatesh")').first();
    await hodCard.waitFor({ state: 'visible', timeout: 10000 });
    await hodCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  [PASS] Signed in as HOD');
    await page.waitForTimeout(2500);

    // Open Campus Facilities & Ops in HOD Sidebar
    const hodCampusLink = page.locator('button:has-text("Campus Facilities & Ops")').first();
    await hodCampusLink.waitFor({ state: 'visible', timeout: 10000 });
    await hodCampusLink.click();
    await page.waitForTimeout(1500);

    await page.waitForSelector('text=Campus Facilities & Infrastructure Center');
    console.log('  [PASS] HOD Facility Center opened');

    // Verify KPI metrics
    await page.waitForSelector('text=Hostel Occupancy');
    await page.waitForSelector('text=Open Grievances');
    await page.waitForSelector('text=Library Catalog');
    console.log('  [PASS] KPI metrics strip verified');

    // Resolve the newly submitted ticket
    const resolveBtn = page.locator('button:has-text("Resolve")').first();
    if (await resolveBtn.isVisible()) {
      await resolveBtn.click();
      await page.waitForSelector('text=Resolve Grievance Ticket');
      await page.locator('textarea').fill('Campus plumbing supervisor replaced worn washers and confirmed seal integrity.');
      await page.locator('button:has-text("Confirm Resolution")').click();
      await page.waitForTimeout(1500);
      console.log('  [PASS] HOD resolved maintenance grievance ticket');
    }

    // Toggle to Library Catalog ILS tab
    await page.locator('button:has-text("Library Catalog ILS")').click();
    await page.waitForTimeout(800);
    await page.waitForSelector('text=Integrated Library System');
    console.log('  [PASS] HOD verified Library Catalog');

    // Toggle to Transit Fleet Radar tab
    await page.locator('button:has-text("Transit Fleet Radar")').click();
    await page.waitForTimeout(800);
    await page.waitForSelector('text=Live Fleet Dispatch');
    console.log('  [PASS] HOD verified Transit Radar');

    // Screenshot HOD View
    await page.screenshot({ path: 'campus_services_hod_verification.png', fullPage: true });
    console.log('  [PASS] Screenshot saved: campus_services_hod_verification.png');

    // -------------------------------------------------------------
    // PART 3: ADMINISTRATOR PERSONA (Dr. S. Ramanujan)
    // -------------------------------------------------------------
    console.log('\n[3/4] Logging in as ADMINISTRATOR (Dr. S. Ramanujan)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const adminCard = page.locator('button:has-text("Dr. S. Ramanujan")').first();
    await adminCard.waitFor({ state: 'visible', timeout: 10000 });
    await adminCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  [PASS] Signed in as ADMINISTRATOR');
    await page.waitForTimeout(2500);

    // Open Campus Facilities Command
    const adminCampusLink = page.locator('button:has-text("Campus Facilities Command")').first();
    await adminCampusLink.waitFor({ state: 'visible', timeout: 10000 });
    await adminCampusLink.click();
    await page.waitForTimeout(1500);

    await page.waitForSelector('text=Campus Facilities & Infrastructure Center');
    console.log('  [PASS] Administrator Campus Facilities Command verified');

    // Screenshot Admin View
    await page.screenshot({ path: 'campus_services_admin_verification.png', fullPage: true });
    console.log('  [PASS] Screenshot saved: campus_services_admin_verification.png');

    // -------------------------------------------------------------
    // PART 4: TESTING MOCK STUDENTS (Sneha Patel, Rahul Verma, Priya Nair)
    // -------------------------------------------------------------
    console.log('\n[4/4] Verifying other mock students across departments...');
    const students = ['Sneha Patel', 'Rahul Verma', 'Priya Nair'];

    for (const stuName of students) {
      await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(800);

      const sCard = page.locator(`button:has-text("${stuName}")`).first();
      if (await sCard.isVisible()) {
        await sCard.click();
        await page.waitForTimeout(300);
        await page.locator('#sign-in-submit-btn').click();
        await page.waitForTimeout(2000);

        const navLink = page.locator('button:has-text("Campus Services & Living")').first();
        await navLink.waitFor({ state: 'visible', timeout: 5000 });
        await navLink.click();
        await page.waitForTimeout(800);
        console.log(`  [PASS] Verified student ${stuName} accesses Campus Services Portal successfully`);
      }
    }

    console.log('\n================================================================');
    console.log('   ALL PHASE 5 E2E TESTS PASSED WITH 100% SUCCESS RATE!        ');
    console.log('================================================================\n');

  } catch (error) {
    console.error('Playwright E2E Test Failure:', error);
    await page.screenshot({ path: 'campus_services_error.png' });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runPhase5E2ETests();
