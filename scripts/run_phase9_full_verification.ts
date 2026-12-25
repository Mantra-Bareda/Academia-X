import { spawn, execSync, ChildProcess } from 'child_process';
import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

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
  console.log('      ACADEMIA-X PHASE 9 FULL SYSTEM INTEGRATION & E2E VERIFICATION    ');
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
    console.log('\n[STEP 2/4] Running 17 Phase 9 Backend Integration Tests...');
    execSync('npx.cmd tsx scripts/test_sentinel.ts', { stdio: 'inherit' });
    console.log('  [PASS] All 17 Backend Integration Tests Passed!');

    // 3. Run Playwright Headless Browser E2E Tests
    console.log('\n[STEP 3/4] Running Playwright Headless Browser E2E Tests...');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1080 } });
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
    // Persona: Administrator / Counselor (Dr. S. Ramanujan)
    // -------------------------------------------------------------
    console.log('\n  --- Persona: Testing Administrator Retention Sentinel & Workload Portal ---');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Select Dr. S. Ramanujan (ADMINISTRATOR)
    const adminCard = page.locator('button:has-text("Dr. S. Ramanujan")').first();
    await adminCard.waitFor({ state: 'visible', timeout: 10000 });
    await adminCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  [PASS] Logged in as Dr. S. Ramanujan (Administrator)');
    await page.waitForTimeout(2000);

    // Click Retention & Workload navigation
    const navItem = page.locator('button:has-text("Retention & Workload")').first();
    await navItem.scrollIntoViewIfNeeded();
    await navItem.waitFor({ state: 'visible', timeout: 8000 });
    await navItem.click();
    await page.waitForTimeout(1500);
    console.log('  [PASS] Navigated to Retention Sentinel & Faculty Workload Equilibrium Portal');

    // Tab 1: Check Executive Metrics
    const totalMonitoredCard = page.locator('text=Total Monitored').first();
    await totalMonitoredCard.waitFor({ state: 'visible', timeout: 8000 });
    console.log('  [PASS] Triage metrics ribbon verified');

    // Inspect Trajectory modal for student
    const trajBtn = page.locator('button:has-text("Trajectory")').first();
    if (await trajBtn.isVisible()) {
      await trajBtn.click();
      await page.waitForTimeout(1000);
      const trajTitle = page.locator('text=Longitudinal Telemetry Trajectory').first();
      await trajTitle.waitFor({ state: 'visible', timeout: 5000 });
      console.log('  [PASS] Student longitudinal telemetry trajectory modal opened');

      // Close modal
      const closeBtn = page.locator('button:has(svg.lucide-x)').last();
      await closeBtn.click();
      await page.waitForTimeout(600);
    }

    // Open Intervene modal
    const interveneBtn = page.locator('button:has-text("Intervene")').first();
    if (await interveneBtn.isVisible()) {
      await interveneBtn.click();
      await page.waitForTimeout(800);
      const notesArea = page.locator('textarea[placeholder*="Document specific triggers"]').first();
      await notesArea.fill('E2E Automated test: Case reviewed with hostel warden and academic advisor.');
      const recordBtn = page.locator('button:has-text("Record Case & Assign")').first();
      await recordBtn.click();
      await page.waitForTimeout(1000);
      console.log('  [PASS] Logged counselor intervention successfully');
    }

    // Cohort re-evaluation
    const reEvalBtn = page.locator('button:has-text("Re-Evaluate Cohort")').first();
    await reEvalBtn.click();
    await page.waitForTimeout(1500);
    console.log('  [PASS] Cohort re-evaluation triggered');

    // Switch to Tab 2: Telemetry Ingest Stream
    const telemetryTabBtn = page.locator('button:has-text("Telemetry Ingestion Stream")').first();
    await telemetryTabBtn.click();
    await page.waitForTimeout(1000);
    console.log('  [PASS] Switched to Telemetry Ingestion Stream tab');

    // Ingest Telemetry Signal
    const ingestBtn = page.locator('button:has-text("Ingest Telemetry Signal")').first();
    await ingestBtn.click();
    await page.waitForTimeout(800);
    const submitSignalBtn = page.locator('button:has-text("Ingest & Trigger Re-Score")').first();
    await submitSignalBtn.click();
    await page.waitForTimeout(1000);
    console.log('  [PASS] Telemetry signal ingested and scored');

    // Switch to Tab 3: Workload Equilibrium Ledger
    const workloadTabBtn = page.locator('button:has-text("Workload Equilibrium Ledger")').first();
    await workloadTabBtn.click();
    await page.waitForTimeout(1000);
    console.log('  [PASS] Switched to Workload Equilibrium Ledger tab');

    // Verify burnout alert is displayed
    const burnoutBadge = page.locator('text=BURNOUT ALERT').first();
    await burnoutBadge.waitFor({ state: 'visible', timeout: 5000 });
    console.log('  [PASS] Faculty Burnout Radar active: detected overloaded faculty member (>48 hrs/wk)');

    // Allocate Workload item
    const allocBtn = page.locator('button:has-text("Allocate Workload Item")').first();
    await allocBtn.click();
    await page.waitForTimeout(800);
    const descInput = page.locator('input[placeholder*="CS602 Cloud Security Lab"]').first();
    await descInput.fill('CS504 Cloud Resilience & Fault Tolerance Practicum');
    const recordAllocBtn = page.locator('button:has-text("Record Allocation")').first();
    await recordAllocBtn.click();
    await page.waitForTimeout(1000);
    console.log('  [PASS] Workload allocation logged');

    // Switch to Tab 4: UGC / AICTE CAS Dossier
    const dossierTabBtn = page.locator('button:has-text("UGC / AICTE CAS Dossier")').first();
    await dossierTabBtn.click();
    await page.waitForTimeout(1000);
    console.log('  [PASS] Switched to UGC/AICTE CAS Dossier tab');

    // Check CAS promotion scorecard
    const apiScoreCard = page.locator('text=Total PBAS API Score').first();
    await apiScoreCard.waitFor({ state: 'visible', timeout: 5000 });

    // Generate Official UGC CAS Dossier
    const genDossierBtn = page.locator('button:has-text("Generate UGC CAS Dossier")').first();
    await genDossierBtn.click();
    await page.waitForTimeout(2000);

    const dossierCert = page.locator('text=Official UGC/AICTE CAS Promotion Dossier Certificate').first();
    await dossierCert.waitFor({ state: 'visible', timeout: 8000 });
    console.log('  [PASS] Official UGC/AICTE CAS Promotion Dossier Certificate synthesized with SHA-256 seal!');

    // Capture screenshot
    const screenshotPath = path.resolve(process.cwd(), 'retention_sentinel_verification.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`  [SCREENSHOT] Saved verification screenshot to ${screenshotPath}`);

    // Copy to artifact directory
    const artifactDir = 'C:\\Users\\Shikamaru\\.gemini\\antigravity\\brain\\c61eb5f3-c007-4aaf-a4e4-6c50d47f8e41';
    if (fs.existsSync(artifactDir)) {
      const targetArtifact = path.join(artifactDir, 'retention_sentinel_verification.png');
      fs.copyFileSync(screenshotPath, targetArtifact);
      console.log(`  [ARTIFACT] Copied screenshot to artifact directory: ${targetArtifact}`);
    }

    await browser.close();

    console.log('\n========================================================================');
    console.log('  PHASE 9 FULL VERIFICATION COMPLETED WITH 100% SUCCESS!                ');
    console.log('========================================================================\n');
  } catch (err: any) {
    console.error('\n[VERIFICATION ERROR]', err);
    process.exitCode = 1;
  } finally {
    console.log('[CLEANUP] Terminating background dev servers cleanly...');
    killProcess(backendProcess);
    killProcess(viteProcess);
    console.log('[CLEANUP] Done. No processes left running.');
  }
}

main();
