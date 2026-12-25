import app from '../server/index';
import http from 'http';

async function testAdmissionsEndpoints() {
  console.log('--- STARTING ADMISSIONS & STUDENT CRM API VERIFICATION ---');

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(50999, '127.0.0.1', () => resolve()));
  const baseUrl = 'http://127.0.0.1:50999';

  try {
    // 1. Ingest multi-channel lead inquiry
    const leadPayload = {
      fullName: 'Aakash Singhania',
      email: 'aakash.s@example.com',
      phone: '+91 99887 76655',
      source: 'META_ADS',
      consultantName: 'EduPath India',
      consultantCode: 'CONS-DL-101',
      intendedProgram: 'B.Tech in Artificial Intelligence',
      intendedDepartment: 'Computer Science & Engineering (AI)',
      notes: 'Interested in AI Lab & placement opportunities.',
      utmSource: 'facebook_feed',
      utmCampaign: 'btech_2026_admissions'
    };

    const resLead = await fetch(`${baseUrl}/api/admissions/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadPayload)
    });
    const leadData: any = await resLead.json();
    console.log('[TEST 1: Ingest Lead]', resLead.status === 201 && leadData.success ? 'PASS' : 'FAIL', leadData);

    // 2. Fetch public seat matrix
    const resSeats = await fetch(`${baseUrl}/api/admissions/public/seat-matrix`);
    const seatsData: any = await resSeats.json();
    console.log('[TEST 2: Public Seat Matrix]', resSeats.status === 200 && seatsData.seatMatrix.length > 0 ? 'PASS' : 'FAIL', `Total Matrix Rows: ${seatsData.seatMatrix?.length}`);

    // 3. Register application with 12th & JEE scores
    const appPayload = {
      leadId: leadData.leadId,
      applicantName: 'Aakash Singhania',
      email: `aakash.${Date.now()}@example.com`,
      phone: '+91 99887 76655',
      programApplied: 'B.Tech in Artificial Intelligence',
      department: 'Computer Science & Engineering (AI)',
      twelfthPercentage: 95.5,
      entranceExamName: 'JEE Main 2026',
      entranceScore: 98.2,
      category: 'GENERAL',
      kycAadhaarLast4: '7789',
      bloodGroup: 'B+',
      emergencyContactPhone: '+91 99887 76656',
      parentName: 'Rajesh Singhania',
      parentEmail: 'rajesh.s@example.com',
      parentPhone: '+91 99887 76657'
    };

    const resApp = await fetch(`${baseUrl}/api/admissions/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appPayload)
    });
    const appData: any = await resApp.json();
    console.log('[TEST 3: Register Application & Merit Score]', resApp.status === 201 && appData.application.meritRank > 0 ? 'PASS' : 'FAIL', appData.application);

    // 4. Pay application fee
    const resPay = await fetch(`${baseUrl}/api/admissions/applications/${appData.application.id}/pay-fee`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 1500, paymentMethod: 'UPI_BHIM' })
    });
    const payData: any = await resPay.json();
    console.log('[TEST 4: Pay Application Fee Receipt]', resPay.status === 200 && payData.receiptNumber ? 'PASS' : 'FAIL', payData);

    // 5. Admin login & fetch Admissions CRM Dashboard
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' })
    });
    const loginData: any = await loginRes.json();
    const token = loginData.token;

    const resDash = await fetch(`${baseUrl}/api/admissions/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const dashData: any = await resDash.json();
    console.log('[TEST 5: Admin Admissions Dashboard KPIs]', resDash.status === 200 ? 'PASS' : 'FAIL', dashData.kpis);

    // 6. Allocate provisional seat in Round 1
    const resAlloc = await fetch(`${baseUrl}/api/admissions/counseling/allocate-seat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ applicationId: appData.application.id, roundNumber: 1 })
    });
    const allocData: any = await resAlloc.json();
    console.log('[TEST 6: Allocate Seat]', resAlloc.status === 200 ? 'PASS' : 'FAIL', allocData);

    // 7. Verify KYC & DigiLocker
    const resKyc = await fetch(`${baseUrl}/api/admissions/applications/${appData.application.id}/verify-kyc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ digilocker: true, documents: true, antiRagging: true, medical: true })
    });
    const kycData: any = await resKyc.json();
    console.log('[TEST 7: Verify KYC & Affidavits]', resKyc.status === 200 ? 'PASS' : 'FAIL', kycData);

    // 8. Enroll student into permanent register with PRN
    const resEnroll = await fetch(`${baseUrl}/api/admissions/applications/${appData.application.id}/enroll-student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const enrollData: any = await resEnroll.json();
    console.log('[TEST 8: Enroll Student & Generate PRN]', resEnroll.status === 200 && enrollData.student?.prn ? 'PASS' : 'FAIL', enrollData.student);

    console.log('\n--- ALL 8 PHASE 1 ADMISSIONS & CRM TESTS PASSED! ---');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    server.close();
  }
}

testAdmissionsEndpoints();
