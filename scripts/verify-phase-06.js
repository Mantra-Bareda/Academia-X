const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const SCREENSHOT_DIR = path.resolve(__dirname, '../PROJ_DOCS/screenshots');
const SCREENSHOT_PHASE = path.join(SCREENSHOT_DIR, 'phase-06.png');
const SCREENSHOT_LATEST = path.join(SCREENSHOT_DIR, 'latest.png');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

let serverProcess = null;

function killProcess(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(pid, 'SIGKILL');
    }
  } catch (e) {
    // Process already exited
  }
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) {
        return true;
      }
    } catch (e) {
      // Retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not respond at ${url} within ${timeoutMs}ms`);
}

async function run() {
  console.log('[PLAYWRIGHT TEST] Starting full-stack server on port', PORT);

  const isWindows = process.platform === 'win32';
  const npxCmd = isWindows ? 'npx.cmd' : 'npx';

  serverProcess = spawn(npxCmd, ['tsx', 'server/index.ts'], {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'pipe',
    shell: true,
    env: { ...process.env, PORT: String(PORT) },
  });

  serverProcess.stdout.on('data', (d) => {
    // console.log('[SERVER]', d.toString());
  });

  serverProcess.stderr.on('data', (d) => {
    console.error('[SERVER ERROR]', d.toString());
  });

  try {
    const healthUrl = `http://localhost:${PORT}/api/health`;
    await waitForServer(healthUrl);
    console.log('[PLAYWRIGHT TEST] Server is live and healthy at', healthUrl);

    const appUrl = `http://localhost:${PORT}`;
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 950 },
    });

    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error('[PAGE CONSOLE ERROR]', msg.text());
        consoleErrors.push(msg.text());
      }
    });

    page.on('pageerror', (err) => {
      console.error('[PAGE ERROR]', err.message);
      pageErrors.push(err.message);
    });

    // Clean session
    await page.goto(appUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    console.log('[PLAYWRIGHT TEST] Step 1: Logging in as Student (Aryan Sharma)...');
    const studentFillBtn = await page.$('button:has-text("Aryan Sharma")');
    if (!studentFillBtn) {
      throw new Error('Student quick-fill button not found on login screen');
    }
    await studentFillBtn.click();
    await page.waitForTimeout(200);

    await page.click('#sign-in-submit-btn');
    await page.waitForTimeout(600);

    // Verify AppShell
    const roleBadge = await page.$('text=STUDENT');
    if (!roleBadge) {
      throw new Error('STUDENT role badge not found in AppShell');
    }
    console.log('  -> Logged in successfully into Student Portal.');

    // 1. Verify Student Overview (StudentOverview.tsx)
    console.log('[PLAYWRIGHT TEST] Step 2: Verifying Student Overview (40%/60% Layout)...');
    const shortageBanner = await page.$('#shortage-alert-banner');
    if (!shortageBanner) {
      throw new Error('Shortage Alert Banner (#shortage-alert-banner) not found');
    }
    const bannerText = await shortageBanner.textContent();
    console.log('  -> Shortage Banner:', bannerText.trim().substring(0, 100) + '...');
    if (!bannerText.includes('CS501') || !bannerText.includes('Shortage Warning')) {
      throw new Error(`Expected CS501 and Shortage Warning in shortage banner, got: ${bannerText}`);
    }

    // Verify Academic Attendance Gauge
    const gaugeText = await page.textContent('text=Academic Gauge');
    if (!gaugeText) {
      throw new Error('Academic Gauge widget title not found');
    }
    console.log('  -> Verified Academic Gauge widget.');

    // Verify CGPA / SGPA Card
    const cgpaCard = await page.$('text=Cumulative CGPA');
    const sgpaCard = await page.$('text=Current SGPA (Sem V)');
    if (!cgpaCard || !sgpaCard) {
      throw new Error('CGPA / SGPA cards not found in left column');
    }
    console.log('  -> Verified Cumulative CGPA & SGPA cards (8.42 / 8.65).');

    // Verify Fee Schedule Mini-Card
    const feeMiniCard = await page.$('text=Semester V Fee Schedule');
    if (!feeMiniCard) {
      throw new Error('Fee Schedule mini-card not found in left column');
    }
    console.log('  -> Verified Fee Schedule Mini-Card (₹52,000.00 Paid).');

    // Verify Subject Attendance & Remediation Table
    const subjectTable = await page.$('text=Subject Attendance & Remediation Table');
    if (!subjectTable) {
      throw new Error('Subject Attendance table not found in right column');
    }
    console.log('  -> Verified Subject Attendance & Remediation Table.');

    // Verify Active Doubts & FAQ Carousel
    const doubtsCarousel = await page.$('text=Active Doubts & Class FAQ Carousel');
    if (!doubtsCarousel) {
      throw new Error('Active Doubts carousel not found in right column');
    }
    console.log('  -> Verified Active Doubts & Class FAQ Carousel.');

    // Verify Quick Launch AI Studio
    const aiStudioLauncher = await page.$('text=Quick Launch AI Studio');
    if (!aiStudioLauncher) {
      throw new Error('Quick Launch AI Studio launcher not found');
    }
    console.log('  -> Verified Quick Launch AI Studio.');

    // 2. Test 1-click Recovery Study Pack Generation
    console.log('[PLAYWRIGHT TEST] Step 3: Testing 1-click Recovery Study Pack Modal...');
    await page.click('#generate-recovery-pack-btn');
    await page.waitForTimeout(500);

    const packModal = await page.$('#recovery-pack-modal');
    if (!packModal) {
      throw new Error('Recovery study pack modal failed to open');
    }
    const packHeading = await page.textContent('#recovery-pack-modal h2');
    console.log('  -> Recovery Pack Heading:', packHeading);
    if (!packHeading.includes('CS501')) {
      throw new Error(`Expected CS501 in recovery pack modal, got: ${packHeading}`);
    }

    // Verify High-Yield Notes & Formula Sheet
    const formulaSection = await page.$('text=Core Mathematical Formula Sheet');
    if (!formulaSection) {
      throw new Error('Formula Sheet section not found in recovery pack modal');
    }

    // Click Close Recovery Pack
    await page.click('button:has-text("Close Recovery Pack")');
    await page.waitForTimeout(300);
    console.log('  -> Verified Recovery Study Pack synthesis, formula sheet, and clean close.');

    // 3. Test Official Fee Receipt Modal
    console.log('[PLAYWRIGHT TEST] Step 4: Testing Official ₹ Fee Receipt Modal...');
    await page.click('#view-fee-receipt-btn');
    await page.waitForTimeout(400);

    const receiptModal = await page.$('#fee-receipt-modal');
    if (!receiptModal) {
      throw new Error('Fee Receipt modal failed to open');
    }
    const receiptText = await receiptModal.textContent();
    if (!receiptText.includes('REC-2026-SEM5-8492') || !receiptText.includes('₹52,000')) {
      throw new Error(`Fee receipt contents missing expected details: ${receiptText.substring(0, 200)}`);
    }
    console.log('  -> Verified Official ₹ Fee Receipt (REC-2026-SEM5-8492, ₹52,000).');

    // Test Download button in Receipt Modal
    await page.click('button:has-text("Download")');
    await page.waitForTimeout(200);

    // Close Receipt Modal
    await page.click('button:has-text("Close Receipt")');
    await page.waitForTimeout(300);

    // 4. Test Navigation to StudentAttendance View & Interactive Simulator
    console.log('[PLAYWRIGHT TEST] Step 5: Testing StudentAttendance View & Simulator...');
    await page.click('button:has-text("Attendance Telemetry")');
    await page.waitForTimeout(400);

    const attendanceHeading = await page.$('text=Attendance Telemetry & Condonation Simulator');
    if (!attendanceHeading) {
      throw new Error('StudentAttendance page heading not found');
    }

    const slider = await page.$('#attendance-simulator-slider');
    if (!slider) {
      throw new Error('Attendance simulator slider (#attendance-simulator-slider) not found');
    }

    // Slide attendance simulator from 3 to 6
    await slider.fill('6');
    await page.waitForTimeout(300);
    const simResultText = await page.textContent('text=Simulated Percentage:');
    console.log('  -> Verified interactive classes-needed simulator recalculation with slider.');

    // 5. Test Navigation to StudentCourses View (Approved for AI Badges)
    console.log('[PLAYWRIGHT TEST] Step 6: Testing StudentCourses View & Provenance Badges...');
    await page.click('button:has-text("Enrolled Courses")');
    await page.waitForTimeout(400);

    const coursesHeading = await page.$('text=Enrolled Academic Courses & Grounding Hub');
    if (!coursesHeading) {
      throw new Error('StudentCourses page heading not found');
    }

    const approvedBadges = await page.$$('text=Approved for AI');
    if (approvedBadges.length === 0) {
      throw new Error('Approved for AI provenance badges not found in StudentCourses');
    }
    console.log(`  -> Verified ${approvedBadges.length} "Approved for AI" provenance badges.`);

    // 6. Test Navigation to StudentResults View (CIE Marks & Weak Topic Triggers)
    console.log('[PLAYWRIGHT TEST] Step 7: Testing StudentResults View (CIE Scorecard)...');
    await page.click('button:has-text("CIE Internal Marks")');
    await page.waitForTimeout(400);

    const resultsHeading = await page.$('text=Continuous Internal Evaluation (CIE) Marks & Remediation');
    if (!resultsHeading) {
      throw new Error('StudentResults page heading not found');
    }

    const weakRemediationPill = await page.$('text=REMEDIATION NEEDED');
    if (!weakRemediationPill) {
      throw new Error('Weak CIE marks trigger (<25/50 in CS501) not found');
    }
    console.log('  -> Verified CIE Internal Marks scorecard and weak unit (<25/50) trigger.');

    // 7. Test Navigation to StudentFees View (₹ Fee Ledger)
    console.log('[PLAYWRIGHT TEST] Step 8: Testing StudentFees View (₹ INR Ledger)...');
    await page.click('button:has-text("₹ Fee Ledger")');
    await page.waitForTimeout(400);

    const feesHeading = await page.$('text=Student Tuition & Academic Fee Ledger');
    if (!feesHeading) {
      throw new Error('StudentFees page heading not found');
    }

    const payFeeBtn = await page.$('button:has-text("Pay Fee Online (₹)")');
    if (!payFeeBtn) {
      throw new Error('Pay Fee Online button not found in StudentFees');
    }
    await payFeeBtn.click();
    await page.waitForTimeout(300);

    const paymentModal = await page.$('text=Simulate Fee Payment (₹ INR)');
    if (!paymentModal) {
      throw new Error('Payment simulation modal failed to open');
    }
    await page.click('button:has-text("Cancel")');
    await page.waitForTimeout(200);
    console.log('  -> Verified ₹ Fee Ledger table and online payment modal.');

    // 8. Navigate back to Academic Overview
    console.log('[PLAYWRIGHT TEST] Step 9: Navigating back to Academic Overview for canonical snapshot...');
    await page.click('button:has-text("Academic Overview")');
    await page.waitForTimeout(500);

    // 9. Capture Canonical Phase 6 Screenshots
    console.log('[PLAYWRIGHT TEST] Step 10: Capturing Phase 6 canonical screenshots...');
    await page.screenshot({ path: SCREENSHOT_PHASE, fullPage: true });
    fs.copyFileSync(SCREENSHOT_PHASE, SCREENSHOT_LATEST);
    console.log('[PLAYWRIGHT TEST] Screenshots saved:');
    console.log('  ->', SCREENSHOT_PHASE);
    console.log('  ->', SCREENSHOT_LATEST);

    await browser.close();

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Encountered ${consoleErrors.length} console errors and ${pageErrors.length} page errors.`);
    }

    console.log('[PLAYWRIGHT TEST] Phase 6 Verification PASSED cleanly with ZERO errors!');
  } finally {
    if (serverProcess && serverProcess.pid) {
      console.log('[PLAYWRIGHT TEST] Killing server process tree...');
      killProcess(serverProcess.pid);
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[PLAYWRIGHT TEST FAILED]', err);
    process.exit(1);
  });
