import { Router, Request, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { z } from 'zod';

const router = Router();
router.use(authenticateJwt);

// Helper to resolve student ID
function resolveStudentId(req: AuthenticatedRequest): string {
  if (req.user?.role === 'STUDENT') {
    return req.user.id;
  }
  return (req.query.studentId as string) || req.user?.id || 'user-stu-01';
}

/**
 * GET /api/finance/overview
 * Executive Financial Dashboard KPIs & Department Ledger Breakdown
 */
router.get('/overview', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();

    // 1. Core KPIs
    const kpiSummary = db.prepare(`
      SELECT 
        COALESCE(SUM(total_amount), 0) as totalAssessed,
        COALESCE(SUM(amount_paid), 0) as totalCollected,
        COALESCE(SUM(balance_due), 0) as totalOutstanding
      FROM fee_records
    `).get() as any;

    const scholarshipTotal = db.prepare(`
      SELECT COALESCE(SUM(waiver_amount), 0) as totalWaivers
      FROM scholarship_concessions
      WHERE status = 'APPROVED_FINANCE'
    `).get() as any;

    const defaulterCount = db.prepare(`
      SELECT COUNT(DISTINCT student_id) as count
      FROM fee_records
      WHERE balance_due > 0
    `).get() as any;

    const collectionRate = kpiSummary.totalAssessed > 0
      ? Number(((kpiSummary.totalCollected / kpiSummary.totalAssessed) * 100).toFixed(1))
      : 0;

    // 2. Department Breakdown
    const deptRows = db.prepare(`
      SELECT 
        u.department,
        COUNT(DISTINCT u.id) as totalStudents,
        COALESCE(SUM(f.total_amount), 0) as assessedAmount,
        COALESCE(SUM(f.amount_paid), 0) as collectedAmount,
        COALESCE(SUM(f.balance_due), 0) as outstandingAmount,
        SUM(CASE WHEN f.balance_due > 0 THEN 1 ELSE 0 END) as defaultersCount
      FROM users u
      LEFT JOIN fee_records f ON u.id = f.student_id
      WHERE u.role = 'STUDENT'
      GROUP BY u.department
    `).all() as any[];

    const departmentBreakdown = deptRows.map((r) => ({
      department: r.department,
      totalStudents: r.totalStudents,
      assessedAmount: r.assessedAmount,
      collectedAmount: r.collectedAmount,
      outstandingAmount: r.outstandingAmount,
      defaultersCount: r.defaultersCount,
      recoveryRate: r.assessedAmount > 0
        ? Number(((r.collectedAmount / r.assessedAmount) * 100).toFixed(1))
        : 0,
    }));

    // 3. Recent Ledger Transactions
    const recentLedger = db.prepare(`
      SELECT * FROM financial_ledger_entries
      ORDER BY voucher_date DESC
      LIMIT 10
    `).all();

    // 4. Pending Scholarship Applications Queue
    const pendingScholarships = db.prepare(`
      SELECT s.*, u.full_name as student_name, u.enrollment_id, u.department
      FROM scholarship_concessions s
      JOIN users u ON s.student_id = u.id
      ORDER BY s.applied_at DESC
    `).all();

    return res.json({
      success: true,
      kpis: {
        totalAssessed: kpiSummary.totalAssessed,
        totalCollected: kpiSummary.totalCollected,
        totalOutstanding: kpiSummary.totalOutstanding,
        totalScholarshipsDisbursed: scholarshipTotal.totalWaivers,
        collectionRate,
        defaulterCount: defaulterCount.count,
      },
      departmentBreakdown,
      recentLedger,
      pendingScholarships,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/finance/my-ledger
 * Personalized Student Fee Ledger, Installments Schedule & Concessions
 */
router.get('/my-ledger', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    // 1. Fee record
    const feeRecord = db.prepare(`
      SELECT * FROM fee_records
      WHERE student_id = ?
      ORDER BY semester DESC
      LIMIT 1
    `).get(studentId) as any;

    if (!feeRecord) {
      return res.status(404).json({ success: false, message: 'Fee record not found for student' });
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
      roomType: activeHostel.room_type || 'Double Occupancy (AC)',
      feePerSemester: hostelFee,
    } : null;

    const hasTransport = Boolean(activeTransport);
    const transportFee = hasTransport ? 14000 : 0;
    const transportDetails = activeTransport ? {
      routeNumber: activeTransport.route_number || 'R-04',
      routeName: activeTransport.route_name || 'North Ring Road Express',
      passNumber: activeTransport.pass_number || 'BUS-2026-004',
      feeAmount: transportFee,
    } : null;

    const serviceCategory = (hasHostel && hasTransport)
      ? 'HOSTEL_AND_TRANSPORT'
      : hasHostel
      ? 'HOSTELLER'
      : hasTransport
      ? 'DAY_SCHOLAR_TRANSPORT'
      : 'DAY_SCHOLAR_DIRECT';

    const courseBase = Number(feeRecord.tuition_fee) + Number(feeRecord.exam_fee) + Number(feeRecord.lab_fee) + Number(feeRecord.library_fee);
    const dynamicTotal = courseBase + hostelFee + transportFee;
    const dynamicBalance = Math.max(0, dynamicTotal - Number(feeRecord.amount_paid));

    feeRecord.tuition_fee = Number(feeRecord.tuition_fee);
    feeRecord.exam_fee = Number(feeRecord.exam_fee);
    feeRecord.lab_fee = Number(feeRecord.lab_fee);
    feeRecord.library_fee = Number(feeRecord.library_fee);
    feeRecord.hostel_fee = hostelFee;
    feeRecord.transport_fee = transportFee;
    feeRecord.has_hostel = hasHostel;
    feeRecord.has_transport = hasTransport;
    feeRecord.hostel_details = hostelDetails;
    feeRecord.transport_details = transportDetails;
    feeRecord.service_category = serviceCategory;
    feeRecord.total_amount = dynamicTotal;
    feeRecord.balance_due = dynamicBalance;
    feeRecord.status = dynamicBalance === 0 ? 'PAID' : (Number(feeRecord.amount_paid) > 0 ? 'PARTIAL' : 'PENDING');

    // 2. Installments
    const installments = db.prepare(`
      SELECT * FROM fee_installments
      WHERE fee_record_id = ?
      ORDER BY installment_number ASC
    `).all(feeRecord.id);

    // 3. Concessions & Scholarships
    const scholarships = db.prepare(`
      SELECT * FROM scholarship_concessions
      WHERE student_id = ?
      ORDER BY applied_at DESC
    `).all(studentId);

    // 4. Late fee accruals
    const lateFees = db.prepare(`
      SELECT * FROM late_fee_accruals
      WHERE student_id = ?
      ORDER BY created_at DESC
    `).all(studentId);

    // 5. Transaction history
    const transactions = db.prepare(`
      SELECT * FROM financial_ledger_entries
      WHERE student_id = ?
      ORDER BY voucher_date DESC
    `).all(studentId);

    return res.json({
      success: true,
      feeRecord,
      installments,
      scholarships,
      lateFees,
      transactions,
      hasHostel,
      hasTransport,
      hostelFee,
      transportFee,
      hostelDetails,
      transportDetails,
      serviceCategory,
      courseOnlyDues: !hasHostel && !hasTransport,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/finance/installments/pay
 * Settle a specific installment tranche via online payment gateway
 */
const payInstallmentSchema = z.object({
  installmentId: z.string(),
  paymentMethod: z.enum(['UPI_QR', 'NETBANKING', 'DEBIT_CARD', 'CREDIT_CARD', 'BANK_CHALLAN']),
  gatewayRef: z.string().optional(),
});

router.post('/installments/pay', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = payInstallmentSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const { installmentId, paymentMethod, gatewayRef } = parse.data;
    const db = getDb();

    const inst = db.prepare('SELECT * FROM fee_installments WHERE id = ?').get(installmentId) as any;
    if (!inst) {
      return res.status(404).json({ success: false, message: 'Installment tranche not found' });
    }

    if (inst.status === 'PAID') {
      return res.status(400).json({ success: false, message: 'Installment is already fully paid' });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const receiptNum = `REC-2026-TR${inst.installment_number}-${Math.floor(1000 + Math.random() * 9000)}`;
    const txnRef = gatewayRef || `GW-${paymentMethod}-${Date.now()}`;

    // 1. Update installment
    db.prepare(`
      UPDATE fee_installments
      SET paid_amount = amount, status = 'PAID', paid_date = ?, receipt_number = ?
      WHERE id = ?
    `).run(now, receiptNum, inst.id);

    // 2. Update fee_record
    const feeRec = db.prepare('SELECT * FROM fee_records WHERE id = ?').get(inst.fee_record_id) as any;
    if (feeRec) {
      const newPaid = feeRec.amount_paid + inst.amount;
      const newBalance = Math.max(0, feeRec.total_amount - newPaid);
      const newStatus = newBalance === 0 ? 'PAID' : 'PARTIAL';

      db.prepare(`
        UPDATE fee_records
        SET amount_paid = ?, balance_due = ?, status = ?, payment_date = ?, receipt_number = ?
        WHERE id = ?
      `).run(newPaid, newBalance, newStatus, now, receiptNum, feeRec.id);
    }

    // 3. Post to Financial Ledger Daybook
    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(inst.student_id) as any;
    const voucherId = `vch-${Date.now()}-${Math.floor(Math.random() * 100)}`;
    const voucherNum = `TXN-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    db.prepare(`
      INSERT INTO financial_ledger_entries (
        id, voucher_number, voucher_type, voucher_date, student_id, enrollment_id, student_name,
        department, debit_account, credit_account, amount, narration, payment_channel, transaction_ref,
        exported_to_tally, exported_to_sap, created_at
      ) VALUES (?, ?, 'RECEIPT', ?, ?, ?, ?, ?, 'Razorpay / HDFC Core Collection A/c', 'Tuition & Academic Dues A/c', ?, ?, ?, ?, 0, 0, ?)
    `).run(
      voucherId,
      voucherNum,
      now,
      student.id,
      student.enrollment_id,
      student.full_name,
      student.department,
      inst.amount,
      `Settlement of ${inst.title} via ${paymentMethod} (${receiptNum})`,
      paymentMethod,
      txnRef,
      now
    );

    return res.json({
      success: true,
      message: `Installment tranche of ₹${inst.amount.toLocaleString('en-IN')} paid successfully!`,
      receiptNumber: receiptNum,
      transactionRef: txnRef,
      paidAt: now,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/finance/scholarships/apply
 * Submit application for Merit or Need-based fee concession
 */
const applyScholarshipSchema = z.object({
  scholarshipName: z.string().min(3),
  concessionType: z.enum(['MERIT', 'MEANS_NEED_BASED', 'SPORTS_QUOTA', 'STAFF_WARD', 'SPECIAL_DEAN']),
  waiverPercentage: z.number().min(5).max(100),
  incomeBracket: z.string().optional(),
  cgpa: z.number().optional(),
  documentsUrl: z.string().optional(),
});

router.post('/scholarships/apply', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = applyScholarshipSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const studentId = resolveStudentId(req);
    const db = getDb();

    const feeRec = db.prepare('SELECT * FROM fee_records WHERE student_id = ? ORDER BY semester DESC LIMIT 1').get(studentId) as any;
    const tuition = feeRec ? feeRec.tuition_fee : 65000;
    const waiverAmount = Number(((tuition * parse.data.waiverPercentage) / 100).toFixed(2));

    const id = `schol-${Date.now()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO scholarship_concessions (
        id, student_id, scholarship_name, concession_type, waiver_percentage, waiver_amount,
        status, applied_semester, academic_year, income_bracket, cgpa, documents_url, remarks,
        applied_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'SUBMITTED', ?, '2026-27', ?, ?, ?, 'Application under HOD review', ?)
    `).run(
      id,
      studentId,
      parse.data.scholarshipName,
      parse.data.concessionType,
      parse.data.waiverPercentage,
      waiverAmount,
      feeRec ? feeRec.semester : 5,
      parse.data.incomeBracket || 'Not specified',
      parse.data.cgpa || 8.0,
      parse.data.documentsUrl || '/uploads/documents/scholarship_proof.pdf',
      now
    );

    return res.json({
      success: true,
      message: `Scholarship application for ${parse.data.scholarshipName} (₹${waiverAmount.toLocaleString('en-IN')} waiver) submitted successfully.`,
      scholarshipId: id,
      waiverAmount,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/finance/scholarships/:id/review
 * HOD or Finance Admin reviews and approves/rejects concession
 */
const reviewScholarshipSchema = z.object({
  action: z.enum(['APPROVE', 'VERIFY', 'REJECT']),
  remarks: z.string().optional(),
});

router.post('/scholarships/:id/review', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = reviewScholarshipSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const { action, remarks } = parse.data;
    const db = getDb();
    const scholId = req.params.id;

    const schol = db.prepare('SELECT * FROM scholarship_concessions WHERE id = ?').get(scholId) as any;
    if (!schol) {
      return res.status(404).json({ success: false, message: 'Scholarship record not found' });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newStatus = action === 'APPROVE' ? 'APPROVED_FINANCE' : action === 'VERIFY' ? 'VERIFIED_BY_HOD' : 'REJECTED';

    db.prepare(`
      UPDATE scholarship_concessions
      SET status = ?, remarks = ?, reviewed_by = ?, reviewed_at = ?
      WHERE id = ?
    `).run(newStatus, remarks || `Action: ${action}`, req.user?.id || 'admin', now, scholId);

    // If APPROVED, credit waiver to student fee balance & create journal voucher!
    if (action === 'APPROVE') {
      const feeRec = db.prepare('SELECT * FROM fee_records WHERE student_id = ? ORDER BY semester DESC LIMIT 1').get(schol.student_id) as any;
      if (feeRec) {
        const newBalance = Math.max(0, feeRec.balance_due - schol.waiver_amount);
        const newStatus = newBalance === 0 ? 'PAID' : feeRec.status;
        db.prepare('UPDATE fee_records SET balance_due = ?, status = ? WHERE id = ?').run(newBalance, newStatus, feeRec.id);
      }

      // Add Journal voucher
      const student = db.prepare('SELECT * FROM users WHERE id = ?').get(schol.student_id) as any;
      db.prepare(`
        INSERT INTO financial_ledger_entries (
          id, voucher_number, voucher_type, voucher_date, student_id, enrollment_id, student_name,
          department, debit_account, credit_account, amount, narration, payment_channel, transaction_ref,
          exported_to_tally, exported_to_sap, created_at
        ) VALUES (?, ?, 'JOURNAL', ?, ?, ?, ?, ?, 'Institutional Scholarship Grant A/c', 'Student Dues Settlement A/c', ?, ?, 'SCHOLARSHIP_CREDIT', ?, 0, 0, ?)
      `).run(
        `vch-schol-${Date.now()}`,
        `JV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        now,
        student.id,
        student.enrollment_id,
        student.full_name,
        student.department,
        schol.waiver_amount,
        `Scholarship concession granted: ${schol.scholarship_name}`,
        `SCHOL-${schol.id}`,
        now
      );
    }

    return res.json({
      success: true,
      message: `Scholarship concession status updated to ${newStatus}.`,
      status: newStatus,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/finance/defaulters
 * Retrieve list of students with outstanding fees & overdue days
 */
router.get('/defaulters', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const dept = req.query.department as string;

    let query = `
      SELECT 
        u.id as studentId,
        u.full_name as studentName,
        u.enrollment_id as enrollmentId,
        u.email,
        u.department,
        u.semester,
        f.total_amount as totalAmount,
        f.amount_paid as amountPaid,
        f.balance_due as balanceDue,
        COALESCE(l.days_overdue, 15) as daysOverdue,
        COALESCE(l.net_payable, 750) as lateFeePenalty
      FROM users u
      JOIN fee_records f ON u.id = f.student_id
      LEFT JOIN late_fee_accruals l ON u.id = l.student_id
      WHERE f.balance_due > 0 AND u.role = 'STUDENT'
    `;

    const params: any[] = [];
    if (dept && dept !== 'ALL') {
      query += ' AND u.department = ?';
      params.push(dept);
    }
    query += ' ORDER BY f.balance_due DESC';

    const defaulters = db.prepare(query).all(...params);
    return res.json({ success: true, defaulters });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/finance/defaulters/remind
 * Dispatch SMS / WhatsApp / Email fee reminders to defaulters
 */
router.post('/defaulters/remind', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { studentIds, channel } = req.body;
    const db = getDb();
    const now = new Date().toISOString();

    const ids = Array.isArray(studentIds) && studentIds.length > 0
      ? studentIds
      : ['user-stu-03', 'user-stu-04', 'user-stu-01'];

    ids.forEach((sid) => {
      db.prepare(`
        INSERT INTO notifications (id, title, message, target_role, priority, created_at)
        VALUES (?, ?, ?, 'STUDENT', 'URGENT', ?)
      `).run(
        `notif-fee-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        'Urgent Fee Settlement Reminder',
        `Outstanding fee dues require immediate clearance before the end-semester examination hall ticket issuance deadline. Notice dispatched via ${channel || 'Omni-Channel (SMS/WhatsApp)'}.`,
        now
      );
    });

    return res.json({
      success: true,
      message: `Dispatched ${ids.length} statutory fee reminder notices via ${channel || 'Omni-Channel (SMS/WhatsApp/Portal)'}.`,
      notifiedCount: ids.length,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/finance/late-fees/waive
 * Grant administrative waiver for late fee penalties
 */
router.post('/late-fees/waive', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { lateFeeId, waiverReason } = req.body;
    const db = getDb();

    const record = db.prepare('SELECT * FROM late_fee_accruals WHERE id = ?').get(lateFeeId) as any;
    if (!record) {
      return res.status(404).json({ success: false, message: 'Late fee accrual not found' });
    }

    db.prepare(`
      UPDATE late_fee_accruals
      SET waived_amount = accrued_penalty, net_payable = 0, status = 'WAIVED',
          waiver_reason = ?, waived_by = ?
      WHERE id = ?
    `).run(waiverReason || 'Administrative Concession', req.user?.id || 'admin', lateFeeId);

    return res.json({
      success: true,
      message: `Late fee penalty of ₹${record.accrued_penalty.toLocaleString('en-IN')} waived successfully.`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/finance/export/tally
 * Export standard Tally Prime / ERP 9 XML Daybook
 */
router.get('/export/tally', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const entries = db.prepare('SELECT * FROM financial_ledger_entries ORDER BY voucher_date ASC').all() as any[];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Export Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>ACADEMIAX INSTITUTE OF TECHNOLOGY</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
`;

    entries.forEach((e) => {
      xml += `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="${e.voucher_type}" ACTION="Create">
            <DATE>${e.voucher_date.split(' ')[0].replace(/-/g, '')}</DATE>
            <VOUCHERNUMBER>${e.voucher_number}</VOUCHERNUMBER>
            <NARRATION>${e.narration} | Roll: ${e.enrollment_id} | Student: ${e.student_name}</NARRATION>
            <PARTYLEDGERNAME>${e.debit_account}</PARTYLEDGERNAME>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${e.debit_account}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-${e.amount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${e.credit_account}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${e.amount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>
`;
    });

    xml += `      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', 'attachment; filename="Tally_Daybook_2026.xml"');
    return res.send(xml);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/finance/export/sap
 * Export standard SAP ERP BAPI / RFC Posting CSV
 */
router.get('/export/sap', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const entries = db.prepare('SELECT * FROM financial_ledger_entries ORDER BY voucher_date ASC').all() as any[];

    let csv = 'DOC_DATE,PST_DATE,DOC_TYPE,COMP_CODE,CURRENCY,REF_DOC_NO,PST_KEY_DEBIT,ACCT_DEBIT,AMOUNT_DEBIT,PST_KEY_CREDIT,ACCT_CREDIT,AMOUNT_CREDIT,COST_CENTER,ITEM_TEXT\r\n';

    entries.forEach((e) => {
      const docDate = e.voucher_date.split(' ')[0].replace(/-/g, '');
      const cleanNarration = `"${e.narration.replace(/"/g, '""')}"`;
      csv += `${docDate},${docDate},DZ,1000,INR,${e.voucher_number},40,${e.debit_account},${e.amount.toFixed(2)},50,${e.credit_account},${e.amount.toFixed(2)},CC_ACADEMICS,${cleanNarration}\r\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="SAP_FI_Postings_2026.csv"');
    return res.send(csv);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
