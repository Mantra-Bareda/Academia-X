import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';

const router = Router();

// Public routes for Prospective Applicants & Leads
/**
 * POST /api/admissions/leads
 * Ingest multi-channel inquiry (Website, Meta ads, WhatsApp, Consultants, Walk-ins)
 */
router.post('/leads', (req, res: Response) => {
  try {
    const db = getDb();
    const {
      fullName,
      email,
      phone,
      source = 'WEBSITE',
      consultantName,
      consultantCode,
      intendedProgram,
      intendedDepartment,
      notes,
      utmSource,
      utmCampaign,
    } = req.body;

    if (!fullName || !email || !phone || !intendedProgram || !intendedDepartment) {
      return res.status(400).json({
        success: false,
        error: 'MISSING_FIELDS',
        message: 'Full name, email, phone, program, and department are mandatory.',
      });
    }

    const leadId = `lead-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO leads (
        id, full_name, email, phone, source, consultant_name, consultant_code,
        intended_program, intended_department, status, notes, utm_source, utm_campaign,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'INQUIRY', ?, ?, ?, ?, ?)
    `).run(
      leadId,
      fullName,
      email,
      phone,
      source,
      consultantName || null,
      consultantCode || null,
      intendedProgram,
      intendedDepartment,
      notes || null,
      utmSource || null,
      utmCampaign || null,
      now,
      now
    );

    // Track initial brochure engagement
    const brochureId = `brochure-${Date.now().toString(36)}`;
    db.prepare(`
      INSERT INTO brochure_analytics (
        id, lead_id, program, brochure_title, view_count, downloads_count, dwell_time_seconds, last_viewed_at
      ) VALUES (?, ?, ?, ?, 1, 0, 30, ?)
    `).run(brochureId, leadId, intendedProgram, `${intendedProgram} Prospectus 2026-27`, now);

    return res.status(201).json({
      success: true,
      message: 'Inquiry registered successfully. Digital prospectus dispatched.',
      leadId,
      brochureUrl: `/uploads/materials/brochure_${intendedDepartment.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'LEAD_REGISTRATION_FAILED',
      message: error.message || 'Could not save lead inquiry',
    });
  }
});

/**
 * GET /api/admissions/public/seat-matrix
 * Publicly view available seats across branches & categories for transparent counseling
 */
router.get('/public/seat-matrix', (req, res: Response) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT 
        id, department, program, category, total_seats as totalSeats,
        allocated_seats as allocatedSeats, available_seats as availableSeats,
        round_number as roundNumber
      FROM seat_matrix
      ORDER BY department ASC, category ASC
    `).all();

    return res.status(200).json({
      success: true,
      seatMatrix: rows,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'SEAT_MATRIX_FETCH_FAILED',
      message: error.message,
    });
  }
});

/**
 * POST /api/admissions/applications
 * Prospective student registers application with academic scores, 12th %, and entrance exams
 */
router.post('/applications', (req, res: Response) => {
  try {
    const db = getDb();
    const {
      leadId,
      applicantName,
      email,
      phone,
      programApplied,
      department,
      twelfthPercentage,
      entranceExamName = 'JEE Main 2026',
      entranceScore = 0,
      category = 'GENERAL',
      kycAadhaarLast4,
      bloodGroup = 'O+',
      emergencyContactPhone,
      parentName,
      parentEmail,
      parentPhone,
    } = req.body;

    if (!applicantName || !email || !phone || !programApplied || !department || twelfthPercentage === undefined) {
      return res.status(400).json({
        success: false,
        error: 'MISSING_FIELDS',
        message: 'Name, email, phone, program, department, and 12th % are required.',
      });
    }

    // Check existing application
    const existing = db.prepare('SELECT id FROM admission_applications WHERE email = ?').get(email) as any;
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'APPLICATION_ALREADY_EXISTS',
        message: 'An application is already registered for this email address.',
      });
    }

    // Dynamic Composite Merit Score calculation: 40% 12th + 60% Entrance
    const compositeScore = Number(((Number(twelfthPercentage) * 0.4) + (Number(entranceScore) * 0.6)).toFixed(2));
    const appId = `app-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO admission_applications (
        id, lead_id, applicant_name, email, phone, program_applied, department,
        twelfth_percentage, entrance_exam_name, entrance_score, category,
        composite_merit_score, application_fee_paid, application_fee_status,
        kyc_aadhaar_last4, digilocker_verified, documents_verified,
        blood_group, emergency_contact_phone, parent_name, parent_email, parent_phone,
        status, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, 0, 'PENDING',
        ?, 0, 0,
        ?, ?, ?, ?, ?,
        'SUBMITTED', ?, ?
      )
    `).run(
      appId,
      leadId || null,
      applicantName,
      email,
      phone,
      programApplied,
      department,
      Number(twelfthPercentage),
      entranceExamName,
      Number(entranceScore),
      category,
      compositeScore,
      kycAadhaarLast4 || null,
      bloodGroup,
      emergencyContactPhone || phone,
      parentName || null,
      parentEmail || null,
      parentPhone || null,
      now,
      now
    );

    // Auto calculate & update ranks across all submitted applications
    const allApps = db.prepare(`
      SELECT id, composite_merit_score FROM admission_applications 
      ORDER BY composite_merit_score DESC, twelfth_percentage DESC
    `).all() as any[];

    const updateRank = db.prepare('UPDATE admission_applications SET merit_rank = ? WHERE id = ?');
    allApps.forEach((app, idx) => {
      updateRank.run(idx + 1, app.id);
    });

    const created = db.prepare(`
      SELECT id, applicant_name as applicantName, email, program_applied as programApplied,
             department, composite_merit_score as compositeScore, merit_rank as meritRank,
             application_fee_status as feeStatus, status
      FROM admission_applications WHERE id = ?
    `).get(appId);

    return res.status(201).json({
      success: true,
      message: 'Admission application registered successfully with calculated merit rank.',
      application: created,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'APPLICATION_SUBMISSION_FAILED',
      message: error.message,
    });
  }
});

/**
 * POST /api/admissions/applications/:id/pay-fee
 * Application fee payment checkout simulation (₹1,500 registration fee)
 */
router.post('/applications/:id/pay-fee', (req, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { paymentMethod = 'UPI_RAZORPAY', amount = 1500 } = req.body;

    const app = db.prepare('SELECT id, applicant_name, email, application_fee_status FROM admission_applications WHERE id = ?').get(id) as any;
    if (!app) {
      return res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Application not found' });
    }

    if (app.application_fee_status === 'PAID') {
      return res.status(400).json({ success: false, error: 'ALREADY_PAID', message: 'Application fee has already been settled.' });
    }

    const receiptNo = `APP-REC-${Date.now().toString(36).toUpperCase()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      UPDATE admission_applications
      SET application_fee_paid = ?, application_fee_status = 'PAID', application_fee_receipt = ?,
          status = CASE WHEN status = 'DRAFT' THEN 'SUBMITTED' ELSE status END,
          updated_at = ?
      WHERE id = ?
    `).run(Number(amount), receiptNo, now, id);

    return res.status(200).json({
      success: true,
      message: 'Application fee settled successfully.',
      receiptNumber: receiptNo,
      amountPaid: amount,
      paymentMethod,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'PAYMENT_FAILED',
      message: error.message,
    });
  }
});

// Authenticated Administrator & Admissions Officer Endpoints
router.use(authenticateJwt);
router.use(requireRole(['ADMINISTRATOR', 'HOD']));

/**
 * GET /api/admissions/dashboard
 * Aggregated KPIs for Admissions CRM: leads, merit rankings, seat capacity, conversion ratios
 */
router.get('/dashboard', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();

    // 1. Leads overview
    const totalLeads = (db.prepare('SELECT COUNT(*) as c FROM leads').get() as any).c;
    const leadsByStatus = db.prepare(`
      SELECT status, COUNT(*) as count FROM leads GROUP BY status
    `).all();
    const leadsBySource = db.prepare(`
      SELECT source, COUNT(*) as count FROM leads GROUP BY source
    `).all();

    // 2. Applications overview
    const totalApplications = (db.prepare('SELECT COUNT(*) as c FROM admission_applications').get() as any).c;
    const feeCollected = (db.prepare('SELECT SUM(application_fee_paid) as s FROM admission_applications').get() as any).s || 0;
    const appsByStatus = db.prepare(`
      SELECT status, COUNT(*) as count FROM admission_applications GROUP BY status
    `).all();

    // 3. Seat Matrix summary
    const seatSummary = db.prepare(`
      SELECT 
        department,
        SUM(total_seats) as totalCapacity,
        SUM(allocated_seats) as totalAllocated,
        SUM(available_seats) as totalAvailable
      FROM seat_matrix
      GROUP BY department
    `).all();

    // 4. Top Merit Applicants
    const topMerit = db.prepare(`
      SELECT 
        id, applicant_name as applicantName, email, department,
        twelfth_percentage as twelfthPercentage, entrance_score as entranceScore,
        composite_merit_score as compositeScore, merit_rank as meritRank,
        status, application_fee_status as feeStatus, digilocker_verified as digilockerVerified
      FROM admission_applications
      ORDER BY merit_rank ASC
      LIMIT 10
    `).all();

    return res.status(200).json({
      success: true,
      kpis: {
        totalLeads,
        totalApplications,
        applicationFeesCollected: feeCollected,
        conversionRate: totalLeads > 0 ? Number(((totalApplications / totalLeads) * 100).toFixed(1)) : 0,
      },
      leadsByStatus,
      leadsBySource,
      appsByStatus,
      seatSummary,
      topMerit,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'ADMISSIONS_DASHBOARD_FAILED',
      message: error.message,
    });
  }
});

/**
 * GET /api/admissions/leads
 * Filterable lead roster with attribution tracking
 */
router.get('/leads', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { status, source, search } = req.query;

    let query = `
      SELECT 
        id, full_name as fullName, email, phone, source,
        consultant_name as consultantName, consultant_code as consultantCode,
        intended_program as intendedProgram, intended_department as intendedDepartment,
        status, notes, utm_source as utmSource, utm_campaign as utmCampaign,
        created_at as createdAt
      FROM leads
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status && status !== 'ALL') {
      query += ' AND status = ?';
      params.push(status);
    }
    if (source && source !== 'ALL') {
      query += ' AND source = ?';
      params.push(source);
    }
    if (search && typeof search === 'string' && search.trim()) {
      query += ' AND (full_name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s, s);
    }

    query += ' ORDER BY created_at DESC';
    const leads = db.prepare(query).all(...params);

    return res.status(200).json({ success: true, leads });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'LEADS_FETCH_FAILED', message: error.message });
  }
});

/**
 * PATCH /api/admissions/leads/:id/status
 * Update lead lifecycle stage
 */
router.patch('/leads/:id/status', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { status, notes } = req.body;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.prepare(`
      UPDATE leads 
      SET status = ?, notes = COALESCE(?, notes), updated_at = ?
      WHERE id = ?
    `).run(status, notes || null, now, id);

    return res.status(200).json({ success: true, message: `Lead status updated to ${status}` });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'LEAD_UPDATE_FAILED', message: error.message });
  }
});

/**
 * GET /api/admissions/applications
 * Full applicant register with KYC, DigiLocker, and fee verification status
 */
router.get('/applications', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { department, status, category, search } = req.query;

    let query = `
      SELECT 
        id, lead_id as leadId, applicant_name as applicantName, email, phone,
        program_applied as programApplied, department,
        twelfth_percentage as twelfthPercentage, entrance_exam_name as entranceExam,
        entrance_score as entranceScore, category,
        composite_merit_score as compositeScore, merit_rank as meritRank,
        application_fee_paid as feePaid, application_fee_status as feeStatus,
        application_fee_receipt as feeReceipt, kyc_aadhaar_last4 as aadhaarLast4,
        digilocker_verified as digilockerVerified, documents_verified as documentsVerified,
        anti_ragging_submitted as antiRaggingSubmitted,
        medical_declaration_submitted as medicalSubmitted,
        blood_group as bloodGroup, parent_name as parentName, parent_phone as parentPhone,
        status, allocated_seat_category as allocatedCategory,
        seat_offer_deadline as seatDeadline, created_at as createdAt
      FROM admission_applications
      WHERE 1=1
    `;
    const params: any[] = [];

    if (department && department !== 'ALL') {
      query += ' AND department = ?';
      params.push(department);
    }
    if (status && status !== 'ALL') {
      query += ' AND status = ?';
      params.push(status);
    }
    if (category && category !== 'ALL') {
      query += ' AND category = ?';
      params.push(category);
    }
    if (search && typeof search === 'string' && search.trim()) {
      query += ' AND (applicant_name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s, s);
    }

    query += ' ORDER BY composite_merit_score DESC';
    const applications = db.prepare(query).all(...params);

    return res.status(200).json({ success: true, applications });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'APPS_FETCH_FAILED', message: error.message });
  }
});

/**
 * POST /api/admissions/counseling/allocate-seat
 * Execute automated seat allotment algorithm for an applicant based on merit & category
 */
router.post('/counseling/allocate-seat', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { applicationId, roundNumber = 1 } = req.body;

    const app = db.prepare(`
      SELECT id, applicant_name, department, category, merit_rank, status, application_fee_status
      FROM admission_applications WHERE id = ?
    `).get(applicationId) as any;

    if (!app) {
      return res.status(404).json({ success: false, error: 'APP_NOT_FOUND', message: 'Application not found.' });
    }

    if (app.application_fee_status !== 'PAID') {
      return res.status(400).json({
        success: false,
        error: 'FEE_NOT_CLEARED',
        message: 'Cannot allocate seat: Application fee has not been settled.',
      });
    }

    // Check available seats in department for applicant's category or GENERAL
    let seat = db.prepare(`
      SELECT id, category, available_seats, allocated_seats FROM seat_matrix
      WHERE department = ? AND category = ? AND available_seats > 0
    `).get(app.department, app.category) as any;

    let allocatedCat = app.category;
    if (!seat && app.category !== 'GENERAL') {
      // Fallback to open GENERAL pool if merit allows
      seat = db.prepare(`
        SELECT id, category, available_seats, allocated_seats FROM seat_matrix
        WHERE department = ? AND category = 'GENERAL' AND available_seats > 0
      `).get(app.department) as any;
      allocatedCat = 'GENERAL';
    }

    if (!seat) {
      return res.status(409).json({
        success: false,
        error: 'NO_SEATS_AVAILABLE',
        message: `No vacant seats available in ${app.department} for round ${roundNumber}.`,
      });
    }

    const provNumber = `PROV-ALLOT-${Date.now().toString(36).toUpperCase()}`;
    const allocId = `alloc-${Date.now().toString(36)}`;
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 19);

    db.transaction(() => {
      // 1. Decrement available seats
      db.prepare(`
        UPDATE seat_matrix 
        SET available_seats = available_seats - 1, allocated_seats = allocated_seats + 1
        WHERE id = ?
      `).run(seat.id);

      // 2. Insert counseling allocation
      db.prepare(`
        INSERT INTO counseling_allocations (
          id, round_number, application_id, applicant_name, department,
          allocated_category, merit_rank, offer_status, provisional_letter_number, acceptance_deadline
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PROVISIONAL', ?, ?)
      `).run(
        allocId,
        roundNumber,
        app.id,
        app.applicant_name,
        app.department,
        allocatedCat,
        app.merit_rank,
        provNumber,
        deadline
      );

      // 3. Update application status
      db.prepare(`
        UPDATE admission_applications
        SET status = 'SEAT_OFFERED', allocated_seat_category = ?, seat_offer_deadline = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(allocatedCat, deadline, app.id);
    })();

    return res.status(200).json({
      success: true,
      message: `Provisional seat offered in ${app.department} under ${allocatedCat} category!`,
      provisionalLetterNumber: provNumber,
      acceptanceDeadline: deadline,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'SEAT_ALLOCATION_FAILED',
      message: error.message,
    });
  }
});

/**
 * POST /api/admissions/applications/:id/verify-kyc
 * Verify e-KYC, DigiLocker, and regulatory affidavits (Anti-ragging & Medical)
 */
router.post('/applications/:id/verify-kyc', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { digilocker = true, documents = true, antiRagging = true, medical = true } = req.body;

    db.prepare(`
      UPDATE admission_applications
      SET digilocker_verified = ?, documents_verified = ?,
          anti_ragging_submitted = ?, medical_declaration_submitted = ?,
          status = CASE WHEN status = 'SUBMITTED' THEN 'VERIFIED' ELSE status END,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      digilocker ? 1 : 0,
      documents ? 1 : 0,
      antiRagging ? 1 : 0,
      medical ? 1 : 0,
      id
    );

    return res.status(200).json({
      success: true,
      message: 'KYC, DigiLocker certificates, and regulatory affidavits verified.',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'KYC_VERIFICATION_FAILED', message: error.message });
  }
});

/**
 * POST /api/admissions/applications/:id/enroll-student
 * Converts accepted applicant into a full-fledged matriculated student with generated PRN & institutional account
 */
router.post('/applications/:id/enroll-student', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;

    const app = db.prepare('SELECT * FROM admission_applications WHERE id = ?').get(id) as any;
    if (!app) {
      return res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Application not found' });
    }

    if (app.status === 'ENROLLED') {
      return res.status(400).json({ success: false, error: 'ALREADY_ENROLLED', message: 'Applicant is already matriculated.' });
    }

    // Generate Permanent Registration Number (PRN) & Student ID
    const yearPrefix = '26';
    const deptCode = app.department.includes('AI') ? 'CAI' : (app.department.includes('Electronics') ? 'ECE' : 'ME');
    const randomSeq = Math.floor(1000 + Math.random() * 9000);
    const prn = `${yearPrefix}ENG3${deptCode}${randomSeq}`;
    const newUserId = `user-stu-${Date.now().toString(36)}`;
    let studentEmail = `${app.applicant_name.toLowerCase().replace(/[^a-z]/g, '.')}@college.ac.in`;
    const emailExists = db.prepare('SELECT id FROM users WHERE email = ?').get(studentEmail);
    if (emailExists) {
      studentEmail = `${app.applicant_name.toLowerCase().replace(/[^a-z]/g, '.')}.${randomSeq}@college.ac.in`;
    }

    // Fetch default password hash
    const adminUser = db.prepare("SELECT password_hash FROM users WHERE role = 'ADMINISTRATOR' LIMIT 1").get() as any;
    const passwordHash = adminUser?.password_hash || '$2a$10$w09ZqWqH8vTbgzR6kP1aZeC25h5R8QjQ7O6p1LwQ7zHw5u9ZqWqH8';

    db.transaction(() => {
      // 1. Create user account
      db.prepare(`
        INSERT INTO users (
          id, email, enrollment_id, password_hash, full_name,
          role, department, semester, section, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, 'STUDENT', ?, 1, 'A', 1, datetime('now'))
      `).run(newUserId, studentEmail, prn, passwordHash, app.applicant_name, app.department);

      // 2. Mark application as ENROLLED
      db.prepare(`
        UPDATE admission_applications
        SET status = 'ENROLLED', updated_at = datetime('now')
        WHERE id = ?
      `).run(id);

      // 3. Update lead status if connected
      if (app.lead_id) {
        db.prepare("UPDATE leads SET status = 'ADMITTED', updated_at = datetime('now') WHERE id = ?").run(app.lead_id);
      }

      // 4. Create initial fee record for Semester 1
      const feeId = `fee-${Date.now().toString(36)}`;
      db.prepare(`
        INSERT INTO fee_records (
          id, student_id, semester, academic_year, tuition_fee, exam_fee,
          lab_fee, library_fee, total_amount, amount_paid, balance_due,
          status, receipt_number
        ) VALUES (?, ?, 1, '2026-27', 65000, 2500, 7500, 3000, 78000, 0, 78000, 'PENDING', NULL)
      `).run(feeId, newUserId);
    })();

    return res.status(200).json({
      success: true,
      message: `Applicant successfully matriculated! Permanent Registration Number: ${prn}`,
      student: {
        id: newUserId,
        prn,
        email: studentEmail,
        fullName: app.applicant_name,
        department: app.department,
        semester: 1,
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'ENROLLMENT_FAILED',
      message: error.message,
    });
  }
});

export default router;
