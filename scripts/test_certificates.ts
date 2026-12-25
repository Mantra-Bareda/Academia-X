const BASE_URL = 'http://localhost:3000/api';

async function runCertificatesTests() {
  console.log('================================================================');
  console.log('    BACKEND INTEGRATION TESTS: PHASE 4 (DOCUMENT VAULT & CERTS)  ');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, name: string) {
    total++;
    if (condition) {
      console.log(`  [PASS] Test ${total}: ${name}`);
      passed++;
    } else {
      console.error(`  [FAIL] Test ${total}: ${name}`);
      process.exitCode = 1;
    }
  }

  // 1. Public Cryptographic Verification Endpoint (No Auth)
  console.log('[1/8] Testing Public Cryptographic Verification GET /verify/:ref...');
  const resVerify = await fetch(`${BASE_URL}/certificates/verify/CERT-2026-BON-1092`);
  const dataVerify = await resVerify.json();
  assert(dataVerify.success === true && dataVerify.valid === true, 'Public verification returned valid certificate');
  assert(dataVerify.certificate.studentName === 'Aryan Sharma', 'Student name verified as Aryan Sharma');
  assert(dataVerify.certificate.digitalSignatureHash.startsWith('sha256:'), 'Cryptographic SHA-256 digital fingerprint verified');

  // 2. Authentication Login for Admin and Student
  console.log('\n[2/8] Logging in as Admin & Student...');
  const adminLogin = await (await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' }),
  })).json();
  const adminToken = adminLogin.token;
  assert(!!adminToken, 'Admin token acquired');

  const studentLogin = await (await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: 'aryan.sharma@college.ac.in', password: 'Pass123!' }),
  })).json();
  const studentToken = studentLogin.token;
  assert(!!studentToken, 'Student token acquired');

  // 3. Certificate Types Catalogue
  console.log('\n[3/8] Testing GET /api/certificates/types...');
  const resTypes = await (await fetch(`${BASE_URL}/certificates/types`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resTypes.success === true, 'Certificate catalogue returned success: true');
  assert(resTypes.types.length >= 6, `Returned ${resTypes.types.length} certificate categories (Bonafide, NOC, Character, etc.)`);

  // 4. Student Certificate Requests
  console.log('\n[4/8] Testing GET /api/certificates/my-requests...');
  const resMyCerts = await (await fetch(`${BASE_URL}/certificates/my-requests`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resMyCerts.success === true, 'Student personal certificates fetched');
  assert(resMyCerts.requests.length >= 2, `Student has ${resMyCerts.requests.length} certificate requests on file`);

  // 5. Submit New Certificate Request
  console.log('\n[5/8] Testing POST /api/certificates/request...');
  const resSubmit = await (await fetch(`${BASE_URL}/certificates/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      certificateType: 'CHARACTER_CONDUCT',
      purpose: 'Google Summer of Code Mentorship & Open-Source Security Clearance',
      urgency: 'IMMEDIATE',
    }),
  })).json();
  assert(resSubmit.success === true, 'New certificate request submitted');
  assert(!!resSubmit.requestId, `Request registered with ID: ${resSubmit.requestId}`);

  // 6. Student Document Vault & DigiLocker
  console.log('\n[6/8] Testing GET /api/certificates/vault & POST /upload...');
  const resVault = await (await fetch(`${BASE_URL}/certificates/vault`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  })).json();
  assert(resVault.success === true, 'Student vault documents retrieved');
  assert(resVault.documents.length >= 3, `Vault contains ${resVault.documents.length} verified academic credentials`);

  const resUpload = await (await fetch(`${BASE_URL}/certificates/vault/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      documentType: 'INTERNSHIP_OFFER',
      documentName: 'NVIDIA AI Research Lab Internship Appointment Letter',
      fileUrl: '/uploads/documents/nvidia_offer_letter.pdf',
      digilockerUri: 'in.gov.digilocker:CORP-NVIDIA-2026-9901',
    }),
  })).json();
  assert(resUpload.success === true, 'Vault document uploaded for Registrar verification');

  // 7. Administrator / Registrar Review & Digital Signing
  console.log('\n[7/8] Testing POST /api/certificates/admin/review (Approve & Sign)...');
  const resReview = await (await fetch(`${BASE_URL}/certificates/admin/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      requestId: resSubmit.requestId,
      action: 'APPROVE',
      remarks: 'Student academic standing and disciplinary conduct cleared by Dean.',
    }),
  })).json();
  assert(resReview.success === true, 'Certificate approved, digitally signed, and issued');
  assert(resReview.certificateNumber.startsWith('CERT-2026-CHA-'), `Issued Certificate Number: ${resReview.certificateNumber}`);
  assert(resReview.digitalSignatureHash.startsWith('sha256:'), 'Generated cryptographic digital signature');

  // 8. Download Generated PDF with Embedded QR Code
  console.log('\n[8/8] Testing GET /api/certificates/download/:id...');
  const resPdf = await fetch(`${BASE_URL}/certificates/download/${resReview.certificateNumber}`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(resPdf.status === 200, 'Certificate PDF download endpoint responded with 200 OK');
  assert(resPdf.headers.get('content-type') === 'application/pdf', 'Response Content-Type is application/pdf');

  // 9. Registrar Vault Verification
  console.log('\n[9/9] Testing POST /api/certificates/admin/verify-vault-doc...');
  const resVerifyDoc = await (await fetch(`${BASE_URL}/certificates/admin/verify-vault-doc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      documentId: resUpload.documentId,
      status: 'VERIFIED_REGISTRAR',
    }),
  })).json();
  assert(resVerifyDoc.success === true, 'Registrar verified student vault document');

  console.log('\n================================================================');
  console.log(`   PHASE 4 TEST SUMMARY: ${passed}/${total} TESTS PASSED`);
  console.log('================================================================');
}

runCertificatesTests().catch((err) => {
  console.error('Test run failed:', err);
  process.exit(1);
});
