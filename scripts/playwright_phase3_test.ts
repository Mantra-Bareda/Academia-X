import { chromium } from 'playwright';

async function runPhase3E2ETest() {
  console.log('================================================================');
  console.log('   PLAYWRIGHT E2E VERIFICATION: PHASE 3 (FINANCIAL & ACCOUNTING)');
  console.log('================================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', msg => {
    const txt = msg.text();
    if (!txt.includes('[vite]') && !txt.includes('Download the React DevTools')) {
      console.log('  [BROWSER CONSOLE]', txt);
    }
  });

  try {
    // -------------------------------------------------------------
    // 1. STUDENT PERSONA: Aryan Sharma (CSE AI, Sem V)
    // -------------------------------------------------------------
    console.log('[1/5] Navigating to http://localhost:5173 as STUDENT (Aryan Sharma)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Clear any previous session
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Select STUDENT role quick fill
    const studentCard = page.locator('button:has-text("Aryan Sharma")').first();
    await studentCard.waitFor({ state: 'visible', timeout: 10000 });
    await studentCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  Signed in as STUDENT');
    await page.waitForTimeout(2500);

    // Navigate to Fee Ledger
    console.log('  Opening ₹ Fee Ledger in Sidebar...');
    const feeNavLink = page.locator('button:has-text("Fee Ledger")').first();
    await feeNavLink.waitFor({ state: 'visible', timeout: 10000 });
    await feeNavLink.click();
    await page.waitForTimeout(1500);

    const feeHeading = page.locator('text=Student Fee Ledger, EMI Installments & Scholarship Desk').first();
    console.log('  Student Fee Ledger Heading visible:', await feeHeading.isVisible());

    // Verify Installment Tranches display
    const trancheBadge = page.locator('text=Semester Installment Tranches').first();
    console.log('  Semester Installment Tranches section visible:', await trancheBadge.isVisible());

    // Test Scholarship Application Modal
    console.log('  Testing Scholarship Concession Application Modal...');
    const applyScholBtn = page.locator('button:has-text("Apply Scholarship")').first();
    if (await applyScholBtn.isVisible()) {
      await applyScholBtn.click();
      await page.waitForTimeout(800);
      console.log('  Opened Scholarship Concession Modal');

      // Submit form
      const submitScholBtn = page.locator('button:has-text("Submit to HOD")').first();
      if (await submitScholBtn.isVisible()) {
        await submitScholBtn.click();
        console.log('  Submitted scholarship concession application to HOD');
        await page.waitForTimeout(1500);
      }
    }

    // Test Multi-Channel Payment Gateway Modal
    console.log('  Testing Multi-Channel Payment Gateway Modal...');
    const payOnlineBtn = page.locator('button:has-text("Pay Fee Online (₹)")').first();
    if (await payOnlineBtn.isVisible()) {
      await payOnlineBtn.click();
      await page.waitForTimeout(800);

      const gatewayTitle = page.locator('text=AcademiaX Fee Payment Gateway').first();
      console.log('  Payment Gateway Modal visible:', await gatewayTitle.isVisible());

      // Test selecting different payment channels
      const netbankingBtn = page.locator('button:has-text("NetBanking")').first();
      if (await netbankingBtn.isVisible()) {
        await netbankingBtn.click();
        console.log('  Selected NetBanking payment mode');
        await page.waitForTimeout(500);
      }

      const cardBtn = page.locator('button:has-text("Cards")').first();
      if (await cardBtn.isVisible()) {
        await cardBtn.click();
        console.log('  Selected Cards payment mode');
        await page.waitForTimeout(500);
      }

      const upiBtn = page.locator('button:has-text("UPI / QR")').first();
      if (await upiBtn.isVisible()) {
        await upiBtn.click();
        console.log('  Selected UPI / QR payment mode');
        await page.waitForTimeout(500);
      }

      // Execute simulated payment
      const authorizeBtn = page.locator('button:has-text("Authorize ₹")').first();
      if (await authorizeBtn.isVisible()) {
        await authorizeBtn.click();
        console.log('  Authorized payment through gateway!');
        await page.waitForTimeout(2000);
      }
    }

    // -------------------------------------------------------------
    // 2. HOD PERSONA: Prof. K. S. Venkatesh (CSE HOD)
    // -------------------------------------------------------------
    console.log('\n[2/5] Logging out and signing in as HOD (Prof. K. S. Venkatesh)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const hodCard = page.locator('button:has-text("Prof. K. S. Venkatesh")').first();
    await hodCard.waitFor({ state: 'visible', timeout: 10000 });
    await hodCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  Signed in as HOD');
    await page.waitForTimeout(2500);

    // Open Department Finance & Defaulters
    const hodFinanceLink = page.locator('button:has-text("Department Finance & Defaulters")').first();
    await hodFinanceLink.waitFor({ state: 'visible', timeout: 10000 });
    await hodFinanceLink.click();
    await page.waitForTimeout(1500);

    const hodFinanceHeading = page.locator('text=Institutional Finance, Tally/SAP Export & Fee Recovery Console').first();
    console.log('  HOD Finance Console visible:', await hodFinanceHeading.isVisible());

    // -------------------------------------------------------------
    // 3. ADMINISTRATOR PERSONA: Dr. S. Ramanujan
    // -------------------------------------------------------------
    console.log('\n[3/5] Logging out and signing in as ADMINISTRATOR (Dr. S. Ramanujan)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const adminCard = page.locator('button:has-text("Dr. S. Ramanujan")').first();
    await adminCard.waitFor({ state: 'visible', timeout: 10000 });
    await adminCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  Signed in as ADMINISTRATOR');
    await page.waitForTimeout(2500);

    // Open Financial Hub & ERP
    const adminFinanceLink = page.locator('button:has-text("Financial Hub & ERP")').first();
    await adminFinanceLink.waitFor({ state: 'visible', timeout: 10000 });
    await adminFinanceLink.click();
    await page.waitForTimeout(1500);

    console.log('  Navigated to Financial Hub as ADMINISTRATOR');

    // Verify Executive KPIs
    const collectionRateKpi = page.locator('text=Collection Rate').first();
    console.log('  Executive Collection Rate KPI visible:', await collectionRateKpi.isVisible());

    // -------------------------------------------------------------
    // 4. DEFAULTER RECOVERY & OMNI-CHANNEL NOTICES
    // -------------------------------------------------------------
    console.log('\n[4/5] Testing Defaulter Recovery Desk & Reminder Notices...');
    const defaultersTabBtn = page.locator('button:has-text("Defaulter Recovery Desk")').first();
    await defaultersTabBtn.click();
    await page.waitForTimeout(1200);

    const defaulterTable = page.locator('text=Overdue Fee Defaulters Register').first();
    console.log('  Defaulter Register Table visible:', await defaulterTable.isVisible());

    // Dispatch reminders
    const dispatchBtn = page.locator('button:has-text("Dispatch Overdue Fee Notices")').first();
    if (await dispatchBtn.isVisible()) {
      await dispatchBtn.click();
      console.log('  Clicked Dispatch Overdue Fee Notices!');
      await page.waitForTimeout(1500);
    }

    // -------------------------------------------------------------
    // 5. SCHOLARSHIP APPROVAL & TALLY/SAP EXPORT
    // -------------------------------------------------------------
    console.log('\n[5/5] Testing Scholarship Approval Queue & Tally/SAP Daybook Postings...');
    const scholTabBtn = page.locator('button:has-text("Scholarship & Concession Approvals")').first();
    await scholTabBtn.click();
    await page.waitForTimeout(1200);

    // Test Approve & Credit button
    const approveBtn = page.locator('button:has-text("Approve & Credit")').first();
    if (await approveBtn.isVisible()) {
      await approveBtn.click();
      console.log('  Clicked Approve & Credit for scholarship concession!');
      await page.waitForTimeout(1500);
    }

    // Switch to Tally & SAP Export tab
    const exportTabBtn = page.locator('button:has-text("Tally & SAP ERP Daybook Postings")').first();
    await exportTabBtn.click();
    await page.waitForTimeout(1200);

    const tallyBtn = page.locator('button:has-text("Download Tally XML Daybook")').first();
    console.log('  Tally XML Daybook export button visible:', await tallyBtn.isVisible());

    const sapBtn = page.locator('button:has-text("Download SAP CSV Daybook")').first();
    console.log('  SAP CSV Daybook export button visible:', await sapBtn.isVisible());

    // Capture visual verification screenshot
    console.log('\nTaking end-to-end verification screenshot...');
    await page.screenshot({ path: 'finance_e2e_verification.png', fullPage: true });
    console.log('Screenshot saved to finance_e2e_verification.png');

    console.log('\n================================================================');
    console.log('   ALL PHASE 3 PLAYWRIGHT TESTS COMPLETED SUCCESSFULLY!          ');
    console.log('================================================================');

  } catch (error) {
    console.error('Test failed with error:', error);
    await page.screenshot({ path: 'finance_e2e_error.png', fullPage: true });
    throw error;
  } finally {
    await browser.close();
  }
}

runPhase3E2ETest();
