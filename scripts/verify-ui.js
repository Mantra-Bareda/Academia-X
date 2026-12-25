const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const SCREENSHOT_DIR = path.resolve(__dirname, '../PROJ_DOCS/screenshots');
const SCREENSHOT_PHASE = path.join(SCREENSHOT_DIR, 'phase-05.png');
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

    // Clear local storage for clean start
    await page.goto(appUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    console.log('[PLAYWRIGHT TEST] Verifying Phase 5: Auth & Login View...');
    const loginHeader = await page.textContent('h2');
    console.log('[PLAYWRIGHT TEST] Login Card Header:', loginHeader);
    if (!loginHeader || !loginHeader.includes('Sign in to your portal')) {
      throw new Error(`Expected login heading, received: ${loginHeader}`);
    }

    // 1. Verify Theme Toggle on Login View (UI-THEME-01)
    console.log('[PLAYWRIGHT TEST] Testing UI-THEME-01 on Login view...');
    let initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    console.log('  -> Initial theme:', initialTheme);

    await page.click('#theme-toggle-btn');
    await page.waitForTimeout(300);
    let toggledTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    let storedTheme = await page.evaluate(() => localStorage.getItem('academia_x_theme'));
    console.log('  -> Toggled theme:', toggledTheme, '| Stored:', storedTheme);
    if (toggledTheme !== 'light' || storedTheme !== 'light') {
      throw new Error(`Theme toggle failed: expected light, got ${toggledTheme}`);
    }

    // Toggle back to dark
    await page.click('#theme-toggle-btn');
    await page.waitForTimeout(300);
    let restoredTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    console.log('  -> Restored theme:', restoredTheme);
    if (restoredTheme !== 'dark') {
      throw new Error(`Theme toggle restore failed: expected dark, got ${restoredTheme}`);
    }

    // 2. Test 1-click Role Quick-Fill and Authentication via Real API
    console.log('[PLAYWRIGHT TEST] Testing 1-click Role Quick-Fill for Student (Aryan Sharma)...');
    const studentFillBtn = await page.$('button:has-text("Aryan Sharma")');
    if (!studentFillBtn) {
      throw new Error('Student quick-fill button not found');
    }
    await studentFillBtn.click();
    await page.waitForTimeout(200);

    const loginIdVal = await page.inputValue('#login-id-input');
    const passVal = await page.inputValue('#password-input');
    console.log('  -> Filled Login ID:', loginIdVal, '| Password length:', passVal.length);
    if (!loginIdVal.includes('aryan.sharma@college.ac.in')) {
      throw new Error(`Expected student email in input, got: ${loginIdVal}`);
    }

    // Submit form to sign in via real API (/api/auth/login)
    console.log('[PLAYWRIGHT TEST] Submitting Login form to enter AppShell via API...');
    await page.click('#sign-in-submit-btn');
    await page.waitForTimeout(600);

    // 3. Verify AppShell (Sidebar, Header, Breadcrumbs, Role Pill)
    console.log('[PLAYWRIGHT TEST] Verifying AppShell components...');
    const breadcrumbText = await page.textContent('nav');
    console.log('  -> Breadcrumbs:', breadcrumbText);

    const roleBadge = await page.$('text=STUDENT');
    if (!roleBadge) {
      throw new Error('Student role pill not found in AppShell');
    }
    console.log('  -> Verified STUDENT role pill in Header and Sidebar.');

    // 4. Test UI-CTRL-K Command Bar
    console.log('[PLAYWRIGHT TEST] Testing UI-CTRL-K Global Command Bar...');
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(400);

    const cmdModal = await page.$('#command-bar-modal');
    if (!cmdModal) {
      throw new Error('Command bar modal (#command-bar-modal) failed to open on Ctrl+K');
    }
    console.log('  -> Command bar modal opened successfully.');

    // Search for Bloom's Matrix in Command Bar
    await page.fill('#command-bar-input', 'Bloom');
    await page.waitForTimeout(300);
    const bloomResult = await page.$('text=Generate Balanced Bloom Matrix Exam');
    if (!bloomResult) {
      throw new Error('Command bar failed to filter for Bloom Matrix');
    }
    console.log('  -> Verified search filter for Bloom Matrix.');

    // Search for CS501 Course in Command Bar
    await page.fill('#command-bar-input', 'CS501');
    await page.waitForTimeout(300);
    const courseResult = await page.$('text=CS501 - Deep Learning');
    if (!courseResult) {
      throw new Error('Command bar failed to filter for CS501');
    }
    console.log('  -> Verified search filter for CS501 course.');

    // Close command bar via Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const closedModal = await page.$('#command-bar-modal');
    if (closedModal) {
      throw new Error('Command bar modal failed to close on Escape');
    }
    console.log('  -> Verified Command Bar closed cleanly on Escape.');

    // 5. Test Notifications Drawer
    console.log('[PLAYWRIGHT TEST] Testing Notifications Drawer...');
    await page.click('#notifications-trigger-btn');
    await page.waitForTimeout(400);
    const notifHeader = await page.$('text=Campus Notifications');
    if (!notifHeader) {
      throw new Error('Notifications drawer failed to open');
    }
    console.log('  -> Verified Notifications Drawer opened.');
    await page.click('button[aria-label="Close Notifications"]');
    await page.waitForTimeout(300);

    // 6. Test AppShell Theme Toggle (UI-THEME-01)
    console.log('[PLAYWRIGHT TEST] Testing UI-THEME-01 inside AppShell...');
    await page.click('#theme-toggle-btn');
    await page.waitForTimeout(300);
    const shellThemeLight = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    if (shellThemeLight !== 'light') {
      throw new Error(`Expected light theme inside AppShell, got ${shellThemeLight}`);
    }
    console.log('  -> AppShell Light mode confirmed.');

    await page.click('#theme-toggle-btn');
    await page.waitForTimeout(300);
    const shellThemeDark = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    if (shellThemeDark !== 'dark') {
      throw new Error(`Expected dark theme restored inside AppShell, got ${shellThemeDark}`);
    }
    console.log('  -> AppShell Dark mode restored.');

    // 7. Verify Core Dashboard Features & Interactive Modals
    console.log('[PLAYWRIGHT TEST] Testing interactive modals & workbenches...');
    const alertBanner = await page.$('text=AICTE Attendance Shortage Warning');
    if (!alertBanner) {
      throw new Error('Shortage warning banner not found in dashboard');
    }

    // Inspect Source Provenance Pill
    await page.click('#view-provenance-pill-btn');
    await page.waitForTimeout(400);
    const provModal = await page.$('text=Verified Course AI Source Provenance');
    if (!provModal) {
      throw new Error('Provenance preview modal failed to open');
    }
    await page.click('button:has-text("Close Provenance Inspector")');
    await page.waitForTimeout(300);

    // Rubric Evaluator Controls
    const adjustBtns = await page.$$('button:has-text("Adjust (+1)")');
    if (adjustBtns.length > 0) {
      await adjustBtns[0].click();
      await page.waitForTimeout(200);
    }
    const overrideBtns = await page.$$('button:has-text("Override (Max)")');
    if (overrideBtns.length > 0) {
      await overrideBtns[overrideBtns.length - 1].click();
      await page.waitForTimeout(200);
    }
    await page.click('button:has-text("Finalize & Post Grade")');
    await page.waitForTimeout(300);

    // Bloom Matrix Imbalance & Balance Tabs
    await page.click('button:has-text("Test Imbalance (48m)")');
    await page.waitForTimeout(300);
    const imbalancePill = await page.$('text=48 / 50 marks');
    if (!imbalancePill) {
      throw new Error('Bloom matrix imbalance indicator not rendered');
    }

    await page.click('button:has-text("Auto-Balance (50m)")');
    await page.waitForTimeout(300);
    const balancedPill = await page.$('text=50 / 50 marks balanced');
    if (!balancedPill) {
      throw new Error('Bloom matrix balance indicator not rendered');
    }

    await page.click('button:has-text("Tab 2: Step-by-Step Marking Scheme")');
    await page.waitForTimeout(200);
    await page.click('button:has-text("Tab 3: Model Answer Key & Proofs")');
    await page.waitForTimeout(200);
    await page.click('button:has-text("Tab 1: Formatted Question Paper")');
    await page.waitForTimeout(200);

    // Recovery Pack Modal
    await page.click('button:has-text("Launch Recovery Pack")');
    await page.waitForTimeout(400);
    const recoveryModal = await page.$('text=Closed-Loop Recovery Study Pack: CS501');
    if (!recoveryModal) {
      throw new Error('Recovery study pack modal failed to open');
    }
    await page.click('button:has-text("Close Recovery Pack")');
    await page.waitForTimeout(300);

    // 8. Capture Phase 5 Screenshots
    console.log('[PLAYWRIGHT TEST] Capturing Phase 5 canonical screenshots...');
    await page.screenshot({ path: SCREENSHOT_PHASE, fullPage: true });
    fs.copyFileSync(SCREENSHOT_PHASE, SCREENSHOT_LATEST);
    console.log('[PLAYWRIGHT TEST] Screenshots saved to:');
    console.log('  ->', SCREENSHOT_PHASE);
    console.log('  ->', SCREENSHOT_LATEST);

    await browser.close();

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Encountered ${consoleErrors.length} console errors and ${pageErrors.length} page errors.`);
    }

    console.log('[PLAYWRIGHT TEST] Phase 5 Verification PASSED cleanly with ZERO errors!');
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
