import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import crypto from 'crypto';

const router = Router();
router.use(authenticateJwt);

// ============================================================================
// 1. TABLE INITIALIZATION & SEEDING
// ============================================================================

export function initWelfareTables() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS micro_aid_pools (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      name TEXT NOT NULL,
      total_donated REAL NOT NULL DEFAULT 0.0,
      available_balance REAL NOT NULL DEFAULT 0.0,
      sponsor_contact TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS micro_grant_requests (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      student_id TEXT NOT NULL,
      pool_id TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('MEAL_INSECURITY', 'MEDICAL_URGENT', 'STUDY_MATERIAL', 'TRANSIT_COMMUTE')),
      amount_requested REAL NOT NULL,
      justification TEXT NOT NULL,
      supporting_doc_ref TEXT,
      disbursement_type TEXT NOT NULL DEFAULT 'CAMPUS_VOUCHER' CHECK(disbursement_type IN ('CAMPUS_VOUCHER', 'DIRECT_EMERGENCY_LEDGER')),
      status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK(status IN ('SUBMITTED', 'PEER_VERIFIED', 'APPROVED_ESL', 'DISBURSED', 'REJECTED')),
      reviewer_id TEXT,
      disbursed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (pool_id) REFERENCES micro_aid_pools(id) ON DELETE RESTRICT,
      FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS campus_vouchers (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      grant_request_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      voucher_code TEXT NOT NULL UNIQUE,
      initial_value REAL NOT NULL,
      remaining_balance REAL NOT NULL,
      vendor_category TEXT NOT NULL CHECK(vendor_category IN ('CAMPUS_DINING', 'BOOKSTORE', 'HEALTH_CENTER')),
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (grant_request_id) REFERENCES micro_grant_requests(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campus_voucher_redemptions (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL DEFAULT 'default_tenant',
      voucher_id TEXT NOT NULL,
      merchant_id TEXT NOT NULL,
      amount_redeemed REAL NOT NULL,
      redemption_timestamp TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (voucher_id) REFERENCES campus_vouchers(id) ON DELETE RESTRICT
    );

    CREATE INDEX IF NOT EXISTS idx_aid_pools_tenant ON micro_aid_pools(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_grant_req_stu ON micro_grant_requests(student_id, status);
    CREATE INDEX IF NOT EXISTS idx_voucher_lookup ON campus_vouchers(voucher_code, vendor_category);
    CREATE INDEX IF NOT EXISTS idx_redemptions_voucher ON campus_voucher_redemptions(voucher_id);
  `);

  // Seed default aid pools if empty
  const poolCount = db.prepare('SELECT COUNT(*) as cnt FROM micro_aid_pools').get() as { cnt: number };
  if (poolCount.cnt === 0) {
    seedBaselineWelfareData(db);
  }
}

function seedBaselineWelfareData(db: any) {
  const insertPool = db.prepare(`
    INSERT INTO micro_aid_pools (id, tenant_id, name, total_donated, available_balance, sponsor_contact)
    VALUES (?, 'default_tenant', ?, ?, ?, ?)
  `);

  insertPool.run('pool-01', 'Class of 2005 Emergency Student Relief Escrow', 150000.0, 114000.0, 'alumni-2005-reunion@college.ac.in');
  insertPool.run('pool-02', 'Dean of Student Welfare Hostel Meal Insecurity Fund', 80000.0, 68000.0, 'welfare.dean@college.ac.in');
  insertPool.run('pool-03', 'Rotary Campus Urgent Medical Emergency Pool', 100000.0, 85000.0, 'rotary-campus@college.ac.in');

  // Seed sample past grant & voucher for Aryan Sharma (user-stu-01)
  const insertGrant = db.prepare(`
    INSERT INTO micro_grant_requests (
      id, tenant_id, student_id, pool_id, category, amount_requested, 
      justification, supporting_doc_ref, disbursement_type, status, reviewer_id, disbursed_at, created_at
    )
    VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertVoucher = db.prepare(`
    INSERT INTO campus_vouchers (
      id, tenant_id, grant_request_id, student_id, voucher_code, 
      initial_value, remaining_balance, vendor_category, expires_at, created_at
    )
    VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString();
  const fourteenDaysFuture = new Date(Date.now() + 12 * 86400000).toISOString();

  insertGrant.run(
    'grant-seed-01',
    'user-stu-01',
    'pool-02',
    'MEAL_INSECURITY',
    1500.0,
    'End of month hostel mess account renewal gap; awaiting family remittance',
    'HOSTEL-MESS-CLEARANCE-REF-09',
    'CAMPUS_VOUCHER',
    'DISBURSED',
    'user-adm-01',
    twoDaysAgo,
    twoDaysAgo
  );

  insertVoucher.run(
    'vch-seed-01',
    'grant-seed-01',
    'user-stu-01',
    'AX-MEAL-89B20F',
    1500.0,
    950.0, // Partial redemption already
    'CAMPUS_DINING',
    fourteenDaysFuture,
    twoDaysAgo
  );

  // Seed sample redemption of ₹550
  db.prepare(`
    INSERT INTO campus_voucher_redemptions (id, tenant_id, voucher_id, merchant_id, amount_redeemed, redemption_timestamp)
    VALUES (?, 'default_tenant', 'vch-seed-01', 'MERCHANT-CENTRAL-MESS-01', 550.0, ?)
  `).run('rdm-seed-01', new Date(Date.now() - 86400000).toISOString());
}

// ============================================================================
// 2. HELPER FUNCTIONS
// ============================================================================

function generateVoucherCode(category: string): string {
  let prefix = 'AX-GEN';
  if (category === 'CAMPUS_DINING' || category === 'MEAL_INSECURITY') prefix = 'AX-MEAL';
  else if (category === 'BOOKSTORE' || category === 'STUDY_MATERIAL') prefix = 'AX-BOOK';
  else if (category === 'HEALTH_CENTER' || category === 'MEDICAL_URGENT') prefix = 'AX-MED';
  else if (category === 'TRANSIT_COMMUTE') prefix = 'AX-RIDE';

  const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${randomHex}`;
}

// ============================================================================
// 3. REST API ENDPOINTS
// ============================================================================

// A. List Micro-Aid Pools
router.get('/pools', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const pools = db.prepare(`
      SELECT 
        p.*,
        (SELECT COUNT(*) FROM micro_grant_requests WHERE pool_id = p.id AND status = 'DISBURSED') as beneficiaries_count,
        (p.total_donated - p.available_balance) as total_disbursed
      FROM micro_aid_pools p
      ORDER BY p.available_balance DESC
    `).all();

    res.json({
      success: true,
      pools,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// B. Create / Top-Up Micro-Aid Pool
router.post('/pools', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const { name, amount, sponsor_contact } = req.body;

    if (!name || !amount) {
      return res.status(400).json({ success: false, error: 'name and amount are required' });
    }

    const poolId = `pool-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const initialAmount = Number(amount);

    db.prepare(`
      INSERT INTO micro_aid_pools (id, tenant_id, name, total_donated, available_balance, sponsor_contact)
      VALUES (?, 'default_tenant', ?, ?, ?, ?)
    `).run(poolId, name, initialAmount, initialAmount, sponsor_contact || null);

    const created = db.prepare('SELECT * FROM micro_aid_pools WHERE id = ?').get(poolId);

    res.json({
      success: true,
      pool: created,
      message: 'Emergency micro-aid escrow pool established successfully',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// C. Student Applies for Emergency Micro-Grant (with 4-Hour Fast-Track Rule)
router.post('/grants/apply', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const student_id = req.user?.id || 'user-stu-01';
    const { pool_id, category, amount_requested, justification, supporting_doc_ref, disbursement_type } = req.body;

    if (!category || !amount_requested || !justification) {
      return res.status(400).json({ success: false, error: 'category, amount_requested, and justification are required' });
    }

    const requested = Number(amount_requested);
    if (requested <= 0 || requested > 5000) {
      return res.status(400).json({ success: false, error: 'Emergency relief amount must be between ₹100 and ₹5,000' });
    }

    // Default pool selection if not specified
    let targetPoolId = pool_id;
    if (!targetPoolId) {
      const defaultPool = db.prepare('SELECT id FROM micro_aid_pools WHERE available_balance >= ? ORDER BY available_balance DESC LIMIT 1').get(requested) as any;
      if (!defaultPool) {
        return res.status(400).json({ success: false, error: 'No micro-aid pool has sufficient available balance for this request' });
      }
      targetPoolId = defaultPool.id;
    }

    // Check pool balance
    const pool = db.prepare('SELECT * FROM micro_aid_pools WHERE id = ?').get(targetPoolId) as any;
    if (!pool || pool.available_balance < requested) {
      return res.status(400).json({ success: false, error: 'Selected aid pool has insufficient available balance' });
    }

    const grantId = `grant-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const disburseType = disbursement_type || 'CAMPUS_VOUCHER';

    // =========================================================================
    // 4-HOUR EMERGENCY FAST-TRACK PROTOCOL:
    // If category == 'MEAL_INSECURITY' and amount <= 2000:
    // Immediate automated approval (APPROVED_ESL) & instant voucher generation!
    // =========================================================================
    const isFastTrack = (category === 'MEAL_INSECURITY' && requested <= 2000.0);

    if (isFastTrack) {
      const voucherId = `vch-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const voucherCode = generateVoucherCode('CAMPUS_DINING');
      const expiresAt = new Date(Date.now() + 14 * 86400000).toISOString(); // 14-day expiry
      const nowIso = new Date().toISOString();

      // Deduct from pool
      db.prepare('UPDATE micro_aid_pools SET available_balance = available_balance - ? WHERE id = ?').run(requested, targetPoolId);

      // Insert grant as DISBURSED
      db.prepare(`
        INSERT INTO micro_grant_requests (
          id, tenant_id, student_id, pool_id, category, amount_requested, 
          justification, supporting_doc_ref, disbursement_type, status, reviewer_id, disbursed_at, created_at
        )
        VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, 'CAMPUS_VOUCHER', 'DISBURSED', 'user-adm-01', ?, ?)
      `).run(grantId, student_id, targetPoolId, category, requested, justification, 'SYSTEM_FAST_TRACK_ARBITER', nowIso, nowIso);

      // Create campus voucher
      db.prepare(`
        INSERT INTO campus_vouchers (
          id, tenant_id, grant_request_id, student_id, voucher_code, 
          initial_value, remaining_balance, vendor_category, expires_at, created_at
        )
        VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, 'CAMPUS_DINING', ?, ?)
      `).run(voucherId, grantId, student_id, voucherCode, requested, requested, expiresAt, nowIso);

      const voucher = db.prepare('SELECT * FROM campus_vouchers WHERE id = ?').get(voucherId);
      const grant = db.prepare('SELECT * FROM micro_grant_requests WHERE id = ?').get(grantId);

      return res.json({
        success: true,
        autoApproved: true,
        grantRequest: grant,
        voucher,
        message: 'Fast-Track Protocol Activated: Emergency campus dining voucher generated instantly without waiting for committee review!',
      });
    }

    // Standard Application path
    db.prepare(`
      INSERT INTO micro_grant_requests (
        id, tenant_id, student_id, pool_id, category, amount_requested, 
        justification, supporting_doc_ref, disbursement_type, status, created_at
      )
      VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', datetime('now'))
    `).run(grantId, student_id, targetPoolId, category, requested, justification, supporting_doc_ref || null, disburseType);

    const created = db.prepare('SELECT * FROM micro_grant_requests WHERE id = ?').get(grantId);

    res.json({
      success: true,
      autoApproved: false,
      grantRequest: created,
      message: 'Emergency relief request submitted. Fast-track SLA turnaround is within 4 hours.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// D. Student Retrieves Their Grant Applications
router.get('/grants/my', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const student_id = req.user?.id || 'user-stu-01';

    const requests = db.prepare(`
      SELECT 
        r.*,
        p.name as pool_name,
        v.voucher_code,
        v.remaining_balance as voucher_balance,
        v.expires_at as voucher_expires_at
      FROM micro_grant_requests r
      JOIN micro_aid_pools p ON p.id = r.pool_id
      LEFT JOIN campus_vouchers v ON v.grant_request_id = r.id
      WHERE r.student_id = ?
      ORDER BY r.created_at DESC
    `).all(student_id);

    res.json({
      success: true,
      requests,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// E. Welfare Arbiter / Admin Triage Queue (with 4-Hour SLA Timers)
router.get('/grants/queue', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();

    const queue = db.prepare(`
      SELECT 
        r.*,
        u.full_name as student_name,
        u.enrollment_id,
        u.department,
        p.name as pool_name,
        p.available_balance as pool_available_balance
      FROM micro_grant_requests r
      JOIN users u ON u.id = r.student_id
      JOIN micro_aid_pools p ON p.id = r.pool_id
      ORDER BY 
        CASE WHEN r.status = 'SUBMITTED' THEN 0 ELSE 1 END,
        r.created_at ASC
    `).all();

    const now = Date.now();
    const parsedQueue = queue.map((item: any) => {
      const createdTime = new Date(item.created_at).getTime();
      const elapsedHours = (now - createdTime) / 3600000;
      const slaRemainingHours = Math.max(0, 4.0 - elapsedHours);
      const isSlaBreached = elapsedHours > 4.0 && item.status === 'SUBMITTED';

      return {
        ...item,
        elapsedHours: Math.round(elapsedHours * 10) / 10,
        slaRemainingHours: Math.round(slaRemainingHours * 10) / 10,
        isSlaBreached,
      };
    });

    const pendingCount = parsedQueue.filter((q: any) => q.status === 'SUBMITTED').length;
    const disbursedCount = parsedQueue.filter((q: any) => q.status === 'DISBURSED').length;

    res.json({
      success: true,
      summary: {
        total: parsedQueue.length,
        pendingCount,
        disbursedCount,
      },
      queue: parsedQueue,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// F. Adjudicate Grant Request (Approve & Disburse / Reject)
router.post('/grants/:grantId/adjudicate', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const grantId = req.params.grantId as string;
    const reviewerId = req.user?.id || 'user-adm-01';
    const { action, vendorCategory, disbursedAmount, expiryDays, rejectionReason } = req.body;

    if (!['APPROVE', 'REJECT'].includes(action)) {
      return res.status(400).json({ success: false, error: 'action must be APPROVE or REJECT' });
    }

    const grant = db.prepare('SELECT * FROM micro_grant_requests WHERE id = ?').get(grantId) as any;
    if (!grant) {
      return res.status(404).json({ success: false, error: 'Grant request not found' });
    }

    if (grant.status === 'DISBURSED' || grant.status === 'REJECTED') {
      return res.status(400).json({ success: false, error: `Grant request is already in ${grant.status} state` });
    }

    if (action === 'REJECT') {
      db.prepare(`
        UPDATE micro_grant_requests 
        SET status = 'REJECTED', reviewer_id = ?, justification = justification || ' [Rejection Reason: ' || ? || ']'
        WHERE id = ?
      `).run(reviewerId, rejectionReason || 'Criteria not met', grantId);

      return res.json({
        success: true,
        status: 'REJECTED',
        message: 'Grant request marked as rejected',
      });
    }

    // APPROVE & DISBURSE VOUCHER
    const amountToDisburse = disbursedAmount !== undefined ? Number(disbursedAmount) : grant.amount_requested;
    const pool = db.prepare('SELECT * FROM micro_aid_pools WHERE id = ?').get(grant.pool_id) as any;

    if (!pool || pool.available_balance < amountToDisburse) {
      return res.status(400).json({ success: false, error: 'Associated micro-aid pool has insufficient balance to disburse this amount' });
    }

    // Determine vendor category
    let finalVendorCategory: 'CAMPUS_DINING' | 'BOOKSTORE' | 'HEALTH_CENTER' = 'CAMPUS_DINING';
    if (vendorCategory && ['CAMPUS_DINING', 'BOOKSTORE', 'HEALTH_CENTER'].includes(vendorCategory)) {
      finalVendorCategory = vendorCategory;
    } else if (grant.category === 'STUDY_MATERIAL') {
      finalVendorCategory = 'BOOKSTORE';
    } else if (grant.category === 'MEDICAL_URGENT') {
      finalVendorCategory = 'HEALTH_CENTER';
    }

    const days = expiryDays ? Number(expiryDays) : 14;
    const expiresAt = new Date(Date.now() + days * 86400000).toISOString();
    const voucherCode = generateVoucherCode(finalVendorCategory);
    const voucherId = `vch-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const nowIso = new Date().toISOString();

    // Debit pool
    db.prepare('UPDATE micro_aid_pools SET available_balance = available_balance - ? WHERE id = ?').run(amountToDisburse, grant.pool_id);

    // Update grant request
    db.prepare(`
      UPDATE micro_grant_requests
      SET status = 'DISBURSED', reviewer_id = ?, disbursed_at = ?
      WHERE id = ?
    `).run(reviewerId, nowIso, grantId);

    // Create campus voucher
    db.prepare(`
      INSERT INTO campus_vouchers (
        id, tenant_id, grant_request_id, student_id, voucher_code, 
        initial_value, remaining_balance, vendor_category, expires_at, created_at
      )
      VALUES (?, 'default_tenant', ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(voucherId, grantId, grant.student_id, voucherCode, amountToDisburse, amountToDisburse, finalVendorCategory, expiresAt, nowIso);

    const voucher = db.prepare('SELECT * FROM campus_vouchers WHERE id = ?').get(voucherId);

    res.json({
      success: true,
      status: 'DISBURSED',
      voucherId,
      voucherCode,
      availableBalance: amountToDisburse,
      merchantCategory: finalVendorCategory,
      voucher,
      message: 'Grant approved and closed-loop digital voucher generated successfully',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// G. Student Retrieves Their Digital Vouchers (with QR Payload)
router.get('/vouchers/my', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const student_id = req.user?.id || 'user-stu-01';

    const vouchers = db.prepare(`
      SELECT 
        v.*,
        g.category as grant_category,
        p.name as pool_name
      FROM campus_vouchers v
      JOIN micro_grant_requests g ON g.id = v.grant_request_id
      JOIN micro_aid_pools p ON p.id = g.pool_id
      WHERE v.student_id = ?
      ORDER BY v.created_at DESC
    `).all(student_id);

    const parsed = vouchers.map((v: any) => {
      const isExpired = new Date(v.expires_at).getTime() < Date.now();
      const isDepleted = v.remaining_balance <= 0;
      let status: 'ACTIVE' | 'DEPLETED' | 'EXPIRED' = 'ACTIVE';
      if (isExpired) status = 'EXPIRED';
      else if (isDepleted) status = 'DEPLETED';

      // Redemptions history
      const redemptions = db.prepare(`
        SELECT * FROM campus_voucher_redemptions WHERE voucher_id = ? ORDER BY redemption_timestamp DESC
      `).all(v.id);

      return {
        ...v,
        status,
        isExpired,
        isDepleted,
        redemptions,
        qrPayload: JSON.stringify({
          voucher_code: v.voucher_code,
          category: v.vendor_category,
          val: v.remaining_balance,
        }),
      };
    });

    res.json({
      success: true,
      vouchers: parsed,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// H. Merchant POS Terminal: Verify Voucher Code Before Scanning
router.get('/vouchers/verify/:code', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const code = req.params.code as string;

    const voucher = db.prepare(`
      SELECT 
        v.*,
        u.full_name as student_name,
        u.enrollment_id
      FROM campus_vouchers v
      JOIN users u ON u.id = v.student_id
      WHERE v.voucher_code = ?
    `).get(code) as any;

    if (!voucher) {
      return res.status(404).json({ success: false, error: 'Invalid voucher code. Voucher not found.' });
    }

    const isExpired = new Date(voucher.expires_at).getTime() < Date.now();
    const isDepleted = voucher.remaining_balance <= 0;

    res.json({
      success: true,
      valid: !isExpired && !isDepleted,
      voucher: {
        id: voucher.id,
        voucher_code: voucher.voucher_code,
        student_name: voucher.student_name,
        enrollment_id: voucher.enrollment_id,
        vendor_category: voucher.vendor_category,
        initial_value: voucher.initial_value,
        remaining_balance: voucher.remaining_balance,
        expires_at: voucher.expires_at,
        is_expired: isExpired,
        is_depleted: isDepleted,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// I. Merchant POS Terminal: Redeem Voucher Amount
router.post('/vouchers/redeem', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const { voucher_code, amount, merchant_id, vendor_category } = req.body;

    if (!voucher_code || !amount) {
      return res.status(400).json({ success: false, error: 'voucher_code and amount are required' });
    }

    const redeemAmount = Number(amount);
    if (redeemAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Redemption amount must be greater than zero' });
    }

    const voucher = db.prepare('SELECT * FROM campus_vouchers WHERE voucher_code = ?').get(voucher_code) as any;
    if (!voucher) {
      return res.status(404).json({ success: false, error: 'Voucher not found' });
    }

    // Expiry check
    if (new Date(voucher.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ success: false, error: 'Cannot redeem: Voucher has expired' });
    }

    // Closed-loop category enforcement
    if (vendor_category && voucher.vendor_category !== vendor_category) {
      return res.status(400).json({
        success: false,
        error: `Closed-Loop Policy Violation: This voucher is strictly locked to ${voucher.vendor_category} and cannot be redeemed at ${vendor_category}`,
      });
    }

    // Balance check
    if (voucher.remaining_balance < redeemAmount) {
      return res.status(400).json({
        success: false,
        error: `Insufficient voucher balance. Available: ₹${voucher.remaining_balance.toFixed(2)}, Requested: ₹${redeemAmount.toFixed(2)}`,
      });
    }

    const redemptionId = `rdm-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const newBalance = voucher.remaining_balance - redeemAmount;
    const targetMerchantId = merchant_id || 'MERCHANT-POS-TERMINAL-01';

    db.prepare('UPDATE campus_vouchers SET remaining_balance = ? WHERE id = ?').run(newBalance, voucher.id);

    db.prepare(`
      INSERT INTO campus_voucher_redemptions (id, tenant_id, voucher_id, merchant_id, amount_redeemed, redemption_timestamp)
      VALUES (?, 'default_tenant', ?, ?, ?, datetime('now'))
    `).run(redemptionId, voucher.id, targetMerchantId, redeemAmount);

    res.json({
      success: true,
      redemptionId,
      amountRedeemed: redeemAmount,
      newRemainingBalance: Math.round(newBalance * 100) / 100,
      merchantId: targetMerchantId,
      message: `Voucher redeemed successfully! ₹${redeemAmount.toFixed(2)} processed at merchant terminal.`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// J. Anonymized Donor Impact Report
router.get('/donors/:poolId/impact', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();
    const poolId = req.params.poolId as string;

    const pool = db.prepare('SELECT * FROM micro_aid_pools WHERE id = ?').get(poolId) as any;
    if (!pool) {
      return res.status(404).json({ success: false, error: 'Aid pool not found' });
    }

    const grants = db.prepare(`
      SELECT 
        r.id,
        r.category,
        r.amount_requested,
        r.status,
        r.disbursed_at,
        r.created_at,
        u.department,
        u.semester,
        SUBSTR(u.full_name, 1, 1) || '. ' || SUBSTR(u.full_name, INSTR(u.full_name, ' ') + 1, 1) || '.' as anonymized_name
      FROM micro_grant_requests r
      JOIN users u ON u.id = r.student_id
      WHERE r.pool_id = ? AND r.status = 'DISBURSED'
      ORDER BY r.disbursed_at DESC
    `).all(poolId) as any[];

    const totalDisbursed = grants.reduce((sum, g) => sum + g.amount_requested, 0);

    // Turnaround time calculation
    let totalTurnaroundHours = 0;
    grants.forEach((g) => {
      if (g.disbursed_at && g.created_at) {
        const diff = (new Date(g.disbursed_at).getTime() - new Date(g.created_at).getTime()) / 3600000;
        totalTurnaroundHours += Math.max(0.1, diff);
      }
    });

    const avgTurnaroundHours = grants.length ? (totalTurnaroundHours / grants.length).toFixed(1) : '1.5';

    // Breakdown by category
    const categoryBreakdown: Record<string, number> = {
      MEAL_INSECURITY: 0,
      MEDICAL_URGENT: 0,
      STUDY_MATERIAL: 0,
      TRANSIT_COMMUTE: 0,
    };

    grants.forEach((g) => {
      if (categoryBreakdown[g.category] !== undefined) {
        categoryBreakdown[g.category] += g.amount_requested;
      }
    });

    res.json({
      success: true,
      pool: {
        id: pool.id,
        name: pool.name,
        sponsor_contact: pool.sponsor_contact,
        totalDonated: pool.total_donated,
        availableBalance: pool.available_balance,
        totalDisbursed: pool.total_donated - pool.available_balance,
      },
      metrics: {
        beneficiariesCount: grants.length,
        avgTurnaroundHours,
        targetSlaHours: 4.0,
        categoryBreakdown,
      },
      anonymizedGrants: grants,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// K. Global Welfare Statistics
router.get('/stats', (req: AuthenticatedRequest, res: Response) => {
  try {
    initWelfareTables();
    const db = getDb();

    const poolStats = db.prepare('SELECT SUM(total_donated) as total_pool, SUM(available_balance) as available_pool FROM micro_aid_pools').get() as any;
    const grantStats = db.prepare(`
      SELECT 
        COUNT(*) as total_requests,
        SUM(CASE WHEN status = 'DISBURSED' THEN 1 ELSE 0 END) as disbursed_count,
        SUM(CASE WHEN status = 'SUBMITTED' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN supporting_doc_ref = 'SYSTEM_FAST_TRACK_ARBITER' THEN 1 ELSE 0 END) as fast_track_count
      FROM micro_grant_requests
    `).get() as any;

    const voucherStats = db.prepare('SELECT COUNT(*) as voucher_count, SUM(initial_value) as total_value, SUM(remaining_balance) as active_balance FROM campus_vouchers').get() as any;
    const redemptionStats = db.prepare('SELECT COUNT(*) as count, SUM(amount_redeemed) as total_amount FROM campus_voucher_redemptions').get() as any;

    res.json({
      success: true,
      stats: {
        totalPoolFund: poolStats.total_pool || 0,
        availablePoolFund: poolStats.available_pool || 0,
        disbursedPoolFund: (poolStats.total_pool || 0) - (poolStats.available_pool || 0),
        totalRequests: grantStats.total_requests || 0,
        disbursedGrants: grantStats.disbursed_count || 0,
        pendingTriageQueue: grantStats.pending_count || 0,
        fastTrackAutomatedGrants: grantStats.fast_track_count || 0,
        vouchersIssued: voucherStats.voucher_count || 0,
        activeVoucherLiability: voucherStats.active_balance || 0,
        redemptionsCount: redemptionStats.count || 0,
        totalRedeemedAmount: redemptionStats.total_amount || 0,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
