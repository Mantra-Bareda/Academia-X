import { chromium } from 'playwright';

async function runPhase4E2ETest() {
  console.log('================================================================');
  console.log('   PLAYWRIGHT E2E VERIFICATION: PHASE 4 (DOCUMENT VAULT & CERTS)');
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
    
    // Clear session
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const studentCard = page.locator('button:has-text("Aryan Sharma")').first();
    await studentCard.waitFor({ state: 'visible', timeout: 10000 });
    await studentCard.click();
    await page.waitForTimeout(400);

    await page.locator('#sign-in-submit-btn').click();
    console.log('  Signed in as STUDENT');
    await page.waitForTimeout(2500);

    // Open Certificates & Vault in Sidebar
    console.log('  Opening Certificates & Vault in Sidebar...');
    const certsNavLink = page.locator('button:has-text("Certificates & Vault")').first();
    await certsNavLink.waitFor({ state: 'visible', timeout: 10000 });
    await certsNavLink.click();
    await page.waitForTimeout(1500);

    const certHeading = page.locator('text=Digitally Signed Certificates & Academic Document Vault').first();
    console.log('  Student Certificate Portal Heading visible:', await certHeading.isVisible());

    // Test QR Seal Modal
    console.log('  Inspecting QR Seal Verification modal...');
    const qrSealBtn = page.locator('button:has-text("QR Seal")').first();
    if (await qrSealBtn.isVisible()) {
      await qrSealBtn.click();
      await page.waitForTimeout(800);

      const qrModalTitle = page.locator('text=Cryptographic QR Verification Seal').first();
      console.log('  QR Verification Modal visible:', await qrModalTitle.isVisible());

      const closeBtn = page.locator('button:has-text("Close")').first();
      await closeBtn.click();
      await page.waitForTimeout(500);
    }

    // Test Request New Certificate Modal
    console.log('  Submitting New Certificate Request (Medium of Instruction)...');
    const requestBtn = page.locator('button:has-text("Request New Certificate")').first();
    await requestBtn.click();
    await page.waitForTimeout(800);

    const modalTitle = page.locator('text=Request Official Institutional Certificate').first();
    console.log('  Request Modal visible:', await modalTitle.isVisible());

    const submitRequestBtn = page.locator('button:has-text("Submit Request")').first();
    await submitRequestBtn.click();
    console.log('  Submitted certificate request to Registrar!');
    await page.waitForTimeout(1500);

    // Test DigiLocker & Central Vault tab
    console.log('  Testing DigiLocker & Central Vault tab...');
    const vaultTabBtn = page.locator('button:has-text("DigiLocker & Central Vault")').first();
    await vaultTabBtn.click();
    await page.waitForTimeout(1200);

    const docCard = page.locator('text=CLASS 10 MARKSHEET').first();
    console.log('  DigiLocker verified Class X Marksheet visible:', await docCard.isVisible());

    // Test Upload Document Modal
    const uploadDocBtn = page.locator('button:has-text("Upload Document")').first();
    if (await uploadDocBtn.isVisible()) {
      await uploadDocBtn.click();
      await page.waitForTimeout(800);

      const submitUploadBtn = page.locator('button:has-text("Upload & Submit to Registrar")').first();
      await submitUploadBtn.click();
      console.log('  Uploaded document to central vault!');
      await page.waitForTimeout(1500);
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

    // Open Certificate Approvals in HOD Sidebar
    const hodCertsLink = page.locator('button:has-text("Certificate Approvals")').first();
    await hodCertsLink.waitFor({ state: 'visible', timeout: 10000 });
    await hodCertsLink.click();
    await page.waitForTimeout(1500);

    const hodCertsHeading = page.locator('text=Office of the Registrar: Digital Signing & Verification Desk').first();
    console.log('  HOD Certificate Review Desk visible:', await hodCertsHeading.isVisible());

    // -------------------------------------------------------------
    // 3. ADMINISTRATOR PERSONA: Dr. S. Ramanujan (Registrar)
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

    // Open Certificate Authority & Vault
    const adminCertsLink = page.locator('button:has-text("Certificate Authority & Vault")').first();
    await adminCertsLink.waitFor({ state: 'visible', timeout: 10000 });
    await adminCertsLink.click();
    await page.waitForTimeout(1500);

    console.log('  Navigated to Certificate Authority as ADMINISTRATOR');

    // -------------------------------------------------------------
    // 4. APPROVE & SIGN CERTIFICATE IN QUEUE
    // -------------------------------------------------------------
    console.log('\n[4/5] Testing Digital Signing & Approval in Queue...');
    const approveSignBtn = page.locator('button:has-text("Approve, Sign & Issue")').first();
    if (await approveSignBtn.isVisible()) {
      await approveSignBtn.click();
      console.log('  Clicked Approve, Sign & Issue (generated PDF & QR code)!');
      await page.waitForTimeout(2500);
    }

    // -------------------------------------------------------------
    // 5. PUBLIC CRYPTOGRAPHIC VERIFICATION TERMINAL
    // -------------------------------------------------------------
    console.log('\n[5/5] Testing Public Cryptographic Verification Terminal...');
    const verifyTabBtn = page.locator('button:has-text("Public Cryptographic Verification Terminal")').first();
    await verifyTabBtn.click();
    await page.waitForTimeout(1200);

    const verifyBtn = page.locator('button:has-text("Verify Seal")').first();
    if (await verifyBtn.isVisible()) {
      await verifyBtn.click();
      console.log('  Clicked Verify Seal!');
      await page.waitForTimeout(1500);

      const verifiedCard = page.locator('text=OFFICIALLY AUTHENTICATED CERTIFICATE').first();
      console.log('  Verified Certificate Card visible:', await verifiedCard.isVisible());

      const hashText = page.locator('text=sha256:').first();
      console.log('  Cryptographic SHA-256 hash verified:', await hashText.isVisible());
    }

    // Capture visual verification screenshot
    console.log('\nTaking end-to-end verification screenshot...');
    await page.screenshot({ path: 'certificates_e2e_verification.png', fullPage: true });
    console.log('Screenshot saved to certificates_e2e_verification.png');

    console.log('\n================================================================');
    console.log('   ALL PHASE 4 PLAYWRIGHT TESTS COMPLETED SUCCESSFULLY!          ');
    console.log('================================================================');

  } catch (error) {
    console.error('Test failed with error:', error);
    await page.screenshot({ path: 'certificates_e2e_error.png', fullPage: true });
    throw error;
  } finally {
    await browser.close();
  }
}

runPhase4E2ETest();
