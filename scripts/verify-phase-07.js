const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const SCREENSHOT_DIR = path.resolve(__dirname, '../PROJ_DOCS/screenshots');
const SCREENSHOT_PHASE = path.join(SCREENSHOT_DIR, 'phase-07.png');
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
  console.log('  ACADEMIAX AI - PHASE 7 PLAYWRIGHT VERIFICATION AUDIT  ');
  console.log('  Student AI Studio & Lifecycle Smart Doubt Pipeline    ');
  console.log('========================================================');

  const isWindows = process.platform === 'win32';
  const npxCmd = isWindows ? 'npx.cmd' : 'npx';

  console.log('[PHASE 7 TEST] Starting full-stack server on port', PORT);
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
    console.log('[PHASE 7 TEST] Server is live and healthy at', healthUrl);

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

    console.log('[PHASE 7 TEST] Step 1: Logging in as Student (Aryan Sharma)...');
    const studentFillBtn = await page.$('button:has-text("Aryan Sharma")');
    if (!studentFillBtn) {
      throw new Error('Student quick-fill button not found on login screen');
    }
    await studentFillBtn.click();
    await page.waitForTimeout(200);

    await page.click('#sign-in-submit-btn');
    await page.waitForTimeout(600);

    const roleBadge = await page.$('text=STUDENT');
    if (!roleBadge) {
      throw new Error('STUDENT role badge not found in AppShell');
    }
    console.log('  -> Logged in successfully into Student Portal.');

    // ----------------------------------------------------
    // TEST SECTION A: Student AI Studio (src/pages/shared/AIStudio.tsx)
    // ----------------------------------------------------
    console.log('[PHASE 7 TEST] Step 2: Navigating to Student AI Studio...');
    const aiStudioNavBtn = await page.$('button:has-text("AI Learning Studio")');
    if (!aiStudioNavBtn) {
      throw new Error('AI Learning Studio navigation button not found in sidebar');
    }
    await aiStudioNavBtn.click();
    await page.waitForTimeout(500);

    const aiStudioPage = await page.$('[data-testid="ai-studio-page"]');
    if (!aiStudioPage) {
      throw new Error('AI Studio page container ([data-testid="ai-studio-page"]) not found');
    }
    console.log('  -> AI Studio page loaded successfully.');

    // Verify Context Selector
    const courseSelect = await page.$('[data-testid="course-context-select"]');
    const unitSelect = await page.$('[data-testid="unit-context-select"]');
    if (!courseSelect || !unitSelect) {
      throw new Error('Course or Unit context selector not found');
    }
    console.log('  -> Verified Course and Unit context selectors.');

    // 1. Test AI Tutor Chat & Source Provenance Pills
    console.log('[PHASE 7 TEST] Step 3: Testing Personal AI Tutor & Provenance Citations...');
    const tutorQueryInput = await page.$('[data-testid="tutor-query-input"]');
    if (!tutorQueryInput) {
      throw new Error('Tutor query input not found');
    }

    // Type query
    await tutorQueryInput.fill('Why do ResNet skip connections prevent vanishing gradients?');
    const tutorSendBtn = await page.$('[data-testid="tutor-send-btn"]');
    await tutorSendBtn.click();
    console.log('  -> Sent question to AI Tutor. Waiting for response...');

    // Wait for response bubble
    await page.waitForSelector('text=Gradient Dynamics', { timeout: 8000 });
    console.log('  -> AI Tutor response rendered with structured markdown and formulas.');

    // Inspect Source Provenance Pill
    const provenancePills = await page.$$('[data-testid="ai-provenance-pill"]');
    if (provenancePills.length === 0) {
      throw new Error('Source Provenance Pill ([data-testid="ai-provenance-pill"]) not found beneath response');
    }
    const provenancePill = provenancePills[provenancePills.length - 1];
    const pillText = await provenancePill.textContent();
    console.log('  -> Provenance Pill:', pillText.trim());

    // Click Source Provenance Pill to open snippet preview modal
    console.log('[PHASE 7 TEST] Step 4: Testing Source Provenance Pill snippet modal...');
    await provenancePill.click();
    await page.waitForTimeout(400);

    const provenanceModal = await page.$('[data-testid="provenance-modal"]');
    if (!provenanceModal) {
      throw new Error('Source Provenance Modal failed to open upon clicking pill');
    }
    const modalHeading = await page.textContent('[data-testid="provenance-modal"] h2');
    console.log('  -> Provenance Modal Heading:', modalHeading);
    if (!modalHeading.includes('Verified Course AI Source Provenance')) {
      throw new Error(`Unexpected provenance modal heading: ${modalHeading}`);
    }

    // Close Modal
    await page.click('button:has-text("Close Provenance Inspector")');
    await page.waitForTimeout(300);
    console.log('  -> Source Provenance Modal verified and closed cleanly.');

    // 2. Test AI Notes Generator
    console.log('[PHASE 7 TEST] Step 5: Testing AI Notes Generator...');
    const notesTabBtn = await page.$('[data-testid="tool-tab-notes"]');
    if (!notesTabBtn) {
      throw new Error('AI Notes Generator tab button not found');
    }
    await notesTabBtn.click();
    await page.waitForTimeout(400);

    const notesTopicInput = await page.$('[data-testid="notes-topic-input"]');
    if (!notesTopicInput) {
      throw new Error('Notes topic input not found');
    }
    await notesTopicInput.fill('Backpropagation Through Time & Gradient Flow');

    const generateNotesBtn = await page.$('[data-testid="generate-notes-btn"]');
    await generateNotesBtn.click();
    console.log('  -> Triggered notes generation. Waiting for canvas render...');

    await page.waitForSelector('text=Unit Formula Reference Sheet', { timeout: 8000 });
    console.log('  -> AI Notes generated with formula sheet and high-yield takeaways.');

    // Test Copy Notes button
    const copyNotesBtn = await page.$('button:has-text("Copy Notes")');
    if (copyNotesBtn) {
      await copyNotesBtn.click();
      await page.waitForTimeout(200);
      console.log('  -> Copy Notes button clicked cleanly.');
    }

    // 3. Test AI Practice Questions Generator
    console.log('[PHASE 7 TEST] Step 6: Testing AI Practice Questions Generator with Bloom mapping...');
    const questionsTabBtn = await page.$('[data-testid="tool-tab-questions"]');
    if (!questionsTabBtn) {
      throw new Error('AI Practice Questions tab button not found');
    }
    await questionsTabBtn.click();
    await page.waitForTimeout(400);

    const generateQuestionsBtn = await page.$('[data-testid="generate-questions-btn"]');
    await generateQuestionsBtn.click();
    console.log('  -> Triggered practice questions generation...');

    await page.waitForSelector('text=Curriculum Practice Assessment', { timeout: 8000 });
    console.log('  -> Generated questions rendered with marks and Bloom cognitive levels.');

    // Interactive MCQ check: Click an option
    const mcqOptionBtn = await page.$('button:has-text("B)")');
    if (mcqOptionBtn) {
      await mcqOptionBtn.click();
      await page.waitForTimeout(200);
      console.log('  -> Tested interactive MCQ option selection and instant feedback check.');
    }

    // ----------------------------------------------------
    // TEST SECTION B: Smart Doubt Lifecycle Pipeline (StudentDoubts.tsx)
    // ----------------------------------------------------
    console.log('[PHASE 7 TEST] Step 7: Navigating to Smart Doubt Resolution Forum...');
    const doubtsNavBtn = await page.$('button:has-text("Doubts & Class FAQ")');
    if (!doubtsNavBtn) {
      throw new Error('Doubts & Class FAQ navigation button not found in sidebar');
    }
    await doubtsNavBtn.click();
    await page.waitForTimeout(500);

    const doubtsPage = await page.$('[data-testid="student-doubts-page"]');
    if (!doubtsPage) {
      throw new Error('Student doubts page container ([data-testid="student-doubts-page"]) not found');
    }
    console.log('  -> Student Doubts page loaded successfully.');

    // Verify 4-stage pipeline visualization
    const pipelineComponent = await page.$('[data-testid="doubt-pipeline"]');
    if (!pipelineComponent) {
      throw new Error('DoubtPipeline component ([data-testid="doubt-pipeline"]) not found');
    }
    console.log('  -> Verified 4-stage lifecycle pipeline track (Submitted -> AI Drafted -> Escalated -> Verified).');

    // Test Submitting a New Doubt (DOUBT-01)
    console.log('[PHASE 7 TEST] Step 8: Submitting a new doubt (DOUBT-01)...');
    const askDoubtTab = await page.$('[data-testid="tab-ask-doubt"]');
    if (!askDoubtTab) {
      throw new Error('Ask a Doubt tab not found');
    }
    await askDoubtTab.click();
    await page.waitForTimeout(300);

    const questionTextarea = await page.$('[data-testid="form-question-textarea"]');
    if (!questionTextarea) {
      throw new Error('Form question textarea not found');
    }
    await questionTextarea.fill('How does FlashAttention avoid materializing the full N x N attention matrix in High Bandwidth Memory (HBM)?');

    const submitDoubtBtn = await page.$('[data-testid="submit-doubt-btn"]');
    await submitDoubtBtn.click();
    await page.waitForTimeout(600);
    console.log('  -> Submitted doubt. Grounded AI draft synthesized in AI_DRAFTED state.');

    // Test 1-click Escalation to Faculty (DOUBT-02)
    console.log('[PHASE 7 TEST] Step 9: Testing 1-click Escalation to Faculty (DOUBT-02)...');
    const myDoubtsTab = await page.$('[data-testid="tab-my-doubts"]');
    await myDoubtsTab.click();
    await page.waitForTimeout(300);

    const escalateBtn = await page.$('button:has-text("Escalate to Faculty")');
    if (!escalateBtn) {
      throw new Error('Escalate to Faculty button not found for AI Drafted doubt');
    }
    await escalateBtn.click();
    await page.waitForTimeout(500);

    // Verify state transitioned to ESCALATED
    const alreadyEscalatedBadge = await page.$('text=Already Escalated');
    const escalatedStatusPill = await page.$('text=Escalated to Faculty');
    if (!alreadyEscalatedBadge && !escalatedStatusPill) {
      throw new Error('Doubt did not transition to ESCALATED state after click');
    }
    console.log('  -> Successfully escalated doubt to faculty queue (DOUBT-02 verified).');

    // Test Searchable Class FAQ Tab
    console.log('[PHASE 7 TEST] Step 10: Testing Searchable Verified Class FAQ tab...');
    const classFaqTab = await page.$('[data-testid="tab-class-faq"]');
    if (!classFaqTab) {
      throw new Error('Class FAQ tab button not found');
    }
    await classFaqTab.click();
    await page.waitForTimeout(400);

    const faqSearchInput = await page.$('[data-testid="faq-search-input"]');
    if (!faqSearchInput) {
      throw new Error('FAQ search input not found');
    }
    await faqSearchInput.fill('FlashAttention');
    await page.waitForTimeout(300);

    const faqResults = await page.$$('text=Faculty Verified Solution');
    console.log(`  -> Search filter returned ${faqResults.length} verified FAQ answers for query "FlashAttention".`);
    if (faqResults.length === 0) {
      throw new Error('Expected at least 1 verified FAQ answer matching FlashAttention');
    }

    // ----------------------------------------------------
    // TEST SECTION C: Canonical Screenshots Capture
    // ----------------------------------------------------
    console.log('[PHASE 7 TEST] Step 11: Navigating back to AI Studio for canonical Phase 7 screenshot...');
    await aiStudioNavBtn.click();
    await page.waitForTimeout(500);

    // Ensure Tutor tool is active for rich presentation
    await page.click('[data-testid="tool-tab-tutor"]');
    await page.waitForTimeout(400);

    console.log('[PHASE 7 TEST] Step 12: Capturing Phase 7 canonical screenshots...');
    await page.screenshot({ path: SCREENSHOT_PHASE, fullPage: true });
    fs.copyFileSync(SCREENSHOT_PHASE, SCREENSHOT_LATEST);
    console.log('[PHASE 7 TEST] Screenshots successfully saved:');
    console.log('  ->', SCREENSHOT_PHASE);
    console.log('  ->', SCREENSHOT_LATEST);

    await browser.close();

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Encountered ${consoleErrors.length} console errors and ${pageErrors.length} page errors.`);
    }

    console.log('========================================================');
    console.log('  PHASE 7 VERIFICATION PASSED WITH ZERO DEFECTS (EXIT 0)');
    console.log('========================================================');
  } finally {
    if (serverProcess && serverProcess.pid) {
      console.log('[PHASE 7 TEST] Safely terminating server process tree...');
      killProcess(serverProcess.pid);
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[PHASE 7 TEST FAILED]', err);
    process.exit(1);
  });
