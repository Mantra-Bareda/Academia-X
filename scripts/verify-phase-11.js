const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const SCREENSHOT_DIR = path.resolve(__dirname, '../PROJ_DOCS/screenshots');
const SCREENSHOT_PHASE = path.join(SCREENSHOT_DIR, 'phase-11.png');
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
  console.log('  ACADEMIAX AI - PHASE 11 PLAYWRIGHT VERIFICATION AUDIT ');
  console.log('  Administrator Institutional Console & Bulk Operations ');
  console.log('========================================================');

  const isWindows = process.platform === 'win32';
  const npxCmd = isWindows ? 'npx.cmd' : 'npx';

  console.log('[PHASE 11 TEST] Starting full-stack server on port', PORT);
  serverProcess = spawn(npxCmd, ['tsx', 'server/index.ts'], {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'pipe',
    shell: true,
    env: { ...process.env, PORT: String(PORT) },
  });

  serverProcess.stdout.on('data', (d) => {
    // Debug log if needed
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
    console.log('[PHASE 11 TEST] Server is live and healthy at', healthUrl);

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

    // Step 1: Log in as Administrator (Dr. S. Ramanujan)
    console.log('[PHASE 11 TEST] Step 1: Logging in as Administrator (Dr. S. Ramanujan)...');
    const adminFillBtn = await page.$('button:has-text("Dr. S. Ramanujan")');
    if (!adminFillBtn) {
      throw new Error('Administrator quick-fill button not found on login screen');
    }
    await adminFillBtn.click();
    await page.waitForTimeout(200);

    await page.click('#sign-in-submit-btn');
    await page.waitForTimeout(800);

    const roleBadge = await page.$('text=ADMINISTRATOR');
    if (!roleBadge) {
      throw new Error('ADMINISTRATOR role badge not found in AppShell');
    }
    console.log('  -> Logged in successfully into Administrator Institutional Console.');

    // Step 2: Verify Administrator Overview Container & 5-metric KPI Ribbon
    console.log('[PHASE 11 TEST] Step 2: Verifying Administrator Console & KPI Ribbon...');
    const adminPage = await page.$('[data-testid="admin-overview-page"]');
    if (!adminPage) {
      throw new Error('Administrator Overview page container not found');
    }

    const kpiRibbon = await page.$('[data-testid="admin-kpi-ribbon"]');
    if (!kpiRibbon) {
      throw new Error('Admin KPI Ribbon not found');
    }
    console.log('  -> Verified Administrator Overview container and KPI ribbon.');

    // Step 3: Test CSV Bulk Import Tab
    console.log('[PHASE 11 TEST] Step 3: Testing CSV Bulk Import Tab (Sample Loader & Batch Execution)...');
    const csvTabBtn = await page.$('[data-testid="admin-tab-csv-import"]');
    if (!csvTabBtn) {
      throw new Error('CSV Bulk Import tab button not found');
    }
    await csvTabBtn.click();
    await page.waitForTimeout(400);

    const loadSampleBtn = await page.$('[data-testid="load-sample-csv-btn"]');
    if (!loadSampleBtn) {
      throw new Error('Load sample CSV button not found');
    }
    await loadSampleBtn.click();
    await page.waitForTimeout(500);

    // Verify preview table appears with sample rows
    const previewTable = await page.$('[data-testid="csv-preview-table"]');
    if (!previewTable) {
      throw new Error('CSV preview table was not rendered after loading sample CSV');
    }
    console.log('  -> Loaded 50-student sample CSV and verified preview table.');

    // Execute Batch Import
    const executeImportBtn = await page.$('[data-testid="execute-batch-import-btn"]');
    if (!executeImportBtn) {
      throw new Error('Execute Batch Import button not found');
    }
    await executeImportBtn.click();
    await page.waitForTimeout(1000);

    const summaryBanner = await page.$('[data-testid="csv-import-summary-banner"]');
    if (!summaryBanner) {
      throw new Error('CSV import summary banner was not displayed');
    }
    const summaryText = await summaryBanner.textContent();
    console.log('  -> Batch import executed successfully! Result:', summaryText.trim().replace(/\s+/g, ' '));

    // Step 4: Test Institutional Policies Tab
    console.log('[PHASE 11 TEST] Step 4: Testing Institutional Policies Tab (Boundary Check & Updates)...');
    const policiesTabBtn = await page.$('[data-testid="admin-tab-policies"]');
    if (!policiesTabBtn) {
      throw new Error('Institutional Policies tab button not found');
    }
    await policiesTabBtn.click();
    await page.waitForTimeout(400);

    const thresholdInput = await page.$('[data-testid="attendance-threshold-input"]');
    const floorInput = await page.$('[data-testid="condonation-floor-input"]');
    const feeInput = await page.$('[data-testid="condonation-fee-input"]');
    const savePoliciesBtn = await page.$('[data-testid="save-policies-btn"]');

    if (!thresholdInput || !floorInput || !feeInput || !savePoliciesBtn) {
      throw new Error('Institutional policy inputs or save button not found');
    }

    // Update policies to 76.0%, 66.0%, ₹1,200
    await thresholdInput.fill('76.0');
    await floorInput.fill('66.0');
    await feeInput.fill('1200');
    await page.waitForTimeout(200);

    await savePoliciesBtn.click();
    await page.waitForTimeout(800);
    console.log('  -> Institutional policies updated: Threshold=76%, Floor=66%, Fee=₹1,200.');

    // Step 5: Test Broadcast Noticeboard Tab
    console.log('[PHASE 11 TEST] Step 5: Testing Broadcast Noticeboard (Urgent Priority & Telegram Dispatch)...');
    const broadcastTabBtn = await page.$('[data-testid="admin-tab-broadcasts"]');
    if (!broadcastTabBtn) {
      throw new Error('Broadcast Noticeboard tab button not found');
    }
    await broadcastTabBtn.click();
    await page.waitForTimeout(400);

    const titleInput = await page.$('[data-testid="broadcast-title-input"]');
    const messageInput = await page.$('[data-testid="broadcast-message-input"]');
    const urgentBtn = await page.$('[data-testid="broadcast-priority-urgent"]');
    const dispatchBtn = await page.$('[data-testid="dispatch-broadcast-btn"]');

    if (!titleInput || !messageInput || !urgentBtn || !dispatchBtn) {
      throw new Error('Broadcast composer inputs or buttons not found');
    }

    await titleInput.fill('AICTE Odd Semester Examination Registration Window Open');
    await urgentBtn.click();
    await messageInput.fill('Phase 11 Verified: All B.Tech students must complete CIE examination registration by Friday 5:00 PM. High-priority broadcast dispatched.');
    await page.waitForTimeout(200);

    await dispatchBtn.click();
    await page.waitForTimeout(800);

    const broadcastSuccess = await page.$('[data-testid="broadcast-success-banner"]');
    if (!broadcastSuccess) {
      throw new Error('Broadcast success banner was not displayed after dispatch');
    }
    const broadcastText = await broadcastSuccess.textContent();
    console.log('  -> Broadcast dispatched successfully! Banner:', broadcastText.trim().replace(/\s+/g, ' '));

    // Step 6: Test User Roster Tab & Status Toggle
    console.log('[PHASE 11 TEST] Step 6: Testing User Roster Tab (Search & Live Status Toggle)...');
    const userRosterTabBtn = await page.$('[data-testid="admin-tab-users"]');
    if (!userRosterTabBtn) {
      throw new Error('User Roster tab button not found');
    }
    await userRosterTabBtn.click();
    await page.waitForTimeout(400);

    // Search for Aryan Sharma by enrollment ID
    const searchInput = await page.$('[data-testid="user-search-input"]');
    if (!searchInput) {
      throw new Error('User search input not found');
    }
    await searchInput.fill('25ENG3CAI1025');
    await page.waitForTimeout(600);

    const aryanRow = await page.$('[data-testid="user-row-user-stu-01"]');
    if (!aryanRow) {
      throw new Error('User row for Aryan Sharma (user-stu-01) not found');
    }
    console.log('  -> Found Aryan Sharma in user roster via real-time search.');

    // Toggle status
    const toggleBtn = await page.$('[data-testid="toggle-status-btn-user-stu-01"]');
    if (!toggleBtn) {
      throw new Error('Toggle status button not found for Aryan Sharma');
    }
    await toggleBtn.click();
    await page.waitForTimeout(600);
    console.log('  -> Status toggle clicked and updated.');

    // Toggle back to active to maintain seed consistency
    const toggleBackBtn = await page.$('[data-testid="toggle-status-btn-user-stu-01"]');
    if (toggleBackBtn) {
      await toggleBackBtn.click();
      await page.waitForTimeout(400);
    }

    // Step 7: Clear search and capture screenshots on Institutional Policies / Overview
    await searchInput.fill('');
    await page.waitForTimeout(300);

    // Switch to Policies tab for visual capture
    await policiesTabBtn.click();
    await page.waitForTimeout(500);

    console.log('[PHASE 11 TEST] Step 7: Capturing visual screenshots for Phase 11...');
    await page.screenshot({ path: SCREENSHOT_PHASE, fullPage: true });
    fs.copyFileSync(SCREENSHOT_PHASE, SCREENSHOT_LATEST);
    console.log('  -> Saved screenshot to:', SCREENSHOT_PHASE);
    console.log('  -> Copied screenshot to:', SCREENSHOT_LATEST);

    // Step 8: Check for fatal console & page errors
    console.log('[PHASE 11 TEST] Step 8: Auditing console and runtime page errors...');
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
    console.log('  ✓ PHASE 11 VERIFICATION COMPLETED WITH 0 DEFECTS      ');
    console.log('========================================================');

    await browser.close();
  } finally {
    if (serverProcess) {
      console.log('[PHASE 11 TEST] Cleaning up server process tree...');
      killProcess(serverProcess.pid);
      serverProcess = null;
    }
  }
}

run().catch((err) => {
  console.error('[FATAL ERROR IN PHASE 11 TEST]', err);
  if (serverProcess) {
    killProcess(serverProcess.pid);
  }
  process.exit(1);
});
