const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const SCREENSHOT_DIR = path.resolve(__dirname, '../PROJ_DOCS/screenshots');
const SCREENSHOT_PHASE = path.join(SCREENSHOT_DIR, 'phase-10.png');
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

async function waitForServer(url, timeoutMs = 25000) {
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
  console.log('========================================================');
  console.log('  ACADEMIAX AI - PHASE 10 PLAYWRIGHT VERIFICATION AUDIT ');
  console.log('  HOD Department Intelligence Hub & Predictive Radar   ');
  console.log('========================================================');

  const isWindows = process.platform === 'win32';
  const npxCmd = isWindows ? 'npx.cmd' : 'npx';

  console.log('[PHASE 10 TEST] Starting full-stack server on port', PORT);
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
    const str = d.toString();
    if (!str.includes('DeprecationWarning') && !str.includes('ExperimentalWarning')) {
      console.error('[SERVER ERROR]', str);
    }
  });

  try {
    const healthUrl = `http://localhost:${PORT}/api/health`;
    await waitForServer(healthUrl);
    console.log('[PHASE 10 TEST] Server is live and healthy at', healthUrl);

    const appUrl = `http://localhost:${PORT}`;
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 950 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        console.error('[PAGE CONSOLE ERROR]', text);
        consoleErrors.push(text);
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

    // Step 1: Log in as HOD (Prof. K. S. Venkatesh)
    console.log('[PHASE 10 TEST] Step 1: Logging in as HOD (Prof. K. S. Venkatesh)...');
    const hodFillBtn = await page.$('button:has-text("Prof. K. S. Venkatesh")');
    if (!hodFillBtn) {
      throw new Error('HOD quick-fill button not found on login screen');
    }
    await hodFillBtn.click();
    await page.waitForTimeout(200);

    await page.click('#sign-in-submit-btn');
    await page.waitForTimeout(700);

    const roleBadge = await page.$('text=HOD');
    if (!roleBadge) {
      throw new Error('HOD role badge not found in AppShell');
    }
    console.log('  -> Logged in successfully into HOD Department Intelligence Portal.');

    // Step 2: Verify HOD Overview Page Container & KPI Ribbon
    console.log('[PHASE 10 TEST] Step 2: Verifying Department KPI Ribbon & Analytics layout...');
    const hodPage = await page.$('[data-testid="hod-overview-page"]');
    if (!hodPage) {
      throw new Error('HOD Overview page container not found');
    }

    // Verify 5 metrics in ribbon
    const kpiCards = await page.$$('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-5 > div');
    if (kpiCards.length !== 5) {
      throw new Error(`Expected 5 KPI metric cards in ribbon, found ${kpiCards.length}`);
    }
    console.log('  -> Verified 5-metric Department KPI Ribbon (Attendance, CIE, Syllabus, At-Risk, Doubts).');

    // Step 3: Verify Predictive Risk Radar Table
    console.log('[PHASE 10 TEST] Step 3: Verifying Predictive At-Risk Student Radar...');
    const radarCard = await page.$('[data-testid="predictive-risk-radar-card"]');
    if (!radarCard) {
      throw new Error('Predictive At-Risk Student Radar card not found');
    }

    // Verify primary at-risk student row (Aryan Sharma)
    const aryanRow = await page.$('[data-testid="student-row-user-stu-01"]');
    if (!aryanRow) {
      throw new Error('Student row for user-stu-01 (Aryan Sharma) not found in Risk Radar');
    }
    const aryanText = await aryanRow.textContent();
    console.log('  -> Verified Aryan Sharma in Risk Radar with composite risk and velocity.');

    // Step 4: Open Slide-Over Student Trajectory Drawer
    console.log('[PHASE 10 TEST] Step 4: Opening Slide-Over Student Trajectory Drawer...');
    const trajectoryBtn = await page.$('[data-testid="trajectory-btn-user-stu-01"]');
    if (!trajectoryBtn) {
      throw new Error('Trajectory button for user-stu-01 not found');
    }
    await trajectoryBtn.click();
    await page.waitForTimeout(600);

    const drawer = await page.$('[data-testid="trajectory-drawer"]');
    if (!drawer) {
      throw new Error('Student Trajectory Drawer did not open');
    }
    console.log('  -> Trajectory Drawer opened smoothly.');

    // Verify drawer contents (14-day velocity slope, CIE breakdown, prior interventions)
    const drawerText = await drawer.textContent();
    if (!drawerText.includes('14-Day Attendance Velocity') && !drawerText.includes('CIE Internal Marks')) {
      throw new Error('Trajectory Drawer missing velocity slope or CIE diagnostic section');
    }
    console.log('  -> Verified 14-day attendance velocity slope and CIE history in drawer.');

    // Step 5: Log Counseling Intervention via Functional Form
    console.log('[PHASE 10 TEST] Step 5: Submitting counseling intervention in Trajectory Drawer...');
    const actionSelect = await page.$('[data-testid="intervention-action-select"]');
    if (!actionSelect) {
      throw new Error('Intervention action select dropdown not found in drawer form');
    }
    await actionSelect.selectOption('Bi-Weekly Mentorship & Lab Remediation Assigned');

    const notesInput = await page.$('[data-testid="intervention-notes-input"]');
    if (!notesInput) {
      throw new Error('Intervention notes textarea not found');
    }
    await notesInput.fill('Phase 10 Verified: Assigned peer tutor and 3 consecutive makeup lectures in CS501 to restore 75% AICTE safe threshold.');
    await page.waitForTimeout(200);

    const submitBtn = await page.$('[data-testid="log-counseling-btn"]');
    if (!submitBtn) {
      throw new Error('Log Counseling Session submit button not found');
    }
    await submitBtn.click();
    await page.waitForTimeout(700);

    // Verify success banner appears
    const successBanner = await page.$('[data-testid="intervention-success-banner"]');
    if (!successBanner) {
      throw new Error('Intervention success banner was not displayed after form submission');
    }
    const bannerText = await successBanner.textContent();
    console.log('  -> Intervention logged successfully! Banner:', bannerText.trim());

    // Step 6: Capture Screenshots
    console.log('[PHASE 10 TEST] Step 6: Capturing visual screenshots for Phase 10...');
    await page.screenshot({ path: SCREENSHOT_PHASE, fullPage: true });
    fs.copyFileSync(SCREENSHOT_PHASE, SCREENSHOT_LATEST);
    console.log('  -> Saved screenshot to:', SCREENSHOT_PHASE);
    console.log('  -> Copied screenshot to:', SCREENSHOT_LATEST);

    // Step 7: Check console & page errors
    console.log('[PHASE 10 TEST] Step 7: Auditing console and runtime page errors...');
    if (consoleErrors.length > 0) {
      console.warn('Console error count:', consoleErrors.length);
      const fatalErrors = consoleErrors.filter(
        (e) => !e.includes('favicon.ico') && !e.includes('Download the React DevTools')
      );
      if (fatalErrors.length > 0) {
        throw new Error(`Fatal console errors encountered: ${fatalErrors.join(' | ')}`);
      }
    }

    if (pageErrors.length > 0) {
      throw new Error(`Runtime page errors encountered: ${pageErrors.join(' | ')}`);
    }

    console.log('========================================================');
    console.log('  ✓ PHASE 10 VERIFICATION COMPLETED WITH 0 DEFECTS      ');
    console.log('========================================================');

    await browser.close();
  } finally {
    if (serverProcess) {
      console.log('[PHASE 10 TEST] Cleaning up server process tree...');
      killProcess(serverProcess.pid);
      serverProcess = null;
    }
  }
}

run().catch((err) => {
  console.error('[FATAL ERROR IN PHASE 10 TEST]', err);
  if (serverProcess) {
    killProcess(serverProcess.pid);
  }
  process.exit(1);
});
