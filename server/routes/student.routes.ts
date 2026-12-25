import { Router, Response } from 'express';
import { z } from 'zod';
import path from 'path';
import { getDb } from '../db/connection';
import { validateBody } from '../middleware/validation';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { TelemetryService } from '../services/telemetryService';
import { PDFService } from '../services/pdfService';

const router = Router();

// Protect all student routes with authentication
router.use(authenticateJwt);

// Helper to resolve studentId
function resolveStudentId(req: AuthenticatedRequest): string {
  if (req.user?.role === 'STUDENT') {
    return req.user.id;
  }
  // Faculty, HOD, and Admin can inspect a student by ID
  return (req.query.studentId as string) || req.user?.id || 'user-stu-01';
}

/**
 * GET /api/students/overview
 */
router.get('/overview', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const overview = TelemetryService.getStudentOverview(studentId);
    return res.status(200).json({
      success: true,
      ...overview,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'OVERVIEW_FETCH_FAILED',
      message: error.message || 'Failed to fetch student overview',
    });
  }
});

/**
 * GET /api/students/courses
 * Enrolled courses with syllabus units, faculty details, and approved AI study materials
 */
router.get('/courses', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const enrolledCourses = db
      .prepare(`
        SELECT c.*, u.full_name as faculty_name, u.email as faculty_email
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        LEFT JOIN users u ON c.faculty_id = u.id
        WHERE e.student_id = ?
        ORDER BY c.code ASC
      `)
      .all(studentId) as any[];

    const courses = enrolledCourses.map((c) => {
      const units = db
        .prepare(`
          SELECT su.*,
            (SELECT COUNT(*) FROM study_materials sm WHERE sm.course_id = su.course_id AND sm.unit_number = su.unit_number AND sm.is_approved_for_ai = 1) as approved_materials_count
          FROM syllabus_units su
          WHERE su.course_id = ?
          ORDER BY su.unit_number ASC
        `)
        .all(c.id) as any[];

      const syllabusUnits = units.map((u) => ({
        id: u.id,
        unitNumber: u.unit_number,
        title: u.title,
        topics: JSON.parse(u.topics_json || '[]'),
        approvedMaterialsCount: u.approved_materials_count || 0,
      }));

      const materials = db
        .prepare(`
          SELECT * FROM study_materials
          WHERE course_id = ?
          ORDER BY unit_number ASC, created_at DESC
        `)
        .all(c.id) as any[];

      return {
        id: c.id,
        code: c.code,
        title: c.title,
        department: c.department,
        semester: c.semester,
        credits: c.credits,
        facultyId: c.faculty_id,
        facultyName: c.faculty_name || 'Faculty Member',
        facultyEmail: c.faculty_email,
        syllabusUnits,
        materials: materials.map((m: any) => ({
          id: m.id,
          courseId: m.course_id,
          unitNumber: m.unit_number,
          title: m.title,
          fileType: m.file_type,
          fileUrl: m.file_url,
          fileSize: m.file_size,
          uploadedBy: m.uploaded_by,
          uploadedAt: m.created_at,
          isApprovedForAI: Boolean(m.is_approved_for_ai),
          contentSnippet: m.content_snippet,
        })),
      };
    });

    return res.status(200).json({
      success: true,
      courses,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'COURSES_FETCH_FAILED',
      message: error.message || 'Failed to fetch student courses',
    });
  }
});

/**
 * GET /api/students/attendance
 * Subject-wise attendance with AICTE 75%/65% condonation mathematics and classes-needed simulator.
 */
router.get('/attendance', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const attendance = TelemetryService.getStudentAttendance(studentId);
    return res.status(200).json({
      success: true,
      ...attendance,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'ATTENDANCE_FETCH_FAILED',
      message: error.message || 'Failed to fetch attendance records',
    });
  }
});

/**
 * POST /api/students/attendance/exemption
 * Submit medical certificate or duty leave exemption petition for attendance condonation.
 */
router.post('/attendance/exemption', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const {
      category,
      courseId,
      courseCode,
      startDate,
      endDate,
      doctorName,
      regNumber,
      fileName,
      reason,
    } = req.body || {};

    const db = getDb();
    db.exec(`
      CREATE TABLE IF NOT EXISTS attendance_exemptions (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        course_id TEXT,
        course_code TEXT,
        category TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        doctor_name TEXT,
        reg_number TEXT,
        document_url TEXT,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    const exemptionId = `EX-${Date.now().toString().slice(-6)}`;
    db.prepare(`
      INSERT INTO attendance_exemptions (
        id, student_id, course_id, course_code, category, start_date, end_date,
        doctor_name, reg_number, document_url, reason, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      exemptionId,
      studentId,
      courseId || null,
      courseCode || 'ALL',
      category || 'MEDICAL_ILLNESS',
      startDate || new Date().toISOString().split('T')[0],
      endDate || new Date().toISOString().split('T')[0],
      doctorName || null,
      regNumber || null,
      fileName ? `/uploads/exemptions/${fileName}` : null,
      reason || 'Medical exemption petition',
      'PENDING_REVIEW'
    );

    return res.status(200).json({
      success: true,
      id: exemptionId,
      message: 'Medical certificate / leave exemption petition registered. Pending Dean of Academic Affairs review.',
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'EXEMPTION_SUBMISSION_FAILED',
      message: error.message || 'Failed to record leave exemption petition',
    });
  }
});

/**
 * GET /api/students/attendance/exemptions
 * List submitted exemption petitions for current student.
 */
router.get('/attendance/exemptions', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();
    db.exec(`
      CREATE TABLE IF NOT EXISTS attendance_exemptions (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        course_id TEXT,
        course_code TEXT,
        category TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        doctor_name TEXT,
        reg_number TEXT,
        document_url TEXT,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    const exemptions = db
      .prepare(`SELECT * FROM attendance_exemptions WHERE student_id = ? ORDER BY created_at DESC`)
      .all(studentId);

    return res.status(200).json({
      success: true,
      exemptions,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'EXEMPTIONS_FETCH_FAILED',
      message: error.message || 'Failed to fetch exemption petitions',
    });
  }
});

/**
 * GET /api/students/results
 * Continuous Internal Evaluation (CIE) test scores & weak unit triggers
 */
router.get('/results', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const results = TelemetryService.getStudentResults(studentId);
    return res.status(200).json({
      success: true,
      ...results,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'RESULTS_FETCH_FAILED',
      message: error.message || 'Failed to fetch student results',
    });
  }
});

/**
 * GET /api/students/results/pdf
 * Official Semester Grade Card & Result Transcript PDF directly generated in backend from SQLite database
 */
router.get('/results/pdf', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();
    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }

    const cieRows = db.prepare(`
      SELECT cm.*, c.code as course_code, c.title as course_title, c.credits
      FROM cie_marks cm
      JOIN courses c ON cm.course_id = c.id
      WHERE cm.student_id = ?
      ORDER BY c.code ASC
    `).all(studentId) as any[];

    let totalQualityPoints = 0;
    let totalCredits = 0;

    const results = cieRows.map((r) => {
      const total = Number(r.total_internal);
      let grade = 'F';
      let points = 0;
      if (total >= 45) { grade = 'O'; points = 10; }
      else if (total >= 40) { grade = 'A+'; points = 9; }
      else if (total >= 35) { grade = 'A'; points = 8; }
      else if (total >= 30) { grade = 'B+'; points = 7; }
      else if (total >= 25) { grade = 'B'; points = 6; }
      else { grade = 'F'; points = 0; }

      totalCredits += r.credits;
      totalQualityPoints += (points * r.credits);

      return {
        courseCode: r.course_code,
        courseTitle: r.course_title,
        credits: r.credits,
        unitTest1: r.unit_test_1,
        unitTest2: r.unit_test_2,
        assignmentScore: r.assignment_score,
        totalInternal: total,
        maxInternal: r.max_internal || 50,
        status: total >= 25 ? 'PASS' : 'REMEDIAL',
        grade,
        points,
      };
    });

    const sgpa = totalCredits > 0 ? Number((totalQualityPoints / totalCredits).toFixed(2)) : 8.5;
    const cgpa = 8.42;

    const outPath = path.resolve(process.cwd(), 'uploads', 'transcripts', `transcript_${student.enrollment_id}.pdf`);
    await PDFService.generateResultTranscriptPDF(
      {
        fullName: student.full_name,
        enrollmentId: student.enrollment_id,
        department: student.department,
        semester: student.semester || 5,
        section: student.section || 'A',
      },
      results,
      sgpa,
      cgpa,
      '2026-27',
      outPath
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="CIE_GradeCard_${student.enrollment_id}.pdf"`);
    return res.sendFile(outPath);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to generate result transcript PDF' });
  }
});

/**
 * GET /api/students/fees
 * Semester tuition, lab, library fee ledger in ₹ INR
 */
router.get('/fees', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const feesData = TelemetryService.getStudentFees(studentId);
    return res.status(200).json({
      success: true,
      currency: 'INR',
      currencySymbol: '₹',
      ...feesData,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'FEES_FETCH_FAILED',
      message: error.message || 'Failed to fetch fee records',
    });
  }
});

const feePaymentSchema = z.object({
  feeId: z.string().optional(),
  amount: z.number().refine((val) => val > 0, {
    message: 'Fee payment amount must be greater than zero (₹)',
  }),
  paymentMethod: z.string().default('CARD'),
});

/**
 * POST /api/students/fees/pay
 * Payment processing with ₹ receipt generation and validation
 */
router.post('/fees/pay', (req: AuthenticatedRequest, res: Response) => {
  const parseResult = feePaymentSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      code: 'INVALID_AMOUNT',
      message: 'Zero or negative fee value is rejected. Amount must be positive.',
      details: parseResult.error.errors,
    });
  }

  const { feeId, amount, paymentMethod } = parseResult.data;
  const studentId = resolveStudentId(req);
  const db = getDb();

  // Find fee record
  let feeRecord: any;
  if (feeId) {
    feeRecord = db.prepare('SELECT * FROM fee_records WHERE id = ?').get(feeId);
  } else {
    feeRecord = db
      .prepare('SELECT * FROM fee_records WHERE student_id = ? AND balance_due > 0 ORDER BY semester DESC LIMIT 1')
      .get(studentId);
  }

  const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  if (feeRecord) {
    const newPaid = feeRecord.amount_paid + amount;
    const newBalance = Math.max(0, feeRecord.total_amount - newPaid);
    const newStatus = newBalance === 0 ? 'PAID' : 'PARTIAL';

    db.prepare(`
      UPDATE fee_records 
      SET amount_paid = ?, balance_due = ?, status = ?, payment_date = ?, receipt_number = ?
      WHERE id = ?
    `).run(newPaid, newBalance, newStatus, now, receiptNumber, feeRecord.id);
  }

  return res.status(200).json({
    success: true,
    message: `Payment of ₹${amount.toLocaleString('en-IN')} processed successfully`,
    receipt: {
      receiptNumber,
      amount,
      formattedAmount: `₹${amount.toLocaleString('en-IN')}`,
      paymentDate: now,
      paymentMethod,
      studentId,
      status: 'PAID',
    },
  });
});

/**
 * GET /api/students/fees/receipt/pdf
 * GET /api/students/fees/receipt/:receiptNumber/pdf
 * Official Fee Payment Receipt PDF directly generated in backend from SQLite database
 */
router.get(['/fees/receipt/pdf', '/fees/receipt/:receiptNumber/pdf'], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const receiptNumber = req.params.receiptNumber;
    const db = getDb();
    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    
    let feeRecord: any;
    if (receiptNumber) {
      feeRecord = db.prepare('SELECT * FROM fee_records WHERE receipt_number = ? OR (student_id = ? AND receipt_number IS NOT NULL)').get(receiptNumber, studentId) as any;
    } else {
      feeRecord = db.prepare('SELECT * FROM fee_records WHERE student_id = ? AND receipt_number IS NOT NULL ORDER BY id DESC LIMIT 1').get(studentId) as any;
    }

    if (!student || !feeRecord) {
      return res.status(404).json({ success: false, message: 'Fee record or student not found' });
    }

    // Check active hostel allocation
    let activeHostel: any = null;
    try {
      activeHostel = db.prepare(`
        SELECT a.id, a.room_id, a.bed_number, r.block_name, r.room_number, r.room_type, r.fee_per_semester
        FROM hostel_allocations a
        JOIN hostel_rooms r ON a.room_id = r.id
        WHERE a.student_id = ? AND a.status = 'ACTIVE'
      `).get(studentId) as any;
    } catch (e) {}

    // Check active transport pass
    let activeTransport: any = null;
    try {
      activeTransport = db.prepare(`
        SELECT p.id, p.pass_number, p.valid_until, p.pickup_point, r.route_number, r.route_name
        FROM transport_passes p
        JOIN transport_routes r ON p.route_id = r.id
        WHERE p.student_id = ? AND p.status = 'ACTIVE'
      `).get(studentId) as any;
    } catch (e) {}

    const hasHostel = Boolean(activeHostel);
    const hostelFee = activeHostel ? (Number(activeHostel.fee_per_semester) || 35000) : 0;
    const hostelDetails = activeHostel ? {
      blockName: activeHostel.block_name || 'Block A',
      roomNumber: activeHostel.room_number || '304',
    } : null;

    const hasTransport = Boolean(activeTransport);
    const transportFee = hasTransport ? 14000 : 0;
    const transportDetails = activeTransport ? {
      routeNumber: activeTransport.route_number || 'R-04',
      routeName: activeTransport.route_name || 'North Ring Road Express',
    } : null;

    const courseBase = Number(feeRecord.tuition_fee) + Number(feeRecord.exam_fee) + Number(feeRecord.lab_fee) + Number(feeRecord.library_fee);
    const dynamicTotal = courseBase + hostelFee + transportFee;
    const dynamicBalance = Math.max(0, dynamicTotal - Number(feeRecord.amount_paid));

    const outPath = path.resolve(process.cwd(), 'uploads', 'receipts', `receipt_${feeRecord.receipt_number}.pdf`);
    await PDFService.generateFeeReceiptPDF(
      {
        fullName: student.full_name,
        enrollmentId: student.enrollment_id,
        department: student.department,
        semester: student.semester || 5,
      },
      {
        receiptNumber: feeRecord.receipt_number,
        paymentDate: feeRecord.payment_date || new Date().toISOString(),
        paymentMethod: 'UPI / NetBanking / Razorpay',
        academicYear: feeRecord.academic_year || '2026-27',
        tuitionFee: Number(feeRecord.tuition_fee),
        examFee: Number(feeRecord.exam_fee),
        labFee: Number(feeRecord.lab_fee),
        libraryFee: Number(feeRecord.library_fee),
        hostelFee,
        hostelDetails,
        hasHostel,
        transportFee,
        transportDetails,
        hasTransport,
        totalAmount: dynamicTotal,
        amountPaid: Number(feeRecord.amount_paid),
        balanceDue: dynamicBalance,
        status: dynamicBalance === 0 ? 'PAID' : (Number(feeRecord.amount_paid) > 0 ? 'PARTIAL' : 'PENDING'),
      },
      outPath
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="FeeReceipt_${feeRecord.receipt_number}.pdf"`);
    return res.sendFile(outPath);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to generate fee receipt PDF' });
  }
});

/**
 * GET /api/students/assignments
 * Enrolled course assignments with teacher question PDF and submission status
 */
router.get('/assignments', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const assignments = db.prepare(`
      SELECT 
        a.id, a.course_id, a.title, a.description, a.unit_number, a.due_date, a.max_marks, a.teacher_pdf_url,
        c.code as course_code, c.title as course_title,
        s.id as submission_id, s.submitted_at, s.text_content, s.code_snippet, s.similarity_score,
        s.faculty_review_status, s.total_marks_awarded, s.overall_feedback, s.student_pdf_url
      FROM enrollments e
      JOIN assignments a ON e.course_id = a.course_id
      JOIN courses c ON a.course_id = c.id
      LEFT JOIN assignment_submissions s ON a.id = s.assignment_id AND s.student_id = e.student_id
      WHERE e.student_id = ?
      ORDER BY a.due_date ASC
    `).all(studentId) as any[];

    const result = assignments.map((row) => ({
      id: row.id,
      courseId: row.course_id,
      courseCode: row.course_code,
      courseTitle: row.course_title,
      title: row.title,
      description: row.description,
      unitNumber: row.unit_number,
      dueDate: row.due_date,
      maxMarks: row.max_marks,
      teacherPdfUrl: row.teacher_pdf_url,
      status: row.submission_id ? 'SUBMITTED' : 'PENDING',
      submission: row.submission_id ? {
        id: row.submission_id,
        submittedAt: row.submitted_at,
        textContent: row.text_content,
        codeSnippet: row.code_snippet,
        similarityScore: row.similarity_score,
        reviewStatus: row.faculty_review_status,
        marksAwarded: row.total_marks_awarded,
        feedback: row.overall_feedback,
        studentPdfUrl: row.student_pdf_url,
      } : null,
    }));

    return res.status(200).json({ success: true, assignments: result });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch assignments' });
  }
});

const submitAssignmentSchema = z.object({
  textContent: z.string().min(1, 'Solution text or explanation is required'),
  codeSnippet: z.string().optional().default(''),
});

/**
 * POST /api/students/assignments/:id/submit
 * Submit student solution with backend PDF generation
 */
router.post('/assignments/:id/submit', validateBody(submitAssignmentSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const assignmentId = req.params.id;
    const { textContent, codeSnippet } = req.body;
    const db = getDb();

    const assignment = db.prepare(`
      SELECT a.*, c.code as course_code, c.title as course_title
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      WHERE a.id = ?
    `).get(assignmentId) as any;

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const subId = `sub-${student.enrollment_id.toLowerCase()}-${assignment.course_code.toLowerCase()}-${Date.now()}`;
    const studentPdfName = `submission_${student.enrollment_id.toLowerCase()}_${assignment.course_code.toLowerCase()}_${Date.now()}.pdf`;
    const studentPdfPath = path.resolve(process.cwd(), 'uploads', 'submissions', studentPdfName);

    await PDFService.generateStudentSubmissionPDF(
      student.full_name,
      student.enrollment_id,
      assignment.course_code,
      assignment.course_title,
      assignment.title,
      textContent,
      codeSnippet || '// No code submitted',
      studentPdfPath
    );

    const pdfUrl = `/uploads/submissions/${studentPdfName}`;

    db.prepare(`
      INSERT OR REPLACE INTO assignment_submissions (
        id, course_id, assignment_id, assignment_title, student_id, submitted_at,
        text_content, code_snippet, similarity_score, rubric_json, overall_feedback,
        faculty_review_status, total_marks_awarded, total_max_marks, student_pdf_url
      ) VALUES (?, ?, ?, ?, ?, datetime('now'), ?, ?, 2.5, '[]', null, 'PENDING', null, ?, ?)
    `).run(
      subId,
      assignment.course_id,
      assignment.id,
      assignment.title,
      studentId,
      textContent,
      codeSnippet,
      assignment.max_marks,
      pdfUrl
    );

    return res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully with official submission PDF generated.',
      submissionId: subId,
      studentPdfUrl: pdfUrl,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to submit assignment' });
  }
});

/**
 * GET /api/students/exams/schedule
 * Examination timetable
 */
router.get('/exams/schedule', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const schedules = db.prepare(`
      SELECT es.*, c.code as course_code, c.title as course_title, c.credits
      FROM enrollments e
      JOIN exam_schedules es ON e.course_id = es.course_id
      JOIN courses c ON es.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY es.exam_date ASC, es.start_time ASC
    `).all(studentId) as any[];

    return res.status(200).json({ success: true, schedules });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch exam schedules' });
  }
});

/**
 * GET /api/students/exams/registration
 * Exam form eligibility & registration status
 */
router.get('/exams/registration', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const registration = db.prepare(`
      SELECT * FROM exam_registrations
      WHERE student_id = ? AND semester = 5
      LIMIT 1
    `).get(studentId) as any;

    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    const feeRecord = db.prepare('SELECT * FROM fee_records WHERE student_id = ? AND semester = 5').get(studentId) as any;

    return res.status(200).json({
      success: true,
      isRegistered: Boolean(registration),
      registration: registration || null,
      hallTicketUrl: registration ? `/uploads/halltickets/hallticket_${student?.enrollment_id}.pdf` : null,
      eligibility: {
        feesCleared: feeRecord ? feeRecord.status === 'PAID' || feeRecord.amount_paid >= 50000 : true,
        condonationStatus: 'ELIGIBLE_WITH_CONDONATION',
        eligible: true,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch exam registration' });
  }
});

/**
 * POST /api/students/exams/register
 * Submit exam form for semester & generate Hall Ticket
 */
router.post('/exams/register', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();
    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const hallTicketCode = `HT-2026-CSE-${student.enrollment_id.slice(-4)}`;
    const regId = `reg-${student.id}-sem5`;

    db.prepare(`
      INSERT OR REPLACE INTO exam_registrations (id, student_id, semester, academic_year, status, hall_ticket_code, registered_at)
      VALUES (?, ?, 5, '2026-27', 'REGISTERED', ?, datetime('now'))
    `).run(regId, studentId, hallTicketCode);

    // Generate Hall Ticket PDF
    const schedules = db.prepare(`
      SELECT es.*, c.code as course_code, c.title as course_title
      FROM enrollments e
      JOIN exam_schedules es ON e.course_id = es.course_id
      JOIN courses c ON es.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY es.exam_date ASC
    `).all(studentId) as any[];

    const mapped = schedules.map((s) => ({
      courseCode: s.course_code,
      courseTitle: s.course_title,
      examDate: s.exam_date,
      startTime: s.start_time,
      endTime: s.end_time,
      hall: s.hall,
    }));

    const htPdfPath = path.resolve(process.cwd(), 'uploads', 'halltickets', `hallticket_${student.enrollment_id}.pdf`);
    await PDFService.generateHallTicketPDF(
      {
        fullName: student.full_name,
        enrollmentId: student.enrollment_id,
        department: student.department,
        semester: student.semester || 5,
        section: student.section || 'A',
      },
      {
        hallTicketCode,
        academicYear: '2026-27',
        registeredAt: new Date().toISOString(),
      },
      mapped,
      htPdfPath
    );

    return res.status(200).json({
      success: true,
      message: 'Exam registration submitted successfully. Hall Ticket issued.',
      hallTicketCode,
      hallTicketUrl: `/uploads/halltickets/hallticket_${student.enrollment_id}.pdf`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Exam registration failed' });
  }
});

/**
 * GET /api/students/exams/hall-ticket/pdf
 * Official Hall Ticket / Admit Card PDF download
 */
router.get('/exams/hall-ticket/pdf', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();
    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const registration = db.prepare(`
      SELECT * FROM exam_registrations WHERE student_id = ? AND semester = 5
    `).get(studentId) as any;

    const hallTicketCode = registration?.hall_ticket_code || `HT-2026-CSE-${student.enrollment_id.slice(-4)}`;

    const schedules = db.prepare(`
      SELECT es.*, c.code as course_code, c.title as course_title
      FROM enrollments e
      JOIN exam_schedules es ON e.course_id = es.course_id
      JOIN courses c ON es.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY es.exam_date ASC
    `).all(studentId) as any[];

    const mapped = schedules.map((s) => ({
      courseCode: s.course_code,
      courseTitle: s.course_title,
      examDate: s.exam_date,
      startTime: s.start_time,
      endTime: s.end_time,
      hall: s.hall,
    }));

    const htPdfPath = path.resolve(process.cwd(), 'uploads', 'halltickets', `hallticket_${student.enrollment_id}.pdf`);
    await PDFService.generateHallTicketPDF(
      {
        fullName: student.full_name,
        enrollmentId: student.enrollment_id,
        department: student.department,
        semester: student.semester || 5,
        section: student.section || 'A',
      },
      {
        hallTicketCode,
        academicYear: '2026-27',
        registeredAt: registration?.registered_at || new Date().toISOString(),
      },
      mapped,
      htPdfPath
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="HallTicket_${student.enrollment_id}.pdf"`);
    return res.sendFile(htPdfPath);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to download hall ticket' });
  }
});

/**
 * Standard Courses Registry for Semester-Wise Curriculum (Semesters 1 - 8)
 */
const SEMESTER_COURSES_CATALOG: Record<number, { code: string; title: string; credits: number; category: string }[]> = {
  1: [
    { code: 'MA101', title: 'Linear Algebra & Calculus', credits: 4, category: 'Basic Science' },
    { code: 'PH101', title: 'Engineering Physics & Quantum Mechanics', credits: 4, category: 'Basic Science' },
    { code: 'CS101', title: 'Problem Solving & C Programming', credits: 4, category: 'Engineering Science' },
    { code: 'EE101', title: 'Basic Electrical & Electronics Engineering', credits: 3, category: 'Engineering Science' },
    { code: 'EN101', title: 'Technical English & Professional Communication', credits: 2, category: 'Humanities' },
  ],
  2: [
    { code: 'MA102', title: 'Differential Equations & Complex Analysis', credits: 4, category: 'Basic Science' },
    { code: 'CH101', title: 'Engineering Chemistry & Materials Science', credits: 3, category: 'Basic Science' },
    { code: 'CS102', title: 'Data Structures & Fundamentals', credits: 4, category: 'Program Core' },
    { code: 'ME101', title: 'Engineering Mechanics & Graphics', credits: 3, category: 'Engineering Science' },
    { code: 'CS104', title: 'Digital Logic & Computer Organization', credits: 3, category: 'Program Core' },
  ],
  3: [
    { code: 'MA201', title: 'Discrete Mathematics & Graph Theory', credits: 4, category: 'Basic Science' },
    { code: 'CS301', title: 'Object-Oriented Programming with Java', credits: 4, category: 'Program Core' },
    { code: 'CS302', title: 'Computer Architecture & Organization', credits: 4, category: 'Program Core' },
    { code: 'CS303', title: 'Theory of Computation & Automata', credits: 3, category: 'Program Core' },
    { code: 'CS304', title: 'Software Engineering Methodologies', credits: 3, category: 'Program Core' },
  ],
  4: [
    { code: 'MA202', title: 'Probability, Statistics & Random Processes', credits: 4, category: 'Basic Science' },
    { code: 'CS401', title: 'Design and Analysis of Algorithms', credits: 4, category: 'Program Core' },
    { code: 'CS402', title: 'Database Management Systems & SQL', credits: 4, category: 'Program Core' },
    { code: 'CS403', title: 'Computer Networks & Internet Protocols', credits: 4, category: 'Program Core' },
    { code: 'CS404', title: 'Microprocessors & Embedded Systems', credits: 3, category: 'Program Core' },
  ],
  5: [
    { code: 'CS501', title: 'Deep Learning & Neural Architectures', credits: 4, category: 'Program Core' },
    { code: 'CS502', title: 'Design & Analysis of Algorithms', credits: 4, category: 'Program Core' },
    { code: 'CS503', title: 'Database Engineering & Distributed Systems', credits: 3, category: 'Program Core' },
    { code: 'CS504', title: 'Operating Systems & System Programming', credits: 4, category: 'Program Core' },
    { code: 'CS505', title: 'Artificial Intelligence & Knowledge Systems', credits: 3, category: 'Program Core' },
  ],
  6: [
    { code: 'CS601', title: 'Cloud Computing & Distributed DevOps', credits: 4, category: 'Program Core' },
    { code: 'CS602', title: 'Cryptography & Network Security', credits: 4, category: 'Program Core' },
    { code: 'CS603', title: 'Natural Language Processing & LLMs', credits: 3, category: 'Professional Elective' },
    { code: 'CS604', title: 'Compiler Design & Program Analysis', credits: 4, category: 'Program Core' },
    { code: 'CS605', title: 'Full-Stack Web Engineering', credits: 3, category: 'Professional Elective' },
  ],
};

/**
 * GET /api/students/exams/form-details/:semester
 * Fetch details needed to display and download exam form for a selected semester
 */
router.get('/exams/form-details/:semester', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const semesterParam = Array.isArray(req.params.semester) ? req.params.semester[0] : req.params.semester;
    const semester = parseInt(semesterParam, 10) || 5;
    const db = getDb();

    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const feeRecord = db.prepare(`
      SELECT * FROM fee_records WHERE student_id = ? AND semester = ?
    `).get(studentId, semester) as any;

    const rawSubjects = SEMESTER_COURSES_CATALOG[semester] || SEMESTER_COURSES_CATALOG[5];
    const examFee = feeRecord?.exam_fee || 3500;
    const feeStatus = feeRecord?.status || 'PENDING';

    const registration = db.prepare(`
      SELECT * FROM exam_registrations WHERE student_id = ? AND semester = ?
    `).get(studentId, semester) as any;

    return res.status(200).json({
      success: true,
      semester,
      academicYear: feeRecord?.academic_year || (semester >= 5 ? '2026-27' : semester >= 3 ? '2025-26' : '2024-25'),
      examFee,
      feeStatus,
      receiptNumber: feeRecord?.receipt_number || null,
      paymentDate: feeRecord?.payment_date || null,
      isRegistered: Boolean(registration),
      registration: registration || null,
      subjects: rawSubjects,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch exam form details' });
  }
});

/**
 * GET /api/students/exams/form/:semester/pdf
 * Official backend vector PDF generation for Semester Examination Registration Form
 * Pulls student and fee status directly from SQLite database.
 */
router.get('/exams/form/:semester/pdf', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const semesterParam = Array.isArray(req.params.semester) ? req.params.semester[0] : req.params.semester;
    const semester = parseInt(semesterParam, 10) || 5;
    const db = getDb();

    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const feeRecord = db.prepare(`
      SELECT * FROM fee_records WHERE student_id = ? AND semester = ?
    `).get(studentId, semester) as any;

    const examFee = feeRecord?.exam_fee || (semester >= 5 ? 5000 : 3500);
    const feeStatus: 'PAID' | 'PENDING' | 'PARTIAL' = feeRecord?.status === 'PAID' ? 'PAID' : 'PENDING';
    const academicYear = feeRecord?.academic_year || (semester >= 5 ? '2026-27' : semester >= 3 ? '2025-26' : '2024-25');

    // Query courses for semester
    const rawSubjects = SEMESTER_COURSES_CATALOG[semester] || SEMESTER_COURSES_CATALOG[5];
    const subjects = rawSubjects.map((s) => ({
      courseCode: s.code,
      courseTitle: s.title,
      credits: s.credits,
      category: s.category,
    }));

    const formNumber = `EXAM-FORM-SEM${semester}-${student.enrollment_id.slice(-4)}`;
    const outPdfName = `ExamForm_Sem${semester}_${student.enrollment_id}.pdf`;
    const outPdfPath = path.resolve(process.cwd(), 'uploads', 'examforms', outPdfName);

    await PDFService.generateExamFormPDF(
      {
        fullName: student.full_name,
        enrollmentId: student.enrollment_id,
        department: student.department,
        semester,
        section: student.section || 'A',
        academicYear,
      },
      {
        examType: `Semester ${semester} Final Examination`,
        examFee,
        feeStatus,
        receiptNumber: feeRecord?.receipt_number || null,
        paymentDate: feeRecord?.payment_date || null,
        formNumber,
        submissionDate: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      },
      subjects,
      outPdfPath
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${outPdfName}"`);
    return res.sendFile(outPdfPath);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to generate exam form PDF' });
  }
});

/**
 * GET /api/students/exams/form/pdf
 * Default to current semester exam form PDF
 */
router.get('/exams/form/pdf', (req: AuthenticatedRequest, res: Response) => {
  const studentId = resolveStudentId(req);
  const db = getDb();
  const student = db.prepare('SELECT semester FROM users WHERE id = ?').get(studentId) as any;
  const sem = student?.semester || 5;
  res.redirect(`/api/students/exams/form/${sem}/pdf`);
});

const generateRecoverySchema = z.object({
  courseId: z.string().min(1, 'Course ID or Code is required'),
  triggerReason: z.enum(['ATTENDANCE_SHORTAGE', 'WEAK_INTERNAL_MARKS']).optional(),
  studentId: z.string().optional(),
});

/**
 * GET /api/students/recovery-pack/:courseId
 * Retrieve or dynamically generate Recovery Study Pack for attendance shortage or weak marks
 */
router.get('/recovery-pack/:courseId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const courseId = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;

    let pack = TelemetryService.getRecoveryPack(studentId, courseId);
    if (!pack) {
      pack = await TelemetryService.generateRecoveryPack(studentId, courseId);
    }

    return res.status(200).json({
      success: true,
      recoveryPack: pack,
      ...pack,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      error: 'RECOVERY_PACK_ERROR',
      message: error.message || 'Failed to retrieve recovery pack',
    });
  }
});

/**
 * POST /api/students/recovery-pack/generate
 * On-demand synthesize targeted Recovery Study Pack
 */
router.post('/recovery-pack/generate', validateBody(generateRecoverySchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = req.body.studentId || resolveStudentId(req);
    const pack = await TelemetryService.generateRecoveryPack(
      studentId,
      req.body.courseId,
      req.body.triggerReason
    );

    return res.status(200).json({
      success: true,
      message: 'Recovery Study Pack generated successfully',
      recoveryPack: pack,
      ...pack,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      error: 'RECOVERY_PACK_GENERATION_FAILED',
      message: error.message || 'Failed to generate recovery study pack',
    });
  }
});

export default router;
