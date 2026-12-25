import { getDb } from '../db/connection';
import { AIEngine } from './aiEngine';
import {
  SubjectAttendanceSummary,
  RecoveryStudyPack,
  CIEMarksRecord,
  FeeTransaction,
  AppNotification,
} from '../../src/types';

export class TelemetryService {
  /**
   * Calculate attendance summary for all courses enrolled by a student.
   * AICTE standard: >= 75.0% SAFE, 65.0% - 74.9% CONDONATION_ZONE, < 65.0% DETAINED.
   */
  public static getStudentAttendance(studentId: string): {
    subjects: SubjectAttendanceSummary[];
    aggregate: number;
    condonationEligibility: boolean;
  } {
    const db = getDb();

    // Query all courses enrolled by the student
    const enrolledCourses = db
      .prepare(`
        SELECT c.id as courseId, c.code as courseCode, c.title as courseTitle
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        WHERE e.student_id = ?
        ORDER BY c.code ASC
      `)
      .all(studentId) as { courseId: string; courseCode: string; courseTitle: string }[];

    let totalConductedAcrossAll = 0;
    let totalAttendedAcrossAll = 0;

    const subjects: SubjectAttendanceSummary[] = enrolledCourses.map((c) => {
      const stats = db
        .prepare(`
          SELECT 
            COUNT(*) as conducted,
            SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as attended
          FROM attendance_logs
          WHERE student_id = ? AND course_id = ?
        `)
        .get(studentId, c.courseId) as { conducted: number; attended: number };

      const conducted = stats.conducted || 0;
      const attended = stats.attended || 0;

      totalConductedAcrossAll += conducted;
      totalAttendedAcrossAll += attended;

      if (conducted === 0) {
        return {
          courseId: c.courseId,
          courseCode: c.courseCode,
          courseTitle: c.courseTitle,
          conductedLectures: 0,
          attendedLectures: 0,
          percentage: 100.0,
          status: 'SAFE',
          classesNeededFor75: 0,
          safeToBunk: 0,
        };
      }

      // Compute exact percentage with 2 decimal places
      const rawPct = (attended / conducted) * 100;
      const percentage = Math.round(rawPct * 100) / 100;

      // Status classification
      let status: 'SAFE' | 'CONDONATION_ZONE' | 'DETAINED' = 'SAFE';
      let classesNeededFor75 = 0;
      let safeToBunk = 0;

      // STU-02 Boundary: Exactly 75.0% is SAFE
      if (percentage >= 75.0) {
        status = 'SAFE';
        classesNeededFor75 = 0;
        // Formula: attended / (conducted + y) >= 0.75  =>  y <= (4/3)*attended - conducted
        safeToBunk = Math.max(0, Math.floor((attended / 0.75) - conducted));
      } else if (percentage >= 65.0) {
        status = 'CONDONATION_ZONE';
        // Formula: (attended + x) / (conducted + x) >= 0.75  =>  x >= 3*conducted - 4*attended
        classesNeededFor75 = Math.max(0, Math.ceil(3 * conducted - 4 * attended));
        safeToBunk = 0;
      } else {
        status = 'DETAINED';
        classesNeededFor75 = Math.max(0, Math.ceil(3 * conducted - 4 * attended));
        safeToBunk = 0;
      }

      return {
        courseId: c.courseId,
        courseCode: c.courseCode,
        courseTitle: c.courseTitle,
        conductedLectures: conducted,
        attendedLectures: attended,
        percentage,
        status,
        classesNeededFor75,
        safeToBunk,
      };
    });

    const aggregateRaw =
      totalConductedAcrossAll === 0
        ? 100.0
        : (totalAttendedAcrossAll / totalConductedAcrossAll) * 100;
    const aggregate = Math.round(aggregateRaw * 100) / 100;

    const hasCondonationSubject = subjects.some(
      (s) => s.status === 'CONDONATION_ZONE' || s.status === 'DETAINED'
    );
    const condonationEligibility = aggregate >= 65.0 && aggregate < 75.0 || hasCondonationSubject;

    return {
      subjects,
      aggregate,
      condonationEligibility,
    };
  }

  /**
   * Synthesize or fetch targeted Recovery Study Pack for a student.
   * Triggered whenever attendance < 75% or CIE marks < 25/50.
   */
  public static getRecoveryPack(
    studentId: string,
    courseId: string
  ): RecoveryStudyPack | null {
    const db = getDb();

    // Try finding by course ID or course Code
    const row = db
      .prepare(`
        SELECT r.*, c.code as course_code
        FROM recovery_packs r
        JOIN courses c ON r.course_id = c.id
        WHERE r.student_id = ? AND (r.course_id = ? OR c.code = ?)
        ORDER BY r.generated_at DESC
        LIMIT 1
      `)
      .get(studentId, courseId, courseId) as any;

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      studentId: row.student_id,
      courseId: row.course_id,
      courseCode: row.course_code,
      triggerReason: row.trigger_reason,
      summaryNotes: row.summary_notes,
      formulaSheet: JSON.parse(row.formula_sheet_json || '[]'),
      keyQuestions: JSON.parse(row.key_questions_json || '[]'),
      provenanceSources: JSON.parse(row.provenance_sources_json || '[]'),
      generatedAt: row.generated_at,
    };
  }

  /**
   * Generate and persist a brand-new Recovery Study Pack using course provenance.
   */
  public static async generateRecoveryPack(
    studentId: string,
    courseIdOrCode: string,
    triggerReason?: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS'
  ): Promise<RecoveryStudyPack> {
    const db = getDb();

    // Generate via AIEngine (calls OpenAI-compatible endpoint when configured, or deterministic mock fallback)
    const pack = await AIEngine.generateRecoveryPack(studentId, courseIdOrCode, triggerReason);

    // Persist or replace in SQLite
    db.prepare(`
      INSERT OR REPLACE INTO recovery_packs 
      (id, student_id, course_id, trigger_reason, summary_notes, formula_sheet_json, key_questions_json, provenance_sources_json, generated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      pack.id,
      pack.studentId,
      pack.courseId,
      pack.triggerReason,
      pack.summaryNotes,
      JSON.stringify(pack.formulaSheet),
      JSON.stringify(pack.keyQuestions),
      JSON.stringify(pack.provenanceSources),
      pack.generatedAt
    );

    return pack;
  }

  /**
   * Get student results and CIE marks breakdown
   */
  public static getStudentResults(studentId: string): {
    results: CIEMarksRecord[];
    sgpaHistory: { semester: number; sgpa: number }[];
    weakUnits: string[];
  } {
    const db = getDb();

    const marks = db
      .prepare(`
        SELECT 
          m.id,
          m.student_id as studentId,
          m.course_id as courseId,
          c.code as courseCode,
          c.title as courseTitle,
          m.unit_test_1 as unitTest1,
          m.unit_test_2 as unitTest2,
          m.assignment_score as assignmentScore,
          m.total_internal as totalInternal,
          m.max_internal as maxInternal
        FROM cie_marks m
        JOIN courses c ON m.course_id = c.id
        WHERE m.student_id = ?
        ORDER BY c.code ASC
      `)
      .all(studentId) as any[];

    const results: CIEMarksRecord[] = marks.map((m) => ({
      id: m.id,
      studentId: m.studentId,
      courseId: m.courseId,
      courseCode: m.courseCode,
      courseTitle: m.courseTitle,
      unitTest1: m.unitTest1,
      unitTest2: m.unitTest2,
      assignmentScore: m.assignmentScore,
      totalInternal: m.totalInternal,
      maxInternal: m.maxInternal,
      isWeak: m.totalInternal < 25.0,
    }));

    const weakUnits = results
      .filter((r) => r.isWeak)
      .map((r) => `${r.courseCode || r.courseId}: Unit Test 1 & 2 Remediation Required`);

    // SGPA progression for semesters 1 through 5
    const sgpaHistory = [
      { semester: 1, sgpa: 8.2 },
      { semester: 2, sgpa: 8.35 },
      { semester: 3, sgpa: 8.5 },
      { semester: 4, sgpa: 8.68 },
      { semester: 5, sgpa: 8.42 },
    ];

    return {
      results,
      sgpaHistory,
      weakUnits,
    };
  }

  /**
   * Get student fee ledger records with Indian ₹ amounts and dynamic service inclusions (hostel, transport)
   */
  public static getStudentFees(studentId: string): {
    fees: FeeTransaction[];
    currentDue: number;
    totalPaid: number;
    totalAssessed: number;
    hasHostel: boolean;
    hasTransport: boolean;
    hostelDetails: {
      blockName: string;
      roomNumber: string;
      roomType?: string;
      feePerSemester: number;
    } | null;
    transportDetails: {
      routeNumber: string;
      routeName: string;
      passNumber?: string;
      feeAmount: number;
    } | null;
    hostelFee: number;
    transportFee: number;
    serviceCategory: 'HOSTEL_AND_TRANSPORT' | 'HOSTELLER' | 'DAY_SCHOLAR_TRANSPORT' | 'DAY_SCHOLAR_DIRECT';
  } {
    const db = getDb();

    // Query active hostel allocation
    let activeHostel: any = null;
    try {
      activeHostel = db.prepare(`
        SELECT a.id, a.room_id, a.bed_number, r.block_name, r.room_number, r.room_type, r.fee_per_semester
        FROM hostel_allocations a
        JOIN hostel_rooms r ON a.room_id = r.id
        WHERE a.student_id = ? AND a.status = 'ACTIVE'
      `).get(studentId) as any;
    } catch (e) {}

    // Query active transport pass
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

    const rows = db
      .prepare(`
        SELECT * FROM fee_records
        WHERE student_id = ?
        ORDER BY semester DESC
      `)
      .all(studentId) as any[];

    let currentDue = 0;
    let totalPaid = 0;
    let totalAssessed = 0;

    const fees: FeeTransaction[] = rows.map((r) => {
      const courseBase = Number(r.tuition_fee) + Number(r.exam_fee) + Number(r.lab_fee) + Number(r.library_fee);
      const computedTotal = courseBase + hostelFee + transportFee;
      const computedBalance = Math.max(0, computedTotal - Number(r.amount_paid));
      const computedStatus = computedBalance === 0 ? 'PAID' : (Number(r.amount_paid) > 0 ? 'PARTIAL' : 'PENDING');

      currentDue += computedBalance;
      totalPaid += Number(r.amount_paid);
      totalAssessed += computedTotal;

      return {
        id: r.id,
        studentId: r.student_id,
        enrollmentId: '25ENG3CAI1025',
        semester: r.semester,
        academicYear: r.academic_year,
        tuitionFee: Number(r.tuition_fee),
        examFee: Number(r.exam_fee),
        labFee: Number(r.lab_fee),
        libraryFee: Number(r.library_fee),
        hostelFee: hasHostel ? hostelFee : 0,
        hostelDetails,
        hasHostel,
        transportFee: hasTransport ? transportFee : 0,
        transportDetails,
        hasTransport,
        serviceCategory,
        totalAmount: computedTotal,
        amountPaid: Number(r.amount_paid),
        balanceDue: computedBalance,
        status: computedStatus,
        paymentDate: r.payment_date,
        receiptNumber: r.receipt_number,
      };
    });

    return {
      fees,
      currentDue,
      totalPaid,
      totalAssessed,
      hasHostel,
      hasTransport,
      hostelDetails,
      transportDetails,
      hostelFee,
      transportFee,
      serviceCategory,
    };
  }

  /**
   * Get student dashboard overview
   */
  public static getStudentOverview(studentId: string) {
    const db = getDb();

    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId) as any;
    if (!student) {
      throw new Error('Student not found');
    }

    const attendanceData = this.getStudentAttendance(studentId);
    const feesData = this.getStudentFees(studentId);

    const enrolledCount = db
      .prepare('SELECT COUNT(*) as count FROM enrollments WHERE student_id = ?')
      .get(studentId) as { count: number };

    const notifications = db
      .prepare(`
        SELECT id, title, message, target_role as targetRole, priority, created_at as createdAt
        FROM notifications
        WHERE target_role IN ('ALL', 'STUDENT')
        ORDER BY created_at DESC
        LIMIT 5
      `)
      .all() as AppNotification[];

    return {
      student: {
        id: student.id,
        fullName: student.full_name,
        enrollmentId: student.enrollment_id,
        email: student.email,
        department: student.department,
        semester: student.semester,
        section: student.section,
      },
      cgpa: 8.42,
      sgpa: 8.65,
      overallAttendance: attendanceData.aggregate,
      enrolledCourses: enrolledCount.count,
      feeStatus: feesData.currentDue === 0 ? 'PAID' : 'PENDING',
      currentDue: feesData.currentDue,
      shortageAlert: attendanceData.subjects.some((s) => s.status === 'CONDONATION_ZONE' || s.status === 'DETAINED'),
      notifications,
    };
  }
}

export default TelemetryService;
