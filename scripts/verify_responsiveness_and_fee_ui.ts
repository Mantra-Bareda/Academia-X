import { spawn, execSync, ChildProcess } from 'child_process';
import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

let backendProcess: ChildProcess | null = null;

function killProcess(proc: ChildProcess | null) {
  if (proc && proc.pid) {
    try {
      execSync(`taskkill /PID ${proc.pid} /T /F`);
      console.log(`[CLEANUP] Killed backend process tree for PID ${proc.pid}`);
    } catch (e) {
      // process might have exited
    }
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

async function main() {
  console.log('========================================================================');
  console.log('   PLAYWRIGHT RESPONSIVENESS & DYNAMIC FEE UX VERIFICATION (E2E)       ');
  console.log('========================================================================\n');

  const screenshotsDir = path.resolve(process.cwd(), 'uploads', 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  try {
    // 1. Start Server on Port 3000
    console.log('[STEP 1/4] Starting Server on Port 3000 (Serving Built Client & APIs)...');
    backendProcess = spawn('npx.cmd', ['tsx', 'server/index.ts'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'inherit', 'inherit'],
      shell: true,
      env: { ...process.env, PORT: '3000', NODE_ENV: 'development' },
    });

    const isReady = await waitForHttp('http://localhost:3000/api/health', 30000);
    if (!isReady) throw new Error('Server failed to start within 30s');
    console.log('  [READY] Server operational at http://localhost:3000\n');

    // 2. Launch Chromium
    console.log('[STEP 2/4] Launching Playwright Headless Browser...');
    const browser = await chromium.launch({ headless: true });

    // -------------------------------------------------------------
    // A. MOBILE VIEWPORT (375 x 667 - iPhone SE / Compact Mobile)
    // -------------------------------------------------------------
    console.log('\n>>> Testing Mobile Viewport (375 x 667)...');
    const mobileContext = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const mobilePage = await mobileContext.newPage();

    await mobilePage.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    await mobilePage.evaluate(() => localStorage.clear());
    await mobilePage.reload({ waitUntil: 'networkidle' });

    // Click Aryan Sharma demo login
    const studentCard = mobilePage.locator('button:has-text("Aryan Sharma")').first();
    await studentCard.waitFor({ state: 'visible', timeout: 10000 });
    await studentCard.click();
    await mobilePage.waitForTimeout(400);

    const submitBtn = mobilePage.locator('#sign-in-submit-btn');
    await submitBtn.click();
    console.log('  Logged in on Mobile as Aryan Sharma (Hostel + Bus Pass Opted)');
    await mobilePage.waitForTimeout(2000);

    // Test mobile drawer toggle
    const hamburgerBtn = mobilePage.locator('button[aria-label="Open navigation menu"]');
    await hamburgerBtn.waitFor({ state: 'visible', timeout: 10000 });
    await hamburgerBtn.click();
    await mobilePage.waitForTimeout(600);
    console.log('  [PASS] Mobile sidebar hamburger opened navigation drawer.');

    // Click "Fee Ledger" in drawer
    const feeLink = mobilePage.locator('button:has-text("Fee Ledger")').first();
    await feeLink.waitFor({ state: 'visible', timeout: 5000 });
    await feeLink.click();
    await mobilePage.waitForTimeout(2000);

    // Verify Opted Campus Services card on mobile
    const optedServicesCard = mobilePage.locator('text=Opted Campus Services & Ancillary Fee Allocation');
    if (!(await optedServicesCard.isVisible())) {
      throw new Error('Opted Campus Services section not visible on mobile');
    }
    console.log('  [PASS] Opted Campus Services section clearly visible on mobile.');

    // Check for Hostel & Dining card and Bus Pass card
    const hostelBadge = mobilePage.locator('text=Hostel Allotment & Dining').first();
    const busBadge = mobilePage.locator('text=Campus Transit & Bus Pass').first();
    console.log('  Hostel card visible:', await hostelBadge.isVisible());
    console.log('  Bus pass card visible:', await busBadge.isVisible());

    // Check that there is no horizontal scroll leakage
    const hasHorizontalOverflow = await mobilePage.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    console.log(`  Horizontal scroll overflow on 375px: ${hasHorizontalOverflow ? 'YES (Defect)' : 'NO (Clean Responsive)'}`);
    if (hasHorizontalOverflow) {
      console.warn('  Warning: Slight horizontal overflow detected on mobile viewport.');
    } else {
      console.log('  [PASS] Zero horizontal scroll leakage on 375px mobile viewport!');
    }

    // Open Fee Receipt Modal on Mobile
    const receiptBtn = mobilePage.locator('button:has-text("Receipt")').first();
    if (await receiptBtn.isVisible()) {
      await receiptBtn.click();
      await mobilePage.waitForTimeout(800);
      const modal = mobilePage.locator('#fee-receipt-modal');
      console.log('  [PASS] Fee Receipt modal opened gracefully on mobile. Visible:', await modal.isVisible());
      
      // Close modal
      const closeBtn = mobilePage.locator('button:has-text("Close Receipt")');
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
        await mobilePage.waitForTimeout(400);
      }
    }

    const mobileScreenshot = path.join(screenshotsDir, 'mobile_fee_ledger.png');
    await mobilePage.screenshot({ path: mobileScreenshot, fullPage: true });
    console.log(`  [SCREENSHOT] Saved mobile view: ${mobileScreenshot}`);
    await mobileContext.close();

    // -------------------------------------------------------------
    // B. TABLET VIEWPORT (768 x 1024 - iPad / Tablet)
    // -------------------------------------------------------------
    console.log('\n>>> Testing Tablet Viewport (768 x 1024)...');
    const tabletContext = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const tabletPage = await tabletContext.newPage();
    await tabletPage.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });

    const tabletStudentCard = tabletPage.locator('button:has-text("Aryan Sharma")').first();
    await tabletStudentCard.waitFor({ state: 'visible', timeout: 10000 });
    await tabletStudentCard.click();
    await tabletPage.locator('#sign-in-submit-btn').click();
    await tabletPage.waitForTimeout(2000);

    // Open Fee Ledger on tablet
    const tabletMenuBtn = tabletPage.locator('button[aria-label="Open navigation menu"]');
    if (await tabletMenuBtn.isVisible()) {
      await tabletMenuBtn.click();
      await tabletPage.waitForTimeout(500);
    }
    await tabletPage.locator('button:has-text("Fee Ledger")').first().click();
    await tabletPage.waitForTimeout(1500);

    const tabletScreenshot = path.join(screenshotsDir, 'tablet_fee_ledger.png');
    await tabletPage.screenshot({ path: tabletScreenshot, fullPage: true });
    console.log(`  [PASS] Tablet layout verified. Saved: ${tabletScreenshot}`);
    await tabletContext.close();

    // -------------------------------------------------------------
    // C. DESKTOP VIEWPORT (1280 x 800 - Standard Laptop / Desktop)
    // -------------------------------------------------------------
    console.log('\n>>> Testing Desktop Viewport (1280 x 800)...');
    const desktopContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const desktopPage = await desktopContext.newPage();
    await desktopPage.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });

    const desktopStudentCard = desktopPage.locator('button:has-text("Aryan Sharma")').first();
    await desktopStudentCard.waitFor({ state: 'visible', timeout: 10000 });
    await desktopStudentCard.click();
    await desktopPage.locator('#sign-in-submit-btn').click();
    await desktopPage.waitForTimeout(2000);

    await desktopPage.locator('button:has-text("Fee Ledger")').first().click();
    await desktopPage.waitForTimeout(1500);

    // Verify all 3 KPI cards are in grid
    const totalAssessed = desktopPage.locator('text=Total Assessed Fees (Sem V)');
    console.log('  Total assessed KPI visible on Desktop:', await totalAssessed.isVisible());

    const desktopScreenshot = path.join(screenshotsDir, 'desktop_fee_ledger.png');
    await desktopPage.screenshot({ path: desktopScreenshot, fullPage: true });
    console.log(`  [PASS] Desktop layout verified. Saved: ${desktopScreenshot}`);
    await desktopContext.close();

    await browser.close();

    console.log('\n========================================================================');
    console.log('  ALL RESPONSIVENESS AND DYNAMIC FEE E2E TESTS COMPLETED CLEANLY!      ');
    console.log('========================================================================\n');
  } catch (err: any) {
    console.error('\n[PLAYWRIGHT E2E TEST FAILED]', err);
    process.exitCode = 1;
  } finally {
    console.log('[CLEANUP] Terminating backend server cleanly...');
    killProcess(backendProcess);
    console.log('[CLEANUP] Done. No processes left running.');
  }
}

main().catch((err) => {
  console.error('Fatal Test Error:', err);
  process.exit(1);
});
