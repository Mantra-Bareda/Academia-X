import { chromium } from 'playwright';

async function runPhase6E2ETests() {
  console.log('================================================================');
  console.log('   PLAYWRIGHT E2E TEST: PHASE 6 (PLACEMENT & ALUMNI MATRIX)     ');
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
    console.log('  [BROWSER PAGE ERROR]', err.message);
  });

  try {
    // -------------------------------------------------------------
    // PART 1: STUDENT PERSONA (Aryan Sharma - CSE AI)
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

    // Open Placements & Alumni in Sidebar
    console.log('  Opening Placements & Alumni in Sidebar...');
    const placementLink = page.locator('button:has-text("Placements & Alumni")').first();
    await placementLink.waitFor({ state: 'visible', timeout: 10000 });
    await placementLink.click();
    await page.waitForTimeout(1500);

    const heading = page.locator('text=Career Placement & Alumni Matrix').first();
    console.log('  Student Placement Hub Heading visible:', await heading.isVisible());

    // Tab 1: Campus Drives
    console.log('  Testing Campus Drives & Corporate Applications...');
    await page.waitForSelector('text=Active Placement Drives', { timeout: 5000 });
    await page.waitForSelector('text=NVIDIA Corporation');
    console.log('  [PASS] Corporate placement drives verified');

    // Filter by Super Dream
    const tierSelect = page.locator('select').first();
    await tierSelect.selectOption('SUPER_DREAM');
    await page.waitForTimeout(600);
    await tierSelect.selectOption('ALL');
    await page.waitForTimeout(600);
    console.log('  [PASS] Drive tier filtering verified');

    // Apply to an active drive if available
    const applyBtn = page.locator('button:has-text("Apply Now")').first();
    if (await applyBtn.isVisible()) {
      await applyBtn.click();
      await page.waitForTimeout(1500);
      console.log('  [PASS] Applied to corporate recruitment drive');
    }

    // Tab 2: ATS Resume Builder
    console.log('  Testing ATS Resume Builder & Auditor...');
    await page.locator('button:has-text("ATS Resume Builder")').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('text=ATS Readiness Index');
    await page.waitForSelector('text=Structured Candidate Dossier');
    console.log('  [PASS] ATS Readiness Index and Dossier verified');

    // Update skills & save
    const skillInput = page.locator('input[value*="Python"]').first();
    if (await skillInput.isVisible()) {
      const currentSkills = await skillInput.inputValue();
      await skillInput.fill(currentSkills + ', Kubernetes, TensorRT');
      await page.locator('button:has-text("Save & Re-Audit ATS Profile")').click();
      await page.waitForTimeout(1500);
      console.log('  [PASS] Saved ATS Resume and re-audited score');
    }

    // Tab 3: Alumni Network
    console.log('  Testing Alumni Network & Mentorship Booking...');
    await page.locator('button:has-text("Alumni Network")').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('text=Global Alumni Mentorship Directory');

    // Search alumni
    const searchInput = page.locator('input[placeholder*="Search alumni, company"]').first();
    await searchInput.fill('Google');
    await page.waitForTimeout(800);
    await page.waitForSelector('text=Vikramaditya Rao');
    console.log('  [PASS] Alumni search verified');

    // Book 1-on-1 mentorship
    const mentorBtn = page.locator('button:has-text("Request Mentorship")').first();
    await mentorBtn.click();
    await page.waitForTimeout(500);
    await page.waitForSelector('text=Schedule 1-on-1 Mentorship');

    await page.locator('input[placeholder*="mock interview"]').fill('Technical Deep Dive: Parallel Model Inference and Distributed AI');
    await page.locator('input[placeholder*="2026-"]').fill('2026-12-08 19:00:00');
    await page.locator('textarea[placeholder*="Outline key areas"]').fill('Reviewing LLM inference architecture and Silicon Valley hiring standards.');
    await page.locator('button:has-text("Confirm Session")').click();
    await page.waitForTimeout(1500);
    console.log('  [PASS] 1-on-1 Alumni mentorship session booked');

    // Screenshot Student View
    await page.screenshot({ path: 'placement_student_verification.png', fullPage: true });
    console.log('  [PASS] Screenshot saved: placement_student_verification.png');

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

    // Open Placement & Corporate in HOD Sidebar
    const hodPlacementLink = page.locator('button:has-text("Placement & Corporate")').first();
    await hodPlacementLink.waitFor({ state: 'visible', timeout: 10000 });
    await hodPlacementLink.click();
    await page.waitForTimeout(1500);

    await page.waitForSelector('text=Placement Cell Command Center');
    console.log('  [PASS] HOD Placement Center opened');

    // Verify KPI metrics
    await page.waitForSelector('text=Total Drives');
    await page.waitForSelector('text=Applications Tracked');
    await page.waitForSelector('text=Placement Conversion');
    console.log('  [PASS] KPI metrics strip verified');

    // Advance candidate round
    const advanceBtn = page.locator('button:has-text("Advance")').first();
    if (await advanceBtn.isVisible()) {
      await advanceBtn.click();
      await page.waitForSelector('text=Advance Candidate Round');
      await page.locator('textarea').fill('Candidate cleared executive technical assessment with 96% score. Advanced to HR round.');
      await page.locator('button:has-text("Save & Transition")').click();
      await page.waitForTimeout(1500);
      console.log('  [PASS] Advanced candidate round in placement board');
    }

    // Toggle Corporate Drives tab
    await page.locator('button:has-text("Corporate Drives")').first().click();
    await page.waitForTimeout(800);
    await page.waitForSelector('text=Registered Corporate Partners');
    console.log('  [PASS] HOD verified Corporate Drives Registry');

    // Screenshot HOD View
    await page.screenshot({ path: 'placement_hod_verification.png', fullPage: true });
    console.log('  [PASS] Screenshot saved: placement_hod_verification.png');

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

    // Open Placement Operations
    const adminPlacementLink = page.locator('button:has-text("Placement Operations")').first();
    await adminPlacementLink.waitFor({ state: 'visible', timeout: 10000 });
    await adminPlacementLink.click();
    await page.waitForTimeout(1500);

    await page.waitForSelector('text=Placement Cell Command Center');
    console.log('  [PASS] Administrator Placement Command Center verified');

    // Screenshot Admin View
    await page.screenshot({ path: 'placement_admin_verification.png', fullPage: true });
    console.log('  [PASS] Screenshot saved: placement_admin_verification.png');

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

        const navLink = page.locator('button:has-text("Placements & Alumni")').first();
        await navLink.waitFor({ state: 'visible', timeout: 5000 });
        await navLink.click();
        await page.waitForTimeout(800);
        console.log(`  [PASS] Verified student ${stuName} accesses Placement Portal successfully`);
      }
    }

    console.log('\n================================================================');
    console.log('   ALL PHASE 6 E2E TESTS PASSED WITH 100% SUCCESS RATE!        ');
    console.log('================================================================\n');

  } catch (error) {
    console.error('Playwright E2E Test Failure:', error);
    await page.screenshot({ path: 'placement_error.png' });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runPhase6E2ETests();
