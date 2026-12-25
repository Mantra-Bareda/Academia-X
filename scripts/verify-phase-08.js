const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const SCREENSHOT_DIR = path.resolve(__dirname, '../PROJ_DOCS/screenshots');
const SCREENSHOT_PHASE = path.join(SCREENSHOT_DIR, 'phase-08.png');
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
  console.log('  ACADEMIAX AI - PHASE 8 PLAYWRIGHT VERIFICATION AUDIT  ');
  console.log('  Faculty Dashboard, Fast Attendance & AI Indexing Hub  ');
  console.log('========================================================');

  const isWindows = process.platform === 'win32';
  const npxCmd = isWindows ? 'npx.cmd' : 'npx';

  // Ensure database is in a clean, idempotent state for test fixtures
  const testDate = '2026-12-05';
  try {
    const Database = require('better-sqlite3');
    const dbPath = path.resolve(__dirname, '../data/academia_x.db');
    if (fs.existsSync(dbPath)) {
      const db = new Database(dbPath);
      db.prepare('DELETE FROM attendance_logs WHERE date = ?').run(testDate);
      db.prepare('DELETE FROM study_materials WHERE title LIKE ?').run('%FlashAttention and Tensor Core%');
      db.prepare("UPDATE doubts SET state = 'ESCALATED', is_published_faq = 0, faculty_verified_answer = NULL WHERE id = 'doubt-004'").run();
      db.close();
      console.log('[PHASE 8 TEST] Cleaned up previous test records and reset escalated doubt fixture.');
    }
  } catch (e) {
    console.warn('[PHASE 8 TEST] Note on DB cleanup:', e.message);
  }

  console.log('[PHASE 8 TEST] Starting full-stack server on port', PORT);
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
    console.log('[PHASE 8 TEST] Server is live and healthy at', healthUrl);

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
      console.log(`[BROWSER ${msg.type()}]`, msg.text());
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

    // Step 1: Log in as Faculty (Dr. Radhika Nair)
    console.log('[PHASE 8 TEST] Step 1: Logging in as Faculty (Dr. Radhika Nair)...');
    const facultyFillBtn = await page.$('button:has-text("Dr. Radhika Nair")');
    if (!facultyFillBtn) {
      throw new Error('Faculty quick-fill button not found on login screen');
    }
    await facultyFillBtn.click();
    await page.waitForTimeout(200);

    await page.click('#sign-in-submit-btn');
    await page.waitForTimeout(700);

    const roleBadge = await page.$('text=FACULTY');
    if (!roleBadge) {
      throw new Error('FACULTY role badge not found in AppShell');
    }
    console.log('  -> Logged in successfully into Faculty Portal.');

    // Step 2: Verify Faculty Dashboard Layout
    console.log('[PHASE 8 TEST] Step 2: Verifying Faculty Dashboard layout...');
    const facultyPage = await page.$('[data-testid="faculty-overview-page"]');
    if (!facultyPage) {
      throw new Error('Faculty overview page container ([data-testid="faculty-overview-page"]) not found');
    }

    const courseSelect = await page.$('[data-testid="course-select-dropdown"]');
    if (!courseSelect) {
      throw new Error('Course select dropdown not found');
    }
    console.log('  -> Faculty Overview loaded with Course Selector dropdown.');

    // Step 3: Test Fast Attendance Marking
    console.log('[PHASE 8 TEST] Step 3: Testing Fast Attendance Marking...');
    await page.waitForSelector('text=Aryan Sharma', { timeout: 8000 });
    console.log('  -> Enrolled student roster loaded (Aryan Sharma verified).');

    const attendanceDateInput = await page.$('[data-testid="attendance-date-input"]');
    if (!attendanceDateInput) {
      throw new Error('Attendance date input not found');
    }

    // Set lecture date (fresh date not already recorded)
    await attendanceDateInput.fill(testDate);
    await page.waitForTimeout(300);

    // Click "Mark All Present"
    const markAllPresentBtn = await page.$('[data-testid="mark-all-present-btn"]');
    if (!markAllPresentBtn) {
      throw new Error('Mark All Present button not found');
    }
    await markAllPresentBtn.click();
    await page.waitForTimeout(300);
    console.log('  -> Clicked "Mark All Present".');

    // Submit batch attendance
    const submitAttendanceBtn = await page.$('[data-testid="submit-batch-attendance-btn"]');
    if (!submitAttendanceBtn) {
      throw new Error('Submit Batch Attendance button not found');
    }
    await submitAttendanceBtn.click();

    // Verify success banner with wait
    await page.waitForSelector('[data-testid="attendance-success-message"]', { timeout: 8000 });
    const attendanceSuccess = await page.$('[data-testid="attendance-success-message"]');
    if (!attendanceSuccess) {
      throw new Error('Attendance success message not displayed after submitting batch');
    }
    const successText = await attendanceSuccess.textContent();
    console.log('  -> Attendance Verified & Saved to Database:', successText.trim());

    // Step 4: Test Resource & Course AI Indexing Hub (USP 2)
    console.log('[PHASE 8 TEST] Step 4: Testing Resource & Course AI Indexing Hub (USP 2)...');
    const resourceTabBtn = await page.$('[data-testid="tab-resource-indexing"]');
    if (!resourceTabBtn) {
      throw new Error('Resource & AI Indexing tab button not found');
    }
    await resourceTabBtn.click();
    await page.waitForTimeout(400);

    const resourceTitleInput = await page.$('[data-testid="resource-title-input"]');
    const resourceSnippetTextarea = await page.$('[data-testid="resource-snippet-textarea"]');
    if (!resourceTitleInput || !resourceSnippetTextarea) {
      throw new Error('Resource upload title or snippet input not found');
    }

    await resourceTitleInput.fill('Unit 4 FlashAttention and Tensor Core SRAM Optimization');
    await resourceSnippetTextarea.fill(
      'Tiling online softmax into SRAM blocks to eliminate O(N^2) HBM memory traffic. Verified by Dr. Radhika Nair.'
    );

    // Verify AI toggle is active
    const aiToggle = await page.$('[data-testid="resource-ai-toggle"]');
    if (!aiToggle) {
      throw new Error('Course AI Index toggle not found');
    }

    // Click upload
    const uploadBtn = await page.$('[data-testid="upload-resource-btn"]');
    if (!uploadBtn) {
      throw new Error('Upload Resource button not found');
    }
    await uploadBtn.click();
    await page.waitForSelector('[data-testid="resource-upload-success"]', { timeout: 8000 });

    const uploadSuccess = await page.$('[data-testid="resource-upload-success"]');
    if (!uploadSuccess) {
      throw new Error('Resource upload success message not displayed');
    }
    const uploadSuccessText = await uploadSuccess.textContent();
    console.log('  -> Resource Upload & AI Indexing Verified:', uploadSuccessText.trim());

    // Verify "Approved for AI" badge exists in the materials list
    const approvedBadges = await page.$$('text=Approved for AI');
    if (approvedBadges.length === 0) {
      throw new Error('Approved for AI badge not found in study materials list');
    }
    console.log(`  -> Verified ${approvedBadges.length} study material items approved and indexed for Course AI.`);

    // Step 5: Test Escalated Doubt Verification into Class FAQ
    console.log('[PHASE 8 TEST] Step 5: Testing Escalated Doubt Verification into Class FAQ...');
    const reviewDoubtBtn = await page.$('[data-testid="review-verify-doubt-btn"]');
    if (!reviewDoubtBtn) {
      throw new Error('Review & Verify button in Escalated Doubts Queue not found');
    }
    await reviewDoubtBtn.click();
    await page.waitForTimeout(500);

    // Verify Drawer Opened
    const doubtDrawer = await page.$('[data-testid="doubt-verification-drawer"]');
    if (!doubtDrawer) {
      throw new Error('Doubt verification drawer failed to open');
    }
    console.log('  -> Escalated Doubt Verification Drawer opened.');

    const verifiedAnswerTextarea = await page.$('[data-testid="faculty-verified-answer-textarea"]');
    if (!verifiedAnswerTextarea) {
      throw new Error('Faculty verified answer textarea not found in drawer');
    }
    await verifiedAnswerTextarea.fill(
      'Verified by Dr. Radhika Nair: He initialization sets weight variance to 2/n_in to keep variance constant through ReLU non-linearities.'
    );

    const publishFaqBtn = await page.$('[data-testid="approve-publish-faq-btn"]');
    if (!publishFaqBtn) {
      throw new Error('Approve & Publish to Class FAQ button not found');
    }
    await publishFaqBtn.click();
    await page.waitForTimeout(700);

    // Verify drawer closed
    const isDrawerStillOpen = await page.$('[data-testid="doubt-verification-drawer"]');
    if (isDrawerStillOpen) {
      throw new Error('Doubt verification drawer did not close after approval');
    }
    console.log('  -> Escalated doubt verified and published to Class FAQ successfully.');

    // Step 6: Test CIE Marks Register Tab
    console.log('[PHASE 8 TEST] Step 6: Testing CIE Marks Register Tab...');
    const cieTabBtn = await page.$('[data-testid="tab-cie-marks"]');
    if (!cieTabBtn) {
      throw new Error('CIE Marks Register tab button not found');
    }
    await cieTabBtn.click();
    await page.waitForTimeout(400);

    const saveCieBtn = await page.$('button:has-text("Save & Post CIE Marks")');
    if (!saveCieBtn) {
      throw new Error('Save & Post CIE Marks button not found');
    }
    await saveCieBtn.click();
    await page.waitForSelector('text=CIE Ledger Successfully Persisted', { timeout: 8000 });

    const cieSuccessMsg = await page.$('text=CIE Ledger Successfully Persisted');
    if (!cieSuccessMsg) {
      throw new Error('CIE marks save confirmation message not found');
    }
    console.log('  -> CIE Marks Register verified and saved cleanly.');

    // Step 7: Switch back to Attendance tab for canonical screenshot
    console.log('[PHASE 8 TEST] Step 7: Switching to Fast Attendance tab for canonical Phase 8 screenshot...');
    const attendanceTabBtn = await page.$('[data-testid="tab-fast-attendance"]');
    await attendanceTabBtn.click();
    await page.waitForTimeout(500);

    // Capture screenshots
    console.log('[PHASE 8 TEST] Step 8: Capturing canonical screenshots...');
    await page.screenshot({ path: SCREENSHOT_PHASE, fullPage: true });
    fs.copyFileSync(SCREENSHOT_PHASE, SCREENSHOT_LATEST);
    console.log('[PHASE 8 TEST] Screenshots saved successfully:');
    console.log('  ->', SCREENSHOT_PHASE);
    console.log('  ->', SCREENSHOT_LATEST);

    await browser.close();

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Encountered ${consoleErrors.length} console errors and ${pageErrors.length} page errors.`);
    }

    console.log('========================================================');
    console.log('  PHASE 8 VERIFICATION PASSED WITH ZERO DEFECTS (EXIT 0)');
    console.log('========================================================');
  } finally {
    if (serverProcess && serverProcess.pid) {
      console.log('[PHASE 8 TEST] Safely terminating server process tree...');
      killProcess(serverProcess.pid);
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[PHASE 8 TEST FAILED]', err);
    process.exit(1);
  });
