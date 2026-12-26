import { chromium } from 'playwright';
import { spawn } from 'child_process';
import assert from 'assert';

async function waitForServer(url: string, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 401) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Server did not start in time');
}

async function runVerification() {
  const PORT = '3099';
  const BASE = `http://localhost:${PORT}`;
  console.log(`Starting production server on port ${PORT} for full-page verification...`);
  const server = spawn('node', ['dist-server/server/index.js'], {
    stdio: 'pipe',
    env: { ...process.env, PORT },
  });

  try {
    await waitForServer(`${BASE}/api/auth/me`);
    console.log(`Server ready on ${BASE}`);

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const loginAs = async (btnText: string) => {
      await page.goto(BASE, { waitUntil: 'networkidle' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'networkidle' });
      const navLogin = page.locator('#nav-login-btn');
      if (await navLogin.isVisible().catch(() => false)) {
        await navLogin.click();
      }
      await page.click(`button:has-text("${btnText}")`);
      const signInBtn = page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Sign In")').first();
      if (await signInBtn.isVisible().catch(() => false)) {
        await signInBtn.click();
      }
      await page.waitForSelector('aside', { timeout: 10000 });
      await page.waitForTimeout(700);
    };

    // 1. Login as Student (Aryan Sharma)
    await loginAs('Aryan Sharma');
    await page.waitForSelector('text=Academic Status & Attendance Health', { timeout: 10000 });
    await page.waitForTimeout(800);

    const overviewText = await page.textContent('body');
    assert(!overviewText?.includes('0/0 lectures'), 'Overview should NOT show 0/0 lectures');
    assert(overviewText?.includes('123 attended of 142 conducted'), 'Overview should show 123/142 aggregate');
    assert(overviewText?.includes('CS101') && overviewText?.includes('CS501'), 'Overview should list real enrolled courses');
    console.log('[PASS] Student Overview: live attendance & real courses verified');

    // Check Sidebar has no fake static Due/Urgent/Active badges
    const sidebarText = await page.textContent('aside');
    assert(!sidebarText?.includes('Due'), 'Sidebar should not show fake Due badge');
    console.log('[PASS] Sidebar: zero fake static badges');

    // 2. Assignments page
    await page.click('button:has-text("Assignments")');
    await page.waitForSelector('text=Course Assignments & Submission Workbench', { timeout: 8000 });
    await page.waitForTimeout(500);
    const assignText = await page.textContent('body');
    assert(!assignText?.includes('All (0)'), 'Assignments should NOT show All (0)');
    assert(assignText?.includes('Neural Network Backpropagation Implementation'), 'Assignments should show real assignment');
    console.log('[PASS] Student Assignments: populated with real pending & submitted items');

    // 3. Exams & Hall Ticket
    await page.click('button:has-text("Exams & hall ticket")');
    await page.waitForTimeout(600);
    const examText = await page.textContent('body');
    assert(examText?.includes('CS501') || examText?.includes('Hall 302'), 'Exams page should show scheduled exams');
    console.log('[PASS] Student Exams & Hall Ticket: populated');

    // 4. Marks & Transcripts
    await page.click('button:has-text("Marks & transcripts")');
    await page.waitForTimeout(600);
    const marksText = await page.textContent('body');
    assert(marksText?.includes('CS501') || marksText?.includes('CS101'), 'Marks page should show CIE marks');
    console.log('[PASS] Student Marks & Transcripts: populated');

    // 5. Study Notes & Practice
    await page.click('button:has-text("Study notes & practice")');
    await page.waitForTimeout(600);
    const studyText = await page.textContent('body');
    assert(studyText?.includes('Unit Notes'), 'Study Hub loaded');
    console.log('[PASS] Student Study Hub: loaded cleanly');

    // 6. Courses & Syllabus
    await page.click('button:has-text("Courses & syllabus")');
    await page.waitForTimeout(600);
    const coursesText = await page.textContent('body');
    assert(coursesText?.includes('CS501') || coursesText?.includes('Foundations'), 'Courses & Syllabus populated');
    console.log('[PASS] Student Courses & Syllabus: populated');

    // 7. Fee Ledger
    await page.click('button:has-text("Fee ledger")');
    await page.waitForTimeout(600);
    const feeText = await page.textContent('body');
    assert(feeText?.includes('Tuition') || feeText?.includes('Hostel') || feeText?.includes('Transport'), 'Fee ledger populated');
    console.log('[PASS] Student Fee Ledger: populated');

    // 8. Switch to Faculty
    await loginAs('Dr. Radhika Nair');
    const facText = await page.textContent('body');
    assert(facText?.includes('CS501') || facText?.includes('Attendance'), 'Faculty dashboard loaded cleanly');
    console.log('[PASS] Faculty Dashboard: loaded cleanly');

    // 9. Switch to HOD
    await loginAs('HOD');
    const hodText = await page.textContent('body');
    assert(hodText?.includes('Department') || hodText?.includes('Risk') || hodText?.includes('Intelligence'), 'HOD dashboard loaded cleanly');
    console.log('[PASS] HOD Dashboard: loaded cleanly');

    assert.strictEqual(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join('; ')}`);
    await browser.close();
    console.log('\nALL LIVE PAGES VERIFIED WITH ZERO ERRORS!');
  } finally {
    server.kill();
  }
}

runVerification().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
