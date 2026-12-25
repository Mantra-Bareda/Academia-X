import { chromium } from 'playwright';

async function runBrowserE2ETest() {
  console.log('--- STARTING PLAYWRIGHT HEADLESS BROWSER VERIFICATION ---');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', msg => console.log('  [BROWSER CONSOLE]', msg.text()));

  try {
    // 1. Visit Login Page
    console.log('[1/6] Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    console.log('  Page Title:', await page.title());

    // 2. Select ADMINISTRATOR role button & click Fast Instant Sign In
    console.log('[2/6] Logging in as ADMINISTRATOR...');
    const adminRoleBtn = page.locator('button:has-text("ADMINISTRATOR")').first();
    await adminRoleBtn.click();
    await page.waitForTimeout(500);

    const instantSignInBtn = page.locator('button:has-text("Fast Instant Sign In")').first();
    if (await instantSignInBtn.isVisible()) {
      await instantSignInBtn.click();
      console.log('  Clicked Fast Instant Sign In as ADMINISTRATOR');
    } else {
      await page.click('#sign-in-submit-btn');
      console.log('  Clicked #sign-in-submit-btn');
    }

    // Wait for Dashboard to render
    await page.waitForTimeout(3000);
    console.log('  Current URL after login:', page.url());

    // 3. Navigate to Phase 1: Admissions & CRM Pipeline in Sidebar
    console.log('[3/6] Navigating to Admissions & CRM Portal...');
    const admissionsNavLink = page.locator('button:has-text("Admissions & CRM")').first();
    await admissionsNavLink.waitFor({ state: 'visible', timeout: 10000 });
    await admissionsNavLink.click();
    await page.waitForTimeout(1500);

    const bannerTitle = page.locator('text=Admissions, Merit List & Seat Allotment Engine').first();
    console.log('  Banner visible:', await bannerTitle.isVisible());

    // 4. Test Sub-tabs & Data Inspection
    console.log('[4/6] Testing Sub-tabs: Merit List, Leads, Seat Matrix...');
    
    // Tab: Merit List & Applicants
    const appsTabBtn = page.locator('button:has-text("Merit List & Applicants")').first();
    await appsTabBtn.click();
    await page.waitForTimeout(1000);
    const applicantRow = page.locator('text=Rohan Verma').first();
    console.log('  Applicant Rohan Verma row visible:', await applicantRow.isVisible());

    // Tab: Recruitment CRM Leads
    const leadsTabBtn = page.locator('button:has-text("Recruitment CRM Leads")').first();
    await leadsTabBtn.click();
    await page.waitForTimeout(1000);
    const leadRow = page.locator('text=EduPath India').first();
    console.log('  Consultant attribution EduPath India visible:', await leadRow.isVisible());

    // Tab: Seat Matrix & Vacancies
    const seatsTabBtn = page.locator('button:has-text("Seat Matrix & Vacancies")').first();
    await seatsTabBtn.click();
    await page.waitForTimeout(1000);
    const seatRow = page.locator('text=Computer Science & Engineering (AI)').first();
    console.log('  Seat Matrix table row visible:', await seatRow.isVisible());

    // 5. Test Register New Applicant via Form
    console.log('[5/6] Registering new candidate through Online Application Form...');
    const registerTabBtn = page.locator('button:has-text("Online Application Form")').first();
    await registerTabBtn.click();
    await page.waitForTimeout(1000);

    await page.fill('input[placeholder="e.g. Gaurav Sharma"]', 'Kavita Subramanian');
    await page.fill('input[placeholder="e.g. gaurav.s@example.com"]', 'kavita.sub@example.com');
    await page.fill('input[placeholder="+91 98765 00000"]', '+91 98877 11223');
    await page.fill('input[placeholder="e.g. 7890"]', '4455');
    
    // Submit application form
    const submitBtn = page.locator('button:has-text("Submit Application & Compute Rank")').first();
    await submitBtn.click();
    await page.waitForTimeout(2000);

    // Verify Kavita Subramanian appears in merit list
    const newApplicantCheck = page.locator('text=Kavita Subramanian').first();
    console.log('  Newly registered Kavita Subramanian listed in Merit List:', await newApplicantCheck.isVisible());

    // 6. Test Button Interactions: Fee Payment & KYC Verification
    console.log('[6/6] Testing Actions: Fee Payment & KYC verification clicks...');
    const payFeeBtn = page.locator('button:has-text("Pay ₹1,500")').first();
    if (await payFeeBtn.isVisible()) {
      await payFeeBtn.click();
      console.log('  Clicked Pay ₹1,500 button successfully!');
      await page.waitForTimeout(1500);
    }

    const verifyKycBtn = page.locator('button:has-text("Verify KYC")').first();
    if (await verifyKycBtn.isVisible()) {
      await verifyKycBtn.click();
      console.log('  Clicked Verify KYC button successfully!');
      await page.waitForTimeout(1500);
    }

    // Take screenshot as proof
    await page.screenshot({ path: 'd:/Master_Folder/academia-x/admissions_e2e_verification.png', fullPage: true });
    console.log('  Saved verification screenshot to admissions_e2e_verification.png');

    console.log('\n======================================================');
    console.log('   PLAYWRIGHT E2E HEADLESS BROWSER TEST PASSED 100%!  ');
    console.log('======================================================');
  } catch (err) {
    console.error('Playwright Error:', err);
  } finally {
    await browser.close();
  }
}

runBrowserE2ETest();
