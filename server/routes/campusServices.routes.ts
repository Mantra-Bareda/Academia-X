import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { z } from 'zod';

const router = Router();
router.use(authenticateJwt);

function resolveStudentId(req: AuthenticatedRequest): string {
  if (req.user?.role === 'STUDENT') {
    return req.user.id;
  }
  return (req.query.studentId as string) || req.user?.id || 'user-stu-01';
}

// -------------------------------------------------------------
// 1. HOSTEL & MAINTENANCE GRIEVANCES
// -------------------------------------------------------------

/**
 * GET /api/campus-services/hostel/my-allocation
 * Student assigned hostel room, amenities, and active roommates
 */
router.get('/hostel/my-allocation', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const allocation = db.prepare(`
      SELECT 
        a.id as allocation_id, a.bed_number, a.allocated_at, a.status as allocation_status,
        r.id as room_id, r.block_name, r.room_number, r.room_type, r.capacity,
        r.occupied_beds, r.amenities, r.floor_number, r.fee_per_semester
      FROM hostel_allocations a
      JOIN hostel_rooms r ON a.room_id = r.id
      WHERE a.student_id = ? AND a.status = 'ACTIVE'
    `).get(studentId) as any;

    if (!allocation) {
      return res.json({
        success: true,
        allocated: false,
        message: 'No active hostel room allocation on file (Day Scholar or application pending).',
      });
    }

    // Find roommates in same room
    const roommates = db.prepare(`
      SELECT u.id, u.full_name, u.enrollment_id, u.department, u.semester, a.bed_number
      FROM hostel_allocations a
      JOIN users u ON a.student_id = u.id
      WHERE a.room_id = ? AND a.student_id != ? AND a.status = 'ACTIVE'
    `).all(allocation.room_id, studentId);

    // Get student's maintenance tickets
    const tickets = db.prepare(`
      SELECT * FROM hostel_maintenance_tickets
      WHERE student_id = ?
      ORDER BY reported_at DESC
    `).all(studentId);

    return res.json({
      success: true,
      allocated: true,
      allocation,
      roommates,
      tickets,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/campus-services/hostel/rooms
 * Master room matrix & occupancy breakdown for Admin/Warden
 */
router.get('/hostel/rooms', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const rooms = db.prepare('SELECT * FROM hostel_rooms ORDER BY block_name, room_number').all();
    const tickets = db.prepare(`
      SELECT t.*, u.full_name as student_name, u.enrollment_id, r.block_name, r.room_number
      FROM hostel_maintenance_tickets t
      JOIN users u ON t.student_id = u.id
      JOIN hostel_rooms r ON t.room_id = r.id
      ORDER BY t.reported_at DESC
    `).all();

    return res.json({ success: true, rooms, tickets });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/campus-services/hostel/maintenance/report
 * Student logs a maintenance grievance ticket
 */
const reportTicketSchema = z.object({
  category: z.enum(['ELECTRICAL', 'PLUMBING', 'WIFI', 'FURNITURE', 'HOUSEKEEPING']),
  description: z.string().min(5),
  urgency: z.enum(['STANDARD', 'IMMEDIATE']).optional(),
  roomId: z.string().optional(),
});

router.post('/hostel/maintenance/report', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = reportTicketSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const studentId = resolveStudentId(req);
    const db = getDb();

    // Find student's active room if not provided
    let roomId = parse.data.roomId;
    if (!roomId) {
      const alloc = db.prepare("SELECT room_id FROM hostel_allocations WHERE student_id = ? AND status = 'ACTIVE'").get(studentId) as any;
      roomId = alloc ? alloc.room_id : 'h-room-304';
    }

    const ticketId = `tick-${Date.now()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO hostel_maintenance_tickets (
        id, student_id, room_id, category, description, urgency, status, reported_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'REPORTED', ?)
    `).run(ticketId, studentId, roomId, parse.data.category, parse.data.description, parse.data.urgency || 'STANDARD', now);

    return res.json({
      success: true,
      message: `Maintenance ticket for ${parse.data.category} registered successfully. Warden notified.`,
      ticketId,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/campus-services/hostel/maintenance/resolve
 * Warden / Admin marks maintenance ticket as RESOLVED
 */
router.post('/hostel/maintenance/resolve', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { ticketId, remarks } = req.body;
    const db = getDb();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      UPDATE hostel_maintenance_tickets
      SET status = 'RESOLVED', resolved_at = ?, warden_remarks = ?
      WHERE id = ?
    `).run(now, remarks || 'Fixed and verified by facilities supervisor', ticketId);

    return res.json({ success: true, message: 'Ticket marked as resolved.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// -------------------------------------------------------------
// 2. MESS & DINING SERVICES
// -------------------------------------------------------------

/**
 * GET /api/campus-services/mess/menu
 * Weekly rotating nutritional mess menu
 */
router.get('/mess/menu', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const day = req.query.day as string;

    let query = 'SELECT * FROM mess_schedules';
    const params: any[] = [];
    if (day && day !== 'ALL') {
      query += ' WHERE day_of_week = ?';
      params.push(day);
    }
    query += ' ORDER BY day_of_week, meal_type';

    const menu = db.prepare(query).all(...params);
    return res.json({ success: true, menu });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/campus-services/mess/my-rebates
 * Student's mess rebate absence applications
 */
router.get('/mess/my-rebates', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const rebates = db.prepare(`
      SELECT * FROM mess_rebates
      WHERE student_id = ?
      ORDER BY applied_at DESC
    `).all(studentId);

    return res.json({ success: true, rebates });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/campus-services/mess/rebate/apply
 * Apply for mess leave fee rebate (₹150/day deduction)
 */
const applyRebateSchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(5),
});

router.post('/mess/rebate/apply', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = applyRebateSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const studentId = resolveStudentId(req);
    const db = getDb();
    const { startDate, endDate, reason } = parse.data;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const rebateAmount = days * 150.0;

    const id = `reb-${Date.now()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO mess_rebates (
        id, student_id, start_date, end_date, reason, rebate_days, rebate_amount, status, applied_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'APPROVED', ?)
    `).run(id, studentId, startDate, endDate, reason, days, rebateAmount, now);

    return res.json({
      success: true,
      message: `Mess rebate application for ${days} days (₹${rebateAmount} credit) approved.`,
      rebateId: id,
      rebateAmount,
      days,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// -------------------------------------------------------------
// 3. LIBRARY ILS & OPAC
// -------------------------------------------------------------

/**
 * GET /api/campus-services/library/catalog
 * Search OPAC book collection
 */
router.get('/library/catalog', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const q = req.query.q as string;
    const dept = req.query.department as string;

    let query = 'SELECT * FROM library_books WHERE 1=1';
    const params: any[] = [];

    if (q) {
      query += ' AND (title LIKE ? OR author LIKE ? OR isbn LIKE ?)';
      const term = `%${q}%`;
      params.push(term, term, term);
    }

    if (dept && dept !== 'ALL') {
      query += ' AND department LIKE ?';
      params.push(`%${dept}%`);
    }

    query += ' ORDER BY title ASC';
    const books = db.prepare(query).all(...params);

    return res.json({ success: true, books });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/campus-services/library/my-borrowings
 * Active book loans, due dates & overdue fines
 */
router.get('/library/my-borrowings', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const borrowings = db.prepare(`
      SELECT 
        b.id as borrowing_id, b.issued_date, b.due_date, b.returned_date, b.fine_amount, b.status,
        k.id as book_id, k.isbn, k.title, k.author, k.department, k.shelf_location, k.cover_image
      FROM library_borrowings b
      JOIN library_books k ON b.book_id = k.id
      WHERE b.student_id = ?
      ORDER BY b.issued_date DESC
    `).all(studentId);

    return res.json({ success: true, borrowings });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/campus-services/library/borrow
 * Issue book to student
 */
router.post('/library/borrow', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { bookId } = req.body;
    const studentId = resolveStudentId(req);
    const db = getDb();

    const book = db.prepare('SELECT * FROM library_books WHERE id = ?').get(bookId) as any;
    if (!book || book.available_copies <= 0) {
      return res.status(400).json({ success: false, message: 'Book is currently out of stock or reserved.' });
    }

    const id = `bor-${Date.now()}`;
    const now = new Date();
    const issuedDate = now.toISOString().split('T')[0];
    const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Decrement available copies
    db.prepare('UPDATE library_books SET available_copies = available_copies - 1 WHERE id = ?').run(bookId);

    // Insert loan
    db.prepare(`
      INSERT INTO library_borrowings (id, student_id, book_id, issued_date, due_date, status)
      VALUES (?, ?, ?, ?, ?, 'ISSUED')
    `).run(id, studentId, bookId, issuedDate, dueDate);

    return res.json({
      success: true,
      message: `"${book.title}" successfully checked out! Due date: ${dueDate}. Shelf Location: ${book.shelf_location}`,
      borrowingId: id,
      dueDate,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/campus-services/library/renew
 * Extend borrowing due date by 14 days
 */
router.post('/library/renew', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { borrowingId } = req.body;
    const db = getDb();

    const loan = db.prepare('SELECT * FROM library_borrowings WHERE id = ?').get(borrowingId) as any;
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan record not found' });
    }

    const currentDue = new Date(loan.due_date);
    const newDue = new Date(currentDue.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    db.prepare('UPDATE library_borrowings SET due_date = ?, status = \'ISSUED\' WHERE id = ?').run(newDue, borrowingId);

    return res.json({
      success: true,
      message: `Book loan extended! New return deadline is ${newDue}.`,
      newDueDate: newDue,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// -------------------------------------------------------------
// 4. CAMPUS TRANSPORT & LIVE GPS TELEMETRY
// -------------------------------------------------------------

/**
 * GET /api/campus-services/transport/routes
 * Campus bus fleet tracking with real-time GPS coordinates, speed, and stops
 */
router.get('/transport/routes', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const routes = db.prepare('SELECT * FROM transport_routes').all() as any[];

    const formatted = routes.map((r) => ({
      ...r,
      stops: JSON.parse(r.stops_json || '[]'),
    }));

    return res.json({ success: true, routes: formatted });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/campus-services/transport/my-pass
 * Student digital bus pass
 */
router.get('/transport/my-pass', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const pass = db.prepare(`
      SELECT 
        p.*, r.route_number, r.route_name, r.bus_registration, r.driver_name, r.driver_phone,
        r.current_stop, r.next_stop, r.eta_minutes, r.speed_kmh
      FROM transport_passes p
      JOIN transport_routes r ON p.route_id = r.id
      WHERE p.student_id = ? AND p.status = 'ACTIVE'
    `).get(studentId) as any;

    if (!pass) {
      return res.json({
        success: true,
        hasPass: false,
        message: 'No active campus transport pass found (Hosteller or walking distance).',
      });
    }

    return res.json({ success: true, hasPass: true, pass });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
