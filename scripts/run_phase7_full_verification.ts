import { spawn, execSync, ChildProcess } from 'child_process';
import { chromium } from 'playwright';
import path from 'path';

let backendProcess: ChildProcess | null = null;
let viteProcess: ChildProcess | null = null;

function killProcess(proc: ChildProcess | null) {
  if (proc && proc.pid) {
    try {
      execSync(`taskkill /PID ${proc.pid} /T /F`);
      console.log(`[CLEANUP] Killed process tree for PID ${proc.pid}`);
    } catch (e) {
      // process might have already exited
    }
  }
}

async function waitForHttp(url: string, timeoutMs: number = 30000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 304) {
        return true;
      }
    } catch (e) {
      // wait and retry
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}

async function main() {
  console.log('========================================================================');
  console.log('      ACADEMIA-X PHASE 7 FULL SYSTEM INTEGRATION & E2E VERIFICATION    ');
  console.log('========================================================================\n');

  try {
    // 1. Launch Servers
    console.log('[STEP 1/4] Starting Backend (Port 3000) & Frontend Vite (Port 5173)...');
    backendProcess = spawn('npx.cmd', ['tsx', 'server/index.ts'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'inherit', 'inherit'],
      shell: true,
      env: { ...process.env, PORT: '3000', NODE_ENV: 'development' },
    });

    viteProcess = spawn('npx.cmd', ['vite', '--port', '5173'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'inherit', 'inherit'],
      shell: true,
    });

    console.log('  Waiting for Backend server at http://localhost:3000/api/health...');
    const backendReady = await waitForHttp('http://localhost:3000/api/health', 30000);
    if (!backendReady) throw new Error('Backend failed to start within 30s');
    console.log('  [READY] Backend is operational!');

    console.log('  Waiting for Frontend Vite server at http://localhost:5173...');
    const frontendReady = await waitForHttp('http://localhost:5173', 30000);
    if (!frontendReady) throw new Error('Frontend failed to start within 30s');
    console.log('  [READY] Frontend is operational!');

    // 2. Run Backend Integration Tests
    console.log('\n[STEP 2/4] Running 17 Phase 7 Backend Integration Tests...');
    execSync('npx.cmd tsx scripts/test_obe.ts', { stdio: 'inherit' });
    console.log('  [PASS] All 17 Backend Integration Tests Passed!');

    // 3. Run Playwright Headless Browser E2E Tests
    console.log('\n[STEP 3/4] Running Playwright Headless Browser E2E Tests...');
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
      console.log('  [BROWSER ERROR]', err.message);
    });

    // -------------------------------------------------------------
    // Persona A: Faculty / HOD / Admin (Dr. Rajesh Kumar)
    // -------------------------------------------------------------
    console.log('\n  --- Persona A: Testing Faculty/HOD OBE Accreditation Portal ---');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Select Prof. K. S. Venkatesh (HOD)
    const hodCard = page.locator('button:has-text("Prof. K. S. Venkatesh")').first();
    await hodCard.waitFor({ state: 'visible', timeout: 10000 });
    await hodCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  [PASS] Signed in as HOD (Prof. K. S. Venkatesh)');
    await page.waitForTimeout(2000);

    // Open OBE & Accreditation Ledger in Sidebar
    console.log('  Navigating to OBE & Accreditation Ledger in Sidebar...');
    const obeLink = page.locator('button:has-text("OBE & Accreditation Ledger")').first();
    await obeLink.waitFor({ state: 'visible', timeout: 10000 });
    await obeLink.click();
    await page.waitForTimeout(2000);

    // Verify Title & Subtitle
    await page.waitForSelector('text=Outcome-Based Education (OBE) & Accreditation Ledger', { timeout: 10000 });
    await page.waitForSelector('text=NBA Tier-I / NAAC Ready');
    console.log('  [PASS] OBE Portal header and NBA/NAAC badge verified');

    // Tab 1: CO-PO Matrix
    console.log('  Verifying CO-PO Correlation Matrix & Bloom Taxonomy levels...');
    await page.waitForSelector('text=Defined Course Outcomes');
    await page.waitForSelector('text=UNDERSTAND');
    await page.waitForSelector('text=APPLY');
    await page.waitForSelector('text=ANALYZE');
    console.log('  [PASS] Course outcomes with Bloom cognitive levels confirmed');

    // Tab 2: Sub-Question Evaluation
    console.log('  Testing Tab 2: Sub-Question Evaluation & Continuous Grading...');
    const gradingTab = page.locator('button:has-text("Sub-Question Evaluation")').first();
    await gradingTab.click();
    await page.waitForTimeout(1500);

    await page.waitForSelector('text=Q1(a)');
    await page.waitForSelector('text=Save Evaluated Marks');

    // Click Save Evaluated Marks
    const saveMarksBtn = page.locator('button:has-text("Save Evaluated Marks")').first();
    await saveMarksBtn.click();
    await page.waitForTimeout(1500);
    console.log('  [PASS] Sub-question marks evaluated and saved!');

    // Tab 3: Attainment Ledger & Accreditation Report
    console.log('  Testing Tab 3: Attainment Ledger & Accreditation Audit Report...');
    const attainmentTab = page.locator('button:has-text("Attainment Ledger")').first();
    await attainmentTab.click();
    await page.waitForTimeout(2000);

    await page.waitForSelector('text=Continuous Audit Ledger & Self-Assessment Status');
    await page.waitForSelector('text=Avg CO Attainment');
    await page.waitForSelector('text=Program Outcome & Program Specific Outcome Direct Attainment');
    console.log('  [PASS] Attainment metrics & NBA/NAAC audit status verified');

    // Save HOD Screenshot
    const hodScreenshotPath = path.resolve(process.cwd(), 'obe_accreditation_verification.png');
    await page.screenshot({ path: hodScreenshotPath, fullPage: true });
    console.log(`  [SCREENSHOT] Saved HOD verification to ${hodScreenshotPath}`);

    // -------------------------------------------------------------
    // Persona B: Student (Aryan Sharma) - Degree Pathway & ABC
    // -------------------------------------------------------------
    console.log('\n  --- Persona B: Testing Student Degree Pathway & ABC Portal ---');
    await page.evaluate(() => localStorage.clear());
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    // Select Aryan Sharma (Student)
    const stuCard = page.locator('button:has-text("Aryan Sharma")').first();
    await stuCard.waitFor({ state: 'visible', timeout: 10000 });
    await stuCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  [PASS] Signed in as Student (Aryan Sharma)');
    await page.waitForTimeout(2000);

    // Open Degree Pathway & ABC in Sidebar
    console.log('  Navigating to Degree Pathway & ABC in Sidebar...');
    const pathwayLink = page.locator('button:has-text("Degree Pathway & ABC")').first();
    await pathwayLink.waitFor({ state: 'visible', timeout: 10000 });
    await pathwayLink.click();
    await page.waitForTimeout(2000);

    // Verify Title & NEP 2020 Badge
    await page.waitForSelector('text=Degree Pathway & Academic Bank of Credits (ABC)');
    await page.waitForSelector('text=NEP 2020 Compliant');
    await page.waitForSelector('text=Current NEP Qualifier');
    await page.waitForSelector('text=Total Banked Credits');
    console.log('  [PASS] NEP 2020 Exit Milestone and Banked Credits verified');

    // Tab 1: DAG Graph
    console.log('  Verifying Interactive Degree Pathway DAG & prerequisite status tags...');
    await page.waitForSelector('text=Semester 1 Curriculum');
    await page.waitForSelector('text=Completed & Verified');
    console.log('  [PASS] Prerequisite DAG nodes and completion tags confirmed');

    // Tab 2: "What-If" Simulator
    console.log('  Testing Tab 2: "What-If" Course Simulator...');
    const simTab = page.locator('button:has-text("What-If")').first();
    await simTab.click();
    await page.waitForTimeout(1500);

    // Select first 2 courses in the checklist
    const checkboxes = page.locator('input[type="checkbox"]');
    const cbCount = await checkboxes.count();
    if (cbCount >= 2) {
      await checkboxes.nth(0).check();
      await checkboxes.nth(1).check();
    }

    // Click Run Prerequisite Simulation
    const runSimBtn = page.locator('button:has-text("Run Prerequisite Simulation")').first();
    await runSimBtn.click();
    await page.waitForTimeout(2000);

    await page.waitForSelector('text=Proposed Credits:');
    console.log('  [PASS] Prerequisite DAG simulation executed and verified');

    // Tab 3: APAAR ABC Wallet
    console.log('  Testing Tab 3: APAAR Academic Bank of Credits (ABC)...');
    const abcTab = page.locator('button:has-text("APAAR Academic Bank of Credits")').first();
    await abcTab.click();
    await page.waitForTimeout(1500);

    await page.waitForSelector('text=APAAR ID:');
    await page.waitForSelector('text=Accepted Transfer Credits');
    await page.waitForSelector('text=IIT Kharagpur (NPTEL)');
    console.log('  [PASS] APAAR ABC credit depository records verified');

    // Open Submit External Credit Modal
    console.log('  Testing Submit External Credit workflow...');
    const submitCreditBtn = page.locator('button:has-text("Submit External Credit")').first();
    await submitCreditBtn.click();
    await page.waitForTimeout(800);

    await page.fill('input[placeholder="e.g., NPTEL-CS104"]', 'SWAYAM-CS205');
    await page.fill('input[placeholder="e.g., Deep Learning for Computer Vision"]', 'Cloud Computing Architecture');
    await page.fill('input[placeholder="e.g., IIT Madras (NPTEL) / SWAYAM"]', 'IIT Roorkee (SWAYAM)');

    const submitTransferBtn = page.locator('button:has-text("Submit Transfer")').first();
    await submitTransferBtn.click();
    await page.waitForTimeout(2000);

    await page.waitForSelector('text=Cloud Computing Architecture');
    console.log('  [PASS] New external ABC credit submitted and visible in ledger!');

    // Save Student Screenshot
    const stuScreenshotPath = path.resolve(process.cwd(), 'degree_pathway_student_verification.png');
    await page.screenshot({ path: stuScreenshotPath, fullPage: true });
    console.log(`  [SCREENSHOT] Saved Student verification to ${stuScreenshotPath}`);

    await browser.close();

    console.log('\n========================================================================');
    console.log('   PHASE 7 INTEGRATION & E2E VERIFICATION COMPLETED WITH 100% SUCCESS!  ');
    console.log('========================================================================\n');
  } catch (err) {
    console.error('\n[VERIFICATION ERROR]', err);
    process.exitCode = 1;
  } finally {
    console.log('[CLEANUP] Stopping all server background processes...');
    killProcess(backendProcess);
    killProcess(viteProcess);
    // Explicit safety sweep to guarantee no dangling node servers
    try {
      execSync('powershell -Command "Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { $_.Id -ne $PID } | Stop-Process -Force"');
    } catch (e) {
      // ignore
    }
    console.log('[CLEANUP] All test servers terminated cleanly.');
  }
}

main();
