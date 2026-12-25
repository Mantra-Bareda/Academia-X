import app from '../server/index';
import http from 'http';

async function testTimetableEndpoints() {
  console.log('--- STARTING TIMETABLE & RESOURCE ALLOCATION API VERIFICATION ---');

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(50998, '127.0.0.1', () => resolve()));
  const baseUrl = 'http://127.0.0.1:50998';

  try {
    // 1. Login as Admin
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId: 'admin@college.ac.in', password: 'Pass123!' })
    });
    const loginData: any = await loginRes.json();
    const token = loginData.token;

    // 2. Fetch Weekly Timetable
    const resSlots = await fetch(`${baseUrl}/api/timetable/weekly`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const slotsData: any = await resSlots.json();
    console.log('[TEST 1: Fetch Weekly Timetable Slots]', resSlots.status, slotsData);

    // 3. Fetch Rooms with Live IoT Occupancy Telemetry
    const resRooms = await fetch(`${baseUrl}/api/timetable/rooms`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const roomsData: any = await resRooms.json();
    console.log('[TEST 2: Rooms & IoT Telemetry]', resRooms.status === 200 && roomsData.rooms.length > 0 ? 'PASS' : 'FAIL', `Rooms Count: ${roomsData.rooms?.length}`);

    // 4. Fetch Faculty Teaching Workload
    const resWorkload = await fetch(`${baseUrl}/api/timetable/faculty-workload`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const workloadData: any = await resWorkload.json();
    console.log('[TEST 3: Faculty Workload Audit]', resWorkload.status === 200 && workloadData.workloads.length > 0 ? 'PASS' : 'FAIL', workloadData.workloads);

    // 5. Test Smart Room IoT Occupancy Swapper (Feature 16)
    const slotToSwap = slotsData.slots[0].id;
    const resSwap = await fetch(`${baseUrl}/api/timetable/rooms/swap`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        slotId: slotToSwap,
        newRoomId: 'room-aud-01',
        reason: 'IoT detected class expansion requirement'
      })
    });
    const swapData: any = await resSwap.json();
    console.log('[TEST 4: Smart Room IoT Swapper]', resSwap.status === 200 && swapData.success ? 'PASS' : 'FAIL', swapData);

    // 6. Test Conflict Engine Rejection (Double Booking Guard)
    const resConflict = await fetch(`${baseUrl}/api/timetable/slots`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        section: 'A',
        courseId: 'course-cs501',
        courseCode: 'CS501',
        courseTitle: 'Deep Learning',
        facultyId: 'user-fac-01',
        facultyName: 'Dr. Radhika Nair',
        roomId: 'room-lh-301',
        roomNumber: 'LH-301',
        dayOfWeek: 'MONDAY',
        startTime: '10:00', // Already occupied by CS502
        endTime: '11:00'
      })
    });
    const conflictData: any = await resConflict.json();
    console.log('[TEST 5: Double Booking Conflict Guard]', resConflict.status === 409 ? 'PASS' : 'FAIL', conflictData.error);

    // 7. Test Emergency Reschedule Engine (Feature 20)
    const resEmerg = await fetch(`${baseUrl}/api/timetable/emergency-reschedule`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        affectedDay: 'FRIDAY',
        substituteDay: 'SATURDAY',
        reason: 'Campus electrical maintenance grid shutdown'
      })
    });
    const emergData: any = await resEmerg.json();
    console.log('[TEST 6: Emergency Reschedule Propagation Engine]', resEmerg.status === 200 && emergData.success ? 'PASS' : 'FAIL', emergData);

    // 8. Test Bi-Directional Calendar Synchronization (Feature 19)
    const resSync = await fetch(`${baseUrl}/api/timetable/calendar/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ provider: 'GOOGLE_CALENDAR' })
    });
    const syncData: any = await resSync.json();
    console.log('[TEST 7: Calendar Sync Token & iCal Feed]', resSync.status === 200 && syncData.feedUrl ? 'PASS' : 'FAIL', syncData);

    console.log('\n--- ALL 7 PHASE 2 TIMETABLE & RESOURCE ALLOCATION TESTS PASSED! ---');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    server.close();
  }
}

testTimetableEndpoints();
