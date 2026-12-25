import { spawn, execSync, ChildProcess } from 'child_process';
import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

let backendProcess: ChildProcess | null = null;

function killProcess(proc: ChildProcess | null) {
  if (proc && proc.pid) {
    try {
      execSync(`taskkill /PID ${proc.pid} /T /F`);
      console.log(`[CLEANUP] Killed process tree for PID ${proc.pid}`);
    } catch (e) {}
  }
}

async function waitForHttp(url: string, timeoutMs: number = 30000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200) return true;
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}

async function capture() {
  const outDir = path.resolve(process.cwd(), 'uploads', 'report_screenshots');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  console.log('[1/4] Starting AcademiaX server on port 3000...');
  backendProcess = spawn('npx.cmd', ['tsx', 'server/index.ts'], {
    cwd: process.cwd(),
    stdio: ['ignore', 'inherit', 'inherit'],
    shell: true,
    env: { ...process.env, PORT: '3000', NODE_ENV: 'development' },
  });

  const ready = await waitForHttp('http://localhost:3000/api/health', 30000);
  if (!ready) throw new Error('Server failed to start');
  console.log('  [READY] Server operational!');

  console.log('[2/4] Launching Playwright browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
  });
  const page = await context.newPage();

  // Helper to ensure dark theme
  const ensureDark = async () => {
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
      localStorage.setItem('academia_x_theme', 'dark');
    });
  };

  // Helper login
  const loginAs = async (roleBtnText: string) => {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await ensureDark();
    const btn = page.locator(`button:has-text("${roleBtnText}")`).first();
    await btn.waitFor({ state: 'visible', timeout: 8000 });
    await btn.click();
    await page.waitForTimeout(300);
    await page.locator('#sign-in-submit-btn').click();
    await page.waitForTimeout(2000);
    await ensureDark();
  };

  console.log('[3/4] Capturing Screenshots across personas...');

  // 1. STUDENT - Overview
  await loginAs('Aryan Sharma');
  await page.screenshot({ path: path.join(outDir, '01_student_overview.png'), fullPage: false });
  console.log('  Saved 01_student_overview.png');

  // 2. STUDENT - Study Hub (Notes & Practice)
  const studyNav = page.locator('button:has-text("Study notes & practice")').first();
  if (await studyNav.isVisible()) {
    await studyNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '02_student_study_hub.png'), fullPage: false });
    console.log('  Saved 02_student_study_hub.png');
  }

  // 3. STUDENT - Tests & Quizzes Portal
  const testsNav = page.locator('button:has-text("Tests & quizzes")').first();
  if (await testsNav.isVisible()) {
    await testsNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '03_student_test_portal.png'), fullPage: false });
    console.log('  Saved 03_student_test_portal.png');
  }

  // 4. STUDENT - Fee Ledger (Dynamic Opted Services)
  const feeNav = page.locator('button:has-text("Fee Ledger")').first();
  if (await feeNav.isVisible()) {
    await feeNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '04_student_fee_ledger.png'), fullPage: false });
    console.log('  Saved 04_student_fee_ledger.png');
  }

  // 5. STUDENT - Placement Portal & Resume Evaluator
  const placementNav = page.locator('button:has-text("Placements & ATS")').first();
  if (await placementNav.isVisible()) {
    await placementNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '05_student_placement_resume.png'), fullPage: false });
    console.log('  Saved 05_student_placement_resume.png');
  }

  // 6. FACULTY - Overview & Study Studio
  await loginAs('Dr. Radhika Nair');
  await page.screenshot({ path: path.join(outDir, '06_faculty_overview.png'), fullPage: false });
  console.log('  Saved 06_faculty_overview.png');

  const facultyStudioNav = page.locator('button:has-text("AI Study Studio")').first();
  if (await facultyStudioNav.isVisible()) {
    await facultyStudioNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '07_faculty_study_studio.png'), fullPage: false });
    console.log('  Saved 07_faculty_study_studio.png');
  }

  // 7. FACULTY - Attendance Marker
  const attNav = page.locator('button:has-text("Smart Attendance")').first();
  if (await attNav.isVisible()) {
    await attNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '08_faculty_attendance.png'), fullPage: false });
    console.log('  Saved 08_faculty_attendance.png');
  }

  // 8. HOD - Intelligence & OBE Accreditation
  await loginAs('Dr. Harish Patidar');
  await page.screenshot({ path: path.join(outDir, '09_hod_overview.png'), fullPage: false });
  console.log('  Saved 09_hod_overview.png');

  const obeNav = page.locator('button:has-text("OBE & Accreditation")').first();
  if (await obeNav.isVisible()) {
    await obeNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '10_hod_obe_matrix.png'), fullPage: false });
    console.log('  Saved 10_hod_obe_matrix.png');
  }

  // 9. ADMIN - Overview & Exam Vault
  await loginAs('Administrator');
  await page.screenshot({ path: path.join(outDir, '11_admin_overview.png'), fullPage: false });
  console.log('  Saved 11_admin_overview.png');

  const examNav = page.locator('button:has-text("Exam Vault")').first();
  if (await examNav.isVisible()) {
    await examNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '12_admin_exam_vault.png'), fullPage: false });
    console.log('  Saved 12_admin_exam_vault.png');
  }

  // 10. ADMIN - Retention Sentinel
  const sentinelNav = page.locator('button:has-text("Retention Sentinel")').first();
  if (await sentinelNav.isVisible()) {
    await sentinelNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, '13_admin_retention_sentinel.png'), fullPage: false });
    console.log('  Saved 13_admin_retention_sentinel.png');
  }

  await browser.close();
  console.log('[4/4] All screenshots captured successfully!');
  killProcess(backendProcess);
}

capture().catch((err) => {
  console.error('Capture error:', err);
  killProcess(backendProcess);
  process.exit(1);
});
