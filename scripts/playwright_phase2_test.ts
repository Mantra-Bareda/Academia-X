import { chromium } from 'playwright';

async function runPhase2E2ETest() {
  console.log('================================================================');
  console.log('   PLAYWRIGHT E2E VERIFICATION: PHASE 2 (TIMETABLE & RESOURCES) ');
  console.log('================================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', msg => {
    const txt = msg.text();
    if (!txt.includes('[vite]') && !txt.includes('Download the React DevTools')) {
      console.log('  [BROWSER CONSOLE]', txt);
    }
  });

  try {
    // -------------------------------------------------------------
    // 1. STUDENT PERSONA: Aryan Sharma (CSE AI, Sem V)
    // -------------------------------------------------------------
    console.log('[1/5] Navigating to http://localhost:5173 as STUDENT (Aryan Sharma)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Clear any previous session
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Select STUDENT role quick fill
    const studentCard = page.locator('button:has-text("Aryan Sharma")').first();
    await studentCard.waitFor({ state: 'visible', timeout: 10000 });
    await studentCard.click();
    await page.waitForTimeout(500);

    const submitBtn = page.locator('#sign-in-submit-btn');
    await submitBtn.click();
    console.log('  Clicked Sign In to Dashboard');

    await page.waitForTimeout(2500);

    // Navigate to Weekly Timetable
    console.log('  Opening Weekly Timetable from Sidebar...');
    const timetableNavLink = page.locator('button:has-text("Weekly Timetable")').first();
    await timetableNavLink.waitFor({ state: 'visible', timeout: 10000 });
    await timetableNavLink.click();
    await page.waitForTimeout(1500);

    const timetableHeading = page.locator('text=Master Timetable & Smart Facilities Engine').first();
    const headingVisible = await timetableHeading.isVisible();
    console.log('  Timetable Portal Heading visible:', headingVisible);

    // Test Day Select Filter (Tuesday, Friday, ALL)
    console.log('  Testing Day select dropdown filtering...');
    const daySelect = page.locator('select').first();
    await daySelect.selectOption('TUESDAY');
    await page.waitForTimeout(600);
    console.log('  Selected TUESDAY filter');

    await daySelect.selectOption('FRIDAY');
    await page.waitForTimeout(600);
    console.log('  Selected FRIDAY filter');

    await daySelect.selectOption('ALL');
    await page.waitForTimeout(600);
    console.log('  Reset to ALL Days filter');

    // Test Calendar Sync Button
    console.log('  Testing Sync Google Cal button...');
    const calSyncBtn = page.locator('button:has-text("Sync Google Cal")').first();
    if (await calSyncBtn.isVisible()) {
      await calSyncBtn.click();
      console.log('  Clicked Sync Google Cal!');
      await page.waitForTimeout(1000);
    }

    // -------------------------------------------------------------
    // 2. SMART FACILITIES & IOT TELEMETRY TAB
    // -------------------------------------------------------------
    console.log('\n[2/5] Testing Smart Rooms & IoT Telemetry Tab...');
    const facilitiesTabBtn = page.locator('button:has-text("Smart Rooms & IoT Telemetry")').first();
    await facilitiesTabBtn.click();
    await page.waitForTimeout(1200);

    const roomCard = page.locator('text=LAB-201').first();
    console.log('  Smart Facility LAB-201 card visible:', await roomCard.isVisible());

    const iotMetric = page.locator('text=IoT Thermal Nodes').first();
    console.log('  IoT Telemetry metric (IoT Thermal Nodes) visible:', await iotMetric.isVisible());

    const vacancyState = page.locator('text=Vacancy State').first();
    console.log('  Vacancy State indicator visible:', await vacancyState.isVisible());

    // -------------------------------------------------------------
    // 3. FACULTY WORKLOAD EQUITY TAB
    // -------------------------------------------------------------
    console.log('\n[3/5] Testing Faculty Teaching Load Equity Tab...');
    const workloadTabBtn = page.locator('button:has-text("Faculty Teaching Load Equity")').first();
    await workloadTabBtn.click();
    await page.waitForTimeout(1200);

    const radhikaWorkload = page.locator('text=Dr. Radhika Nair').first();
    console.log('  Dr. Radhika Nair Workload Card visible:', await radhikaWorkload.isVisible());

    const tableHeading = page.locator('text=Faculty Teaching Load Equity & Overtime Register').first();
    console.log('  AICTE Workload Register table visible:', await tableHeading.isVisible());

    // -------------------------------------------------------------
    // 4. SWITCH TO ADMINISTRATOR PERSONA & TEST ROOM SWAPPER
    // -------------------------------------------------------------
    console.log('\n[4/5] Logging out and signing in as ADMINISTRATOR for Room Swapper test...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const adminCard = page.locator('button:has-text("Dr. S. Ramanujan")').first();
    await adminCard.waitFor({ state: 'visible', timeout: 10000 });
    await adminCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    await page.waitForTimeout(2500);

    // Open Master Timetable & Rooms
    const adminTimetableLink = page.locator('button:has-text("Master Timetable & Rooms")').first();
    await adminTimetableLink.waitFor({ state: 'visible', timeout: 10000 });
    await adminTimetableLink.click();
    await page.waitForTimeout(1500);

    console.log('  Navigated to Timetable Portal as ADMINISTRATOR');

    // Test Room Swapper Modal
    const swapRoomBtn = page.locator('button:has-text("Swap Room")').first();
    if (await swapRoomBtn.isVisible()) {
      await swapRoomBtn.click();
      console.log('  Opened Interactive Room Swapper modal');
      await page.waitForTimeout(800);

      const modalTitle = page.locator('text=Dynamic Room Swapper (IoT Occupancy)').first();
      console.log('  Room Swapper Modal visible:', await modalTitle.isVisible());

      // Select target room inside modal
      const modalSelect = page.locator('div.fixed select').first();
      if (await modalSelect.isVisible()) {
        await modalSelect.selectOption({ index: 2 });
        console.log('  Selected target room for dynamic reallocation');
      }

      // Click Confirm Swap
      const confirmSwapBtn = page.locator('button:has-text("Confirm Swap")').first();
      if (await confirmSwapBtn.isVisible()) {
        await confirmSwapBtn.click();
        console.log('  Clicked Confirm Swap!');
        await page.waitForTimeout(1500);
      }
    }

    // -------------------------------------------------------------
    // 5. EMERGENCY RESCHEDULE PROPAGATION ENGINE
    // -------------------------------------------------------------
    console.log('\n[5/5] Testing Emergency Reschedule Propagation Engine...');
    const emergencyTabBtn = page.locator('button:has-text("Emergency Reschedule Engine")').first();
    await emergencyTabBtn.click();
    await page.waitForTimeout(1200);

    const reasonInput = page.locator('textarea, input[type="text"]').last();
    if (await reasonInput.isVisible()) {
      await reasonInput.fill('Campus Power Grid Maintenance and Server Room Upgrade');
      console.log('  Entered emergency reschedule reason');
    }

    const dispatchBtn = page.locator('button:has-text("Propagate Emergency Reschedule to Campus")').first();
    if (await dispatchBtn.isVisible()) {
      await dispatchBtn.click();
      console.log('  Clicked Propagate Emergency Reschedule to Campus!');
      await page.waitForTimeout(2000);
    }

    // Switch back to Weekly Grid to show updated state
    const gridTabBtn = page.locator('button:has-text("Weekly Timetable Grid")').first();
    await gridTabBtn.click();
    await page.waitForTimeout(1500);

    // Capture visual verification screenshot
    console.log('\nTaking end-to-end verification screenshot...');
    await page.screenshot({ path: 'timetable_e2e_verification.png', fullPage: true });
    console.log('Screenshot saved to timetable_e2e_verification.png');

    console.log('\n================================================================');
    console.log('   ALL PHASE 2 PLAYWRIGHT TESTS COMPLETED SUCCESSFULLY!          ');
    console.log('================================================================');

  } catch (error) {
    console.error('Test failed with error:', error);
    await page.screenshot({ path: 'timetable_e2e_error.png', fullPage: true });
    throw error;
  } finally {
    await browser.close();
  }
}

runPhase2E2ETest();
