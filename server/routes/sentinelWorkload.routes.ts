import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import crypto from 'crypto';

const router = Router();
router.use(authenticateJwt);

// ============================================================================
// 1. DATABASE SCHEMA INITIALIZATION & MOCK SEEDING
// ============================================================================

export function initSentinelWorkloadTables() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS sentinel_event_logs (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      student_id TEXT NOT NULL,
      source_channel TEXT NOT NULL CHECK(source_channel IN ('LMS_LOGIN', 'DINING_SWIPE', 'LIBRARY_ACCESS', 'FEE_PAYMENT', 'ATTENDANCE')),
      event_timestamp TEXT NOT NULL,
      metadata TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sentinel_student_risk_profiles (
      student_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      composite_risk_score REAL NOT NULL DEFAULT 0.0 CHECK(composite_risk_score BETWEEN 0.0 AND 100.0),
      dining_anomalies_score REAL NOT NULL DEFAULT 0.0,
      lms_decay_score REAL NOT NULL DEFAULT 0.0,
      fee_friction_score REAL NOT NULL DEFAULT 0.0,
      attendance_drop_score REAL NOT NULL DEFAULT 0.0,
      status TEXT NOT NULL CHECK(status IN ('HEALTHY', 'MONITORING', 'ELEVATED_RISK', 'CRITICAL_INTERVENTION')),
      primary_drivers TEXT,
      assigned_advisor_id TEXT,
      last_evaluated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (assigned_advisor_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS sentinel_interventions (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      student_id TEXT NOT NULL,
      advisor_id TEXT NOT NULL,
      intervention_type TEXT NOT NULL CHECK(intervention_type IN ('ACADEMIC_TUTORING', 'WELLNESS_CHECK', 'FINANCIAL_AID_REFERRAL', 'HOSTEL_WARDEN_FOLLOWUP', 'MEAL_INSECURITY_RELIEF')),
      notes TEXT NOT NULL,
      follow_up_date TEXT,
      status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (advisor_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS faculty_workload_ledger (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      faculty_id TEXT NOT NULL,
      term_id TEXT NOT NULL,
      activity_category TEXT NOT NULL CHECK(activity_category IN ('DIRECT_TEACHING', 'LAB_SUPERVISION', 'GRADING_COGNITIVE', 'COMMITTEE_SERVICE', 'RESEARCH_SPONSORED')),
      description TEXT NOT NULL,
      hours_per_week REAL NOT NULL,
      weight_factor REAL NOT NULL DEFAULT 1.0,
      verified_by_hod INTEGER NOT NULL DEFAULT 0 CHECK(verified_by_hod IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS faculty_dossier_milestones (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      faculty_id TEXT NOT NULL,
      milestone_type TEXT NOT NULL CHECK(milestone_type IN ('PUB_SCOPUS', 'PATENT', 'PHD_GUIDED', 'TEACHING_INDEX', 'GRANT_SANCTIONED')),
      title TEXT NOT NULL,
      points_awarded REAL NOT NULL,
      audit_ref TEXT,
      awarded_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sentinel_student_channel ON sentinel_event_logs(student_id, source_channel, event_timestamp);
    CREATE INDEX IF NOT EXISTS idx_sentinel_risk_status ON sentinel_student_risk_profiles(status, composite_risk_score);
    CREATE INDEX IF NOT EXISTS idx_sentinel_interventions_stu ON sentinel_interventions(student_id);
    CREATE INDEX IF NOT EXISTS idx_workload_fac ON faculty_workload_ledger(faculty_id, term_id);
    CREATE INDEX IF NOT EXISTS idx_dossier_fac ON faculty_dossier_milestones(faculty_id);
  `);

  // Seed baseline data if empty
  const eventsCount = db.prepare('SELECT COUNT(*) as count FROM sentinel_event_logs').get() as { count: number };
  if (eventsCount.count === 0) {
    seedBaselineSentinelData(db);
  }

  const workloadCount = db.prepare('SELECT COUNT(*) as count FROM faculty_workload_ledger').get() as { count: number };
  if (workloadCount.count === 0) {
    seedBaselineWorkloadData(db);
  }
}

function seedBaselineSentinelData(db: any) {
  const now = new Date();
  const daysAgo = (d: number, hoursOffset: number = 0) => {
    const t = new Date(now.getTime() - (d * 86400000) - (hoursOffset * 3600000));
    return t.toISOString();
  };

  // Aryan Sharma (user-stu-01): Exemplary, healthy telemetry
  const stu1Events = [
    { channel: 'LMS_LOGIN', time: daysAgo(0, 2), meta: { ip: '10.0.4.15', sessionMin: 45, course: 'Distributed Systems' } },
    { channel: 'LMS_LOGIN', time: daysAgo(1, 4), meta: { ip: '10.0.4.15', sessionMin: 60, course: 'AI Algorithms' } },
    { channel: 'DINING_SWIPE', time: daysAgo(0, 1), meta: { meal: 'LUNCH', messHall: 'Block-A Central Mess' } },
    { channel: 'DINING_SWIPE', time: daysAgo(0, 6), meta: { meal: 'BREAKFAST', messHall: 'Block-A Central Mess' } },
    { channel: 'DINING_SWIPE', time: daysAgo(1, 1), meta: { meal: 'LUNCH', messHall: 'Block-A Central Mess' } },
    { channel: 'DINING_SWIPE', time: daysAgo(1, 6), meta: { meal: 'BREAKFAST', messHall: 'Block-A Central Mess' } },
    { channel: 'LIBRARY_ACCESS', time: daysAgo(2, 3), meta: { turnstile: 'Main Reading Room Gate 1' } },
    { channel: 'ATTENDANCE', time: daysAgo(0, 5), meta: { courseId: 'course-cs501', status: 'PRESENT' } },
    { channel: 'FEE_PAYMENT', time: daysAgo(25, 0), meta: { amount: 45000, receipt: 'FEE-2025-A891', status: 'CLEARED' } },
  ];

  const insertEvent = db.prepare(`
    INSERT INTO sentinel_event_logs (id, tenant_id, student_id, source_channel, event_timestamp, metadata)
    VALUES (?, 'default_tenant', ?, ?, ?, ?)
  `);

  stu1Events.forEach((e, idx) => {
    insertEvent.run(`evt-stu1-${idx + 1}`, 'user-stu-01', e.channel, e.time, JSON.stringify(e.meta));
  });

  // Secondary students or create user-stu-02 mock telemetry if student exists
  const stu2 = db.prepare('SELECT id FROM users WHERE id = ?').get('user-stu-02') as any;
  const targetStu2Id = stu2 ? 'user-stu-02' : 'user-stu-01';

  // Seed at-risk telemetry for student (if user-stu-02 exists, use it; otherwise test student)
  if (stu2) {
    const stu2Events = [
      // LMS inactive for 11 days
      { channel: 'LMS_LOGIN', time: daysAgo(11, 2), meta: { sessionMin: 5, ip: '192.168.1.1' } },
      // Missed all dining meals for last 4 days (acute meal insecurity / social isolation)
      { channel: 'DINING_SWIPE', time: daysAgo(5, 6), meta: { meal: 'BREAKFAST', messHall: 'Block-B Mess' } },
      // Irregular attendance
      { channel: 'ATTENDANCE', time: daysAgo(2, 2), meta: { courseId: 'course-cs501', status: 'ABSENT' } },
      { channel: 'ATTENDANCE', time: daysAgo(3, 2), meta: { courseId: 'course-cs501', status: 'ABSENT' } },
    ];
    stu2Events.forEach((e, idx) => {
      insertEvent.run(`evt-stu2-${idx + 1}`, 'user-stu-02', e.channel, e.time, JSON.stringify(e.meta));
    });
  }

  // Pre-evaluate baseline profiles
  evaluateStudentRiskScore(db, 'user-stu-01');
  if (stu2) {
    evaluateStudentRiskScore(db, 'user-stu-02');
  }
}

function seedBaselineWorkloadData(db: any) {
  const insertWorkload = db.prepare(`
    INSERT INTO faculty_workload_ledger (id, tenant_id, faculty_id, term_id, activity_category, description, hours_per_week, weight_factor, verified_by_hod)
    VALUES (?, 'default_tenant', ?, '2025-SPRING', ?, ?, ?, ?, ?)
  `);

  // Dr. Radhika Nair (user-fac-01) - Balanced High-Performance Profile (~39 hours)
  insertWorkload.run('wl-01', 'user-fac-01', 'DIRECT_TEACHING', 'CS501 Distributed Cloud Architectures (Lectures 3-0-0)', 12.0, 1.0, 1);
  insertWorkload.run('wl-02', 'user-fac-01', 'LAB_SUPERVISION', 'CS501L Distributed Systems Hands-on Practicum', 6.0, 0.9, 1);
  insertWorkload.run('wl-03', 'user-fac-01', 'RESEARCH_SPONSORED', 'DST-SERB Quantum Cloud Resilience Grant Research', 10.0, 1.1, 1);
  insertWorkload.run('wl-04', 'user-fac-01', 'COMMITTEE_SERVICE', 'Departmental NBA Accreditation Coordinator & Curriculum Board', 6.0, 1.0, 1);
  insertWorkload.run('wl-05', 'user-fac-01', 'GRADING_COGNITIVE', 'Continuous Internal Assessment (CIA) & Code Reviews', 5.0, 1.2, 1);

  // Prof. Sunil Kulkarni (user-fac-02) - Overloaded Burnout Profile (>52 hours)
  const fac2 = db.prepare('SELECT id FROM users WHERE id = ?').get('user-fac-02') as any;
  if (fac2) {
    insertWorkload.run('wl-06', 'user-fac-02', 'DIRECT_TEACHING', 'CS402 Machine Learning Core & Elective Track (2 Sections)', 18.0, 1.0, 1);
    insertWorkload.run('wl-07', 'user-fac-02', 'LAB_SUPERVISION', 'CS402L AI/ML Deep Learning Lab 4 Batches', 12.0, 0.9, 1);
    insertWorkload.run('wl-08', 'user-fac-02', 'GRADING_COGNITIVE', 'Mid-Term Exam Evaluation & Capstone Viva (120 scripts)', 10.0, 1.2, 1);
    insertWorkload.run('wl-09', 'user-fac-02', 'COMMITTEE_SERVICE', 'Institute Anti-Ragging Squad, NAAC Criterion 3 Lead & Hostel Warden', 9.0, 1.0, 1);
    insertWorkload.run('wl-10', 'user-fac-02', 'RESEARCH_SPONSORED', 'Industry Consultancy Project with Infosys Labs', 6.0, 1.1, 0);
  }

  // Dr. Arvind Swaminathan (user-fac-03) - Balanced Teaching & R&D Profile (~36 hours)
  const fac3 = db.prepare('SELECT id FROM users WHERE id = ?').get('user-fac-03') as any;
  if (fac3) {
    insertWorkload.run('wl-11', 'user-fac-03', 'DIRECT_TEACHING', 'CS301 Data Structures & Algorithms Core', 12.0, 1.0, 1);
    insertWorkload.run('wl-12', 'user-fac-03', 'LAB_SUPERVISION', 'CS301L Algorithms Lab (2 Batches)', 6.0, 0.9, 1);
    insertWorkload.run('wl-13', 'user-fac-03', 'RESEARCH_SPONSORED', 'Algorithmic Graph Theory & Optimization Seed Grant', 8.0, 1.1, 1);
    insertWorkload.run('wl-14', 'user-fac-03', 'COMMITTEE_SERVICE', 'Department Timetable & Library Committee', 5.0, 1.0, 1);
    insertWorkload.run('wl-15', 'user-fac-03', 'GRADING_COGNITIVE', 'Problem Set Grading & Tutorial Assessments', 5.0, 1.2, 1);
  }

  // Seed Dossier Milestones for Dr. Radhika Nair (user-fac-01) for UGC CAS Promotion
  const insertMilestone = db.prepare(`
    INSERT INTO faculty_dossier_milestones (id, tenant_id, faculty_id, milestone_type, title, points_awarded, audit_ref, awarded_date)
    VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?)
  `);

  insertMilestone.run('dos-01', 'user-fac-01', 'PUB_SCOPUS', 'Fault-Tolerant Byzantine Consensus in Hybrid Edge-Cloud Clusters (IEEE TPDS)', 15.0, 'DOI:10.1109/TPDS.2024.3129841', '2024-08-15');
  insertMilestone.run('dos-02', 'user-fac-01', 'PUB_SCOPUS', 'Entropy-Based Resource Partitioning for Microservices (Elsevier JSS)', 12.0, 'DOI:10.1016/j.jss.2024.111892', '2024-11-20');
  insertMilestone.run('dos-03', 'user-fac-01', 'PATENT', 'Adaptive Zero-Knowledge Authentication for Campus IoT Gateways', 25.0, 'Indian Patent Application 202441058291 A', '2024-10-12');
  insertMilestone.run('dos-04', 'user-fac-01', 'PHD_GUIDED', 'Ph.D. Scholar Graduated: Dr. Ananya Sen (Thesis: Edge Computing Orchestration)', 10.0, 'Reg.Ref: PHD-CSE-2021-004', '2024-12-05');
  insertMilestone.run('dos-05', 'user-fac-01', 'GRANT_SANCTIONED', 'DST-SERB CRG Sanctioned Grant ₹34.50 Lakhs for Quantum Cryptographic Protocols', 20.0, 'Sanction Order: CRG/2024/002819', '2024-05-18');
  insertMilestone.run('dos-06', 'user-fac-01', 'TEACHING_INDEX', 'Curricular Student Feedback Score 4.74/5.0 across 3 consecutive academic cycles', 25.0, 'IQAC-CAS-EVAL-2024-S1', '2024-12-30');
}

// ============================================================================
// 2. MATHEMATICAL RISK SYNTHESIS ENGINE
// ============================================================================

export function evaluateStudentRiskScore(db: any, studentId: string): any {
  const now = Date.now();

  // A. LMS Decay: exponential time-decay
  // Formula: 100 * (1 - exp(-0.18 * delta_days))
  const lastLms = db.prepare(`
    SELECT event_timestamp FROM sentinel_event_logs 
    WHERE student_id = ? AND source_channel = 'LMS_LOGIN' 
    ORDER BY event_timestamp DESC LIMIT 1
  `).get(studentId) as { event_timestamp: string } | undefined;

  let lmsDecayScore = 0.0;
  let lmsDeltaDays = 0;
  if (!lastLms) {
    lmsDecayScore = 80.0;
    lmsDeltaDays = 14;
  } else {
    const lastTime = new Date(lastLms.event_timestamp).getTime();
    lmsDeltaDays = Math.max(0, (now - lastTime) / (1000 * 60 * 60 * 24));
    // Time decay lambda = 0.20 per day
    lmsDecayScore = Math.min(100.0, Math.max(0.0, 100.0 * (1.0 - Math.exp(-0.20 * lmsDeltaDays))));
  }

  // B. Dining Hall Anomalies: meal gaps in the last 7 days
  const sevenDaysAgo = new Date(now - 7 * 86400000).toISOString();
  const diningCountRes = db.prepare(`
    SELECT COUNT(*) as cnt FROM sentinel_event_logs
    WHERE student_id = ? AND source_channel = 'DINING_SWIPE' AND event_timestamp >= ?
  `).get(studentId, sevenDaysAgo) as { cnt: number };

  const recentDiningSwipes = diningCountRes ? diningCountRes.cnt : 0;
  let diningAnomaliesScore = 0.0;
  if (recentDiningSwipes === 0) {
    diningAnomaliesScore = 90.0; // Severe meal absence
  } else if (recentDiningSwipes < 5) {
    diningAnomaliesScore = 70.0; // Moderate meal skipping
  } else if (recentDiningSwipes < 10) {
    diningAnomaliesScore = 35.0; // Mild variation
  } else {
    diningAnomaliesScore = 5.0;  // Normal daily nutrition pattern
  }

  // C. Fee Friction: Overdue fees or pending balance from fee invoices
  let feeFrictionScore = 0.0;
  try {
    const feeRow = db.prepare(`
      SELECT SUM(amount) as total_due, SUM(paid_amount) as total_paid
      FROM student_fee_schedules
      WHERE student_id = ? AND status IN ('PENDING', 'OVERDUE')
    `).get(studentId) as any;

    if (feeRow && feeRow.total_due) {
      const balance = (feeRow.total_due || 0) - (feeRow.total_paid || 0);
      if (balance > 30000) feeFrictionScore = 95.0;
      else if (balance > 10000) feeFrictionScore = 65.0;
      else if (balance > 0) feeFrictionScore = 35.0;
    }
  } catch (e) {
    // Fallback if table differs
    feeFrictionScore = 15.0;
  }

  // D. Attendance Deficit
  let attendanceDropScore = 10.0;
  try {
    const attRow = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as present_cnt
      FROM attendance
      WHERE student_id = ?
    `).get(studentId) as any;

    if (attRow && attRow.total > 0) {
      const rate = (attRow.present_cnt / attRow.total) * 100;
      if (rate < 60.0) attendanceDropScore = 90.0;
      else if (rate < 75.0) attendanceDropScore = 65.0;
      else if (rate < 85.0) attendanceDropScore = 30.0;
      else attendanceDropScore = 5.0;
    }
  } catch (e) {
    attendanceDropScore = 15.0;
  }

  // Composite Risk: R = 0.30 * LMS + 0.30 * Dining + 0.20 * Fee + 0.20 * Attendance
  const compositeRiskScore = Math.round(
    (0.30 * lmsDecayScore + 0.30 * diningAnomaliesScore + 0.20 * feeFrictionScore + 0.20 * attendanceDropScore) * 10
  ) / 10;

  // Status mapping
  let status: 'HEALTHY' | 'MONITORING' | 'ELEVATED_RISK' | 'CRITICAL_INTERVENTION' = 'HEALTHY';
  if (compositeRiskScore >= 70.0) status = 'CRITICAL_INTERVENTION';
  else if (compositeRiskScore >= 50.0) status = 'ELEVATED_RISK';
  else if (compositeRiskScore >= 25.0) status = 'MONITORING';
  else status = 'HEALTHY';

  // Human-readable primary drivers
  const drivers: string[] = [];
  if (lmsDecayScore >= 50.0) {
    drivers.push(`LMS portal inactivity for ${lmsDeltaDays.toFixed(1)} days (exponential decay: ${lmsDecayScore.toFixed(0)}%)`);
  }
  if (diningAnomaliesScore >= 50.0) {
    drivers.push(`Hostel dining anomaly: only ${recentDiningSwipes} meal swipes in past 7 days`);
  }
  if (feeFrictionScore >= 50.0) {
    drivers.push(`Financial payment friction: pending semester fee schedule balance`);
  }
  if (attendanceDropScore >= 50.0) {
    drivers.push(`Classroom attendance deficit below statutory 75% threshold`);
  }
  if (drivers.length === 0) {
    drivers.push('Regular engagement across LMS, dining facilities, and academic sessions');
  }

  // Update or insert into sentinel_student_risk_profiles
  db.prepare(`
    INSERT INTO sentinel_student_risk_profiles (
      student_id, tenant_id, composite_risk_score, dining_anomalies_score, 
      lms_decay_score, fee_friction_score, attendance_drop_score, status, 
      primary_drivers, last_evaluated_at
    )
    VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(student_id) DO UPDATE SET
      composite_risk_score = excluded.composite_risk_score,
      dining_anomalies_score = excluded.dining_anomalies_score,
      lms_decay_score = excluded.lms_decay_score,
      fee_friction_score = excluded.fee_friction_score,
      attendance_drop_score = excluded.attendance_drop_score,
      status = excluded.status,
      primary_drivers = excluded.primary_drivers,
      last_evaluated_at = datetime('now')
  `).run(
    studentId,
    compositeRiskScore,
    Math.round(diningAnomaliesScore * 10) / 10,
    Math.round(lmsDecayScore * 10) / 10,
    Math.round(feeFrictionScore * 10) / 10,
    Math.round(attendanceDropScore * 10) / 10,
    status,
    JSON.stringify(drivers)
  );

  return {
    student_id: studentId,
    composite_risk_score: compositeRiskScore,
    dining_anomalies_score: diningAnomaliesScore,
    lms_decay_score: lmsDecayScore,
    fee_friction_score: feeFrictionScore,
    attendance_drop_score: attendanceDropScore,
    status,
    primary_drivers: drivers,
    last_evaluated_at: new Date().toISOString()
  };
}

// ============================================================================
// 3. SENTINEL API ROUTES (RETENTION & COUNSELOR TRIAGE)
// ============================================================================

// A. Telemetry Event Ingestion
router.post('/events/ingest', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const { student_id, source_channel, event_timestamp, metadata } = req.body;

    if (!student_id || !source_channel) {
      return res.status(400).json({ success: false, error: 'student_id and source_channel are required' });
    }

    const eventId = `evt-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const timestamp = event_timestamp || new Date().toISOString();

    db.prepare(`
      INSERT INTO sentinel_event_logs (id, tenant_id, student_id, source_channel, event_timestamp, metadata)
      VALUES (?, 'default_tenant', ?, ?, ?, ?)
    `).run(eventId, student_id, source_channel, timestamp, typeof metadata === 'object' ? JSON.stringify(metadata) : metadata || null);

    // Re-evaluate student's risk profile on ingestion
    const profile = evaluateStudentRiskScore(db, student_id);

    res.json({
      success: true,
      eventId,
      profile,
      message: 'Telemetry event ingested and student risk profile recomputed successfully',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// B. Evaluate Entire Cohort
router.post('/evaluate-cohort', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const students = db.prepare("SELECT id FROM users WHERE role = 'STUDENT'").all() as { id: string }[];
    const evaluated: any[] = [];

    students.forEach((stu) => {
      const p = evaluateStudentRiskScore(db, stu.id);
      evaluated.push(p);
    });

    res.json({
      success: true,
      totalEvaluated: evaluated.length,
      evaluated,
      message: `Successfully evaluated ${evaluated.length} students across telemetry channels`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// C. Get At-Risk Students for Counselor Triage
router.get('/students/at-risk', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();

    const students = db.prepare(`
      SELECT 
        p.*,
        u.full_name,
        u.email,
        u.enrollment_id,
        u.department,
        u.semester,
        u.section,
        adv.full_name as advisor_name,
        adv.email as advisor_email
      FROM sentinel_student_risk_profiles p
      JOIN users u ON u.id = p.student_id
      LEFT JOIN users adv ON adv.id = p.assigned_advisor_id
      ORDER BY p.composite_risk_score DESC
    `).all();

    const parsed = students.map((s: any) => ({
      ...s,
      primary_drivers: s.primary_drivers ? JSON.parse(s.primary_drivers) : [],
    }));

    // Triage metrics
    const criticalCount = parsed.filter((s: any) => s.status === 'CRITICAL_INTERVENTION').length;
    const elevatedCount = parsed.filter((s: any) => s.status === 'ELEVATED_RISK').length;
    const monitoringCount = parsed.filter((s: any) => s.status === 'MONITORING').length;
    const healthyCount = parsed.filter((s: any) => s.status === 'HEALTHY').length;

    res.json({
      success: true,
      metrics: {
        totalTracked: parsed.length,
        criticalCount,
        elevatedCount,
        monitoringCount,
        healthyCount,
        meanCohortRisk: parsed.length ? (parsed.reduce((acc: number, c: any) => acc + c.composite_risk_score, 0) / parsed.length).toFixed(1) : 0,
      },
      students: parsed,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// D. Get Student Longitudinal Telemetry Trajectory
router.get('/student/:studentId/trajectory', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const studentId = req.params.studentId as string;

    const student = db.prepare(`
      SELECT id, full_name, email, enrollment_id, department, semester, section 
      FROM users WHERE id = ?
    `).get(studentId);

    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }

    const profile = db.prepare('SELECT * FROM sentinel_student_risk_profiles WHERE student_id = ?').get(studentId) as any;
    if (profile && profile.primary_drivers) {
      profile.primary_drivers = JSON.parse(profile.primary_drivers);
    }

    const events = db.prepare(`
      SELECT * FROM sentinel_event_logs 
      WHERE student_id = ? 
      ORDER BY event_timestamp DESC 
      LIMIT 100
    `).all(studentId);

    const interventions = db.prepare(`
      SELECT i.*, u.full_name as advisor_name 
      FROM sentinel_interventions i
      JOIN users u ON u.id = i.advisor_id
      WHERE i.student_id = ?
      ORDER BY i.created_at DESC
    `).all(studentId);

    res.json({
      success: true,
      student,
      profile: profile || evaluateStudentRiskScore(db, studentId),
      events: events.map((e: any) => ({
        ...e,
        metadata: e.metadata ? JSON.parse(e.metadata) : null,
      })),
      interventions,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// E. Counselor Interventions Case Logs
router.post('/interventions', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const { student_id, intervention_type, notes, follow_up_date } = req.body;
    const advisor_id = req.user?.id || 'user-adm-01';

    if (!student_id || !intervention_type || !notes) {
      return res.status(400).json({ success: false, error: 'student_id, intervention_type, and notes are required' });
    }

    const id = `intv-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    db.prepare(`
      INSERT INTO sentinel_interventions (id, tenant_id, student_id, advisor_id, intervention_type, notes, follow_up_date, status)
      VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, 'OPEN')
    `).run(id, student_id, advisor_id, intervention_type, notes, follow_up_date || null);

    // Link advisor to profile
    db.prepare(`
      UPDATE sentinel_student_risk_profiles 
      SET assigned_advisor_id = ? 
      WHERE student_id = ?
    `).run(advisor_id, student_id);

    const created = db.prepare(`
      SELECT i.*, u.full_name as advisor_name 
      FROM sentinel_interventions i
      JOIN users u ON u.id = i.advisor_id
      WHERE i.id = ?
    `).get(id);

    res.json({
      success: true,
      intervention: created,
      message: 'Counselor intervention logged and assigned successfully',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// F. Update Intervention Case Status
router.patch('/interventions/:id/status', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const id = req.params.id as string;
    const { status } = req.body;

    if (!['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    db.prepare('UPDATE sentinel_interventions SET status = ? WHERE id = ?').run(status, id);
    res.json({ success: true, message: `Intervention ${id} status updated to ${status}` });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// G. Recent Sentinel Telemetry Stream
router.get('/events/recent', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const events = db.prepare(`
      SELECT e.*, u.full_name as student_name, u.enrollment_id 
      FROM sentinel_event_logs e
      JOIN users u ON u.id = e.student_id
      ORDER BY e.event_timestamp DESC
      LIMIT 50
    `).all();

    res.json({
      success: true,
      events: events.map((e: any) => ({
        ...e,
        metadata: e.metadata ? JSON.parse(e.metadata) : null,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================================================
// 4. FACULTY WORKLOAD EQUILIBRIUM & UGC/AICTE CAS PROMOTION DOSSIER
// ============================================================================

// A. Faculty Workload Overview & Burnout Radar
router.get('/faculty', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const term = (req.query.term as string) || '2025-SPRING';

    const facultyUsers = db.prepare(`
      SELECT id, full_name, email, department, role 
      FROM users 
      WHERE role IN ('FACULTY', 'HOD')
      ORDER BY full_name ASC
    `).all() as any[];

    const facultyLoadList = facultyUsers.map((fac) => {
      const items = db.prepare(`
        SELECT * FROM faculty_workload_ledger 
        WHERE faculty_id = ? AND term_id = ?
      `).all(fac.id, term) as any[];

      const totalRawHours = items.reduce((sum: number, it: any) => sum + it.hours_per_week, 0);
      const totalWeightedHours = items.reduce((sum: number, it: any) => sum + (it.hours_per_week * it.weight_factor), 0);

      // Category breakdown
      const categories: Record<string, number> = {
        DIRECT_TEACHING: 0,
        LAB_SUPERVISION: 0,
        GRADING_COGNITIVE: 0,
        COMMITTEE_SERVICE: 0,
        RESEARCH_SPONSORED: 0,
      };

      items.forEach((it: any) => {
        if (categories[it.activity_category] !== undefined) {
          categories[it.activity_category] += it.hours_per_week;
        }
      });

      // Burnout condition: AICTE/UGC recommended threshold is 48 weighted hours/week
      const isBurnoutRisk = totalWeightedHours > 48.0;
      let equilibriumStatus: 'OPTIMAL' | 'LIGHT' | 'STRAINED' | 'BURNOUT_ALERT' = 'OPTIMAL';
      if (totalWeightedHours > 48.0) equilibriumStatus = 'BURNOUT_ALERT';
      else if (totalWeightedHours > 42.0) equilibriumStatus = 'STRAINED';
      else if (totalWeightedHours < 28.0) equilibriumStatus = 'LIGHT';

      return {
        ...fac,
        term,
        itemCount: items.length,
        totalRawHours: Math.round(totalRawHours * 10) / 10,
        totalWeightedHours: Math.round(totalWeightedHours * 10) / 10,
        categories,
        isBurnoutRisk,
        equilibriumStatus,
      };
    });

    // Summary statistics
    const totalFaculty = facultyLoadList.length;
    const burnoutAlertCount = facultyLoadList.filter((f) => f.isBurnoutRisk).length;
    const avgWeightedHours = totalFaculty ? (facultyLoadList.reduce((acc, f) => acc + f.totalWeightedHours, 0) / totalFaculty).toFixed(1) : 0;

    res.json({
      success: true,
      term,
      summary: {
        totalFaculty,
        burnoutAlertCount,
        avgWeightedHours,
      },
      faculty: facultyLoadList,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// B. Specific Faculty Equilibrium & Itemized Ledger
router.get('/faculty/:facultyId/equilibrium', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const facultyId = req.params.facultyId as string;
    const term = (req.query.term as string) || '2025-SPRING';

    const faculty = db.prepare('SELECT id, full_name, email, department, role FROM users WHERE id = ?').get(facultyId) as any;
    if (!faculty) {
      return res.status(404).json({ success: false, error: 'Faculty member not found' });
    }

    const items = db.prepare(`
      SELECT * FROM faculty_workload_ledger 
      WHERE faculty_id = ? AND term_id = ? 
      ORDER BY created_at DESC
    `).all(facultyId, term);

    const totalRawHours = items.reduce((sum: number, it: any) => sum + it.hours_per_week, 0);
    const totalWeightedHours = items.reduce((sum: number, it: any) => sum + (it.hours_per_week * it.weight_factor), 0);

    res.json({
      success: true,
      faculty,
      term,
      metrics: {
        totalRawHours: Math.round(totalRawHours * 10) / 10,
        totalWeightedHours: Math.round(totalWeightedHours * 10) / 10,
        aicteThresholdMax: 48.0,
        burnoutRisk: totalWeightedHours > 48.0,
      },
      items,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// C. Allocate / Log Faculty Workload Item
router.post('/allocate', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const { faculty_id, term_id, activity_category, description, hours_per_week, weight_factor } = req.body;

    if (!faculty_id || !activity_category || !description || hours_per_week === undefined) {
      return res.status(400).json({ success: false, error: 'faculty_id, activity_category, description, and hours_per_week are required' });
    }

    const id = `wl-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const weight = weight_factor !== undefined ? Number(weight_factor) : (
      activity_category === 'DIRECT_TEACHING' ? 1.0 :
      activity_category === 'LAB_SUPERVISION' ? 0.9 :
      activity_category === 'GRADING_COGNITIVE' ? 1.2 :
      activity_category === 'RESEARCH_SPONSORED' ? 1.1 : 1.0
    );

    db.prepare(`
      INSERT INTO faculty_workload_ledger (id, tenant_id, faculty_id, term_id, activity_category, description, hours_per_week, weight_factor, verified_by_hod)
      VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, 0)
    `).run(id, faculty_id, term_id || '2025-SPRING', activity_category, description, Number(hours_per_week), weight);

    const created = db.prepare('SELECT * FROM faculty_workload_ledger WHERE id = ?').get(id);

    res.json({
      success: true,
      item: created,
      message: 'Faculty workload allocation logged successfully',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// D. HOD Workload Verification
router.post('/verify/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const id = req.params.id as string;

    db.prepare('UPDATE faculty_workload_ledger SET verified_by_hod = 1 WHERE id = ?').run(id);
    const updated = db.prepare('SELECT * FROM faculty_workload_ledger WHERE id = ?').get(id);

    res.json({
      success: true,
      item: updated,
      message: 'Workload ledger entry officially verified by HOD',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// E. Get Faculty Dossier & UGC/AICTE CAS API Scorecard
router.get('/faculty/:facultyId/dossier', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const facultyId = req.params.facultyId as string;

    const faculty = db.prepare('SELECT id, full_name, email, department, role FROM users WHERE id = ?').get(facultyId) as any;
    if (!faculty) {
      return res.status(404).json({ success: false, error: 'Faculty member not found' });
    }

    const milestones = db.prepare(`
      SELECT * FROM faculty_dossier_milestones 
      WHERE faculty_id = ? 
      ORDER BY awarded_date DESC
    `).all(facultyId) as any[];

    // Tally points by category
    const pointBreakdown: Record<string, number> = {
      PUB_SCOPUS: 0,
      PATENT: 0,
      PHD_GUIDED: 0,
      TEACHING_INDEX: 0,
      GRANT_SANCTIONED: 0,
    };

    milestones.forEach((m: any) => {
      if (pointBreakdown[m.milestone_type] !== undefined) {
        pointBreakdown[m.milestone_type] += m.points_awarded;
      }
    });

    const totalApiScore = milestones.reduce((sum: number, m: any) => sum + m.points_awarded, 0);

    // AICTE/UGC CAS 7th Pay Commission: Stage 2 to 3 requires 50 pts; Stage 3 to 4 (Associate Prof) requires 75 pts
    const eligibleForPromotion = totalApiScore >= 75.0;

    res.json({
      success: true,
      faculty,
      metrics: {
        totalApiScore,
        qualifyingThreshold: 75.0,
        eligibleForPromotion,
        pointBreakdown,
        milestoneCount: milestones.length,
      },
      milestones,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// F. Log New Dossier Milestone
router.post('/dossier/milestone', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const { faculty_id, milestone_type, title, points_awarded, audit_ref, awarded_date } = req.body;

    if (!faculty_id || !milestone_type || !title || points_awarded === undefined) {
      return res.status(400).json({ success: false, error: 'faculty_id, milestone_type, title, and points_awarded are required' });
    }

    const id = `dos-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const date = awarded_date || new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO faculty_dossier_milestones (id, tenant_id, faculty_id, milestone_type, title, points_awarded, audit_ref, awarded_date)
      VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?)
    `).run(id, faculty_id, milestone_type, title, Number(points_awarded), audit_ref || null, date);

    const created = db.prepare('SELECT * FROM faculty_dossier_milestones WHERE id = ?').get(id);

    res.json({
      success: true,
      milestone: created,
      message: 'UGC/AICTE PBAS dossier milestone successfully recorded',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// G. Generate Synthesized UGC/AICTE CAS Dossier Document
router.post('/dossier/generate', (req: AuthenticatedRequest, res: Response) => {
  try {
    initSentinelWorkloadTables();
    const db = getDb();
    const { faculty_id } = req.body;

    if (!faculty_id) {
      return res.status(400).json({ success: false, error: 'faculty_id is required' });
    }

    const faculty = db.prepare('SELECT id, full_name, email, department, role FROM users WHERE id = ?').get(faculty_id) as any;
    if (!faculty) {
      return res.status(404).json({ success: false, error: 'Faculty member not found' });
    }

    const milestones = db.prepare(`
      SELECT * FROM faculty_dossier_milestones 
      WHERE faculty_id = ? 
      ORDER BY awarded_date DESC
    `).all(faculty_id) as any[];

    const totalScore = milestones.reduce((sum: number, m: any) => sum + m.points_awarded, 0);

    // Cryptographic validation hash
    const dossierPayload = JSON.stringify({
      faculty_id,
      faculty_name: faculty.full_name,
      total_score: totalScore,
      milestones_count: milestones.length,
      timestamp: new Date().toISOString(),
    });

    const verificationHash = crypto.createHash('sha256').update(dossierPayload).digest('hex');

    res.json({
      success: true,
      dossier: {
        dossierNumber: `CAS-${faculty.department || 'CSE'}-${Date.now().toString().slice(-6)}`,
        facultyName: faculty.full_name,
        department: faculty.department,
        designation: faculty.role === 'HOD' ? 'Professor & Head of Department' : 'Associate Professor',
        academicYear: '2024-2025',
        totalApiScore: totalScore,
        statutoryThreshold: 75.0,
        promotionRecommendation: totalScore >= 75.0 ? 'RECOMMENDED_FOR_CAS_STAGE_IV' : 'UNDER_EVALUATION',
        cryptographicProofHash: verificationHash,
        milestones,
        generatedAt: new Date().toISOString(),
      },
      message: 'UGC/AICTE CAS Tenure & Promotion Dossier synthesized with cryptographic proof',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
