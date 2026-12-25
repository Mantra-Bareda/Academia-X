import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { DoubtItem, DoubtState } from '../../src/types';
import { AIEngine } from '../services/aiEngine';

const router = Router();

// Protect ALL doubt routes with JWT authentication
router.use(authenticateJwt);

/**
 * Format raw doubt database row into typed DoubtItem
 */
function formatDoubtRow(row: any, db: any): DoubtItem {
  let verifiedByFacultyName: string | undefined = undefined;
  if (row.verified_by_faculty_id) {
    const fac = db
      .prepare('SELECT full_name FROM users WHERE id = ?')
      .get(row.verified_by_faculty_id) as { full_name: string } | undefined;
    if (fac) {
      verifiedByFacultyName = fac.full_name;
    }
  }

  let studentName = row.student_name;
  let enrollmentId = row.enrollment_id;
  if (!studentName || !enrollmentId) {
    const stu = db
      .prepare('SELECT full_name, enrollment_id FROM users WHERE id = ?')
      .get(row.student_id) as any;
    if (stu) {
      studentName = stu.full_name;
      enrollmentId = stu.enrollment_id;
    }
  }

  let courseCode = row.course_code;
  if (!courseCode) {
    const c = db.prepare('SELECT code FROM courses WHERE id = ?').get(row.course_id) as any;
    if (c) {
      courseCode = c.code;
    }
  }

  return {
    id: row.id,
    studentId: row.student_id,
    studentName: studentName || 'Student',
    enrollmentId: enrollmentId || '',
    courseId: row.course_id,
    courseCode: courseCode || '',
    unitNumber: row.unit_number,
    questionText: row.question_text,
    state: row.state as DoubtState,
    aiDraftAnswer: row.ai_draft_answer || undefined,
    facultyVerifiedAnswer: row.faculty_verified_answer || undefined,
    verifiedByFacultyName,
    isPublishedFAQ: Boolean(row.is_published_faq),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    provenanceCitations: JSON.parse(row.citations_json || '[]'),
  };
}

/**
 * GET /api/doubts
 * List doubts with optional filters (courseId, state, studentId, faqOnly)
 */
router.get('/', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId, state, studentId, faqOnly } = req.query;

    let query = `
      SELECT 
        d.*,
        u.full_name as student_name,
        u.enrollment_id,
        c.code as course_code
      FROM doubts d
      JOIN users u ON d.student_id = u.id
      JOIN courses c ON d.course_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (courseId) {
      query += ' AND (d.course_id = ? OR c.code = ?)';
      params.push(courseId, courseId);
    }
    if (state) {
      query += ' AND d.state = ?';
      params.push(state);
    }
    if (studentId) {
      query += ' AND d.student_id = ?';
      params.push(studentId);
    }
    if (faqOnly === 'true' || faqOnly === '1') {
      query += ' AND d.is_published_faq = 1';
    }

    query += ' ORDER BY d.created_at DESC';

    const rows = db.prepare(query).all(...params);
    const doubts: DoubtItem[] = rows.map((r) => formatDoubtRow(r, db));

    return res.status(200).json({
      success: true,
      total: doubts.length,
      doubts,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'DOUBTS_FETCH_FAILED',
      message: error.message || 'Failed to fetch doubts',
    });
  }
});

/**
 * POST /api/doubts/submit (and POST /api/doubts)
 * Submit a student doubt -> Immediately transitions to AI_DRAFTED with grounded citations (DOUBT-01)
 */
const handleSubmitDoubt = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId, unitNumber, questionText } = req.body;
    const studentId = req.user?.id || 'user-stu-01';

    // Validate non-empty question
    if (!questionText || typeof questionText !== 'string' || questionText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMPTY_QUESTION',
          message: 'Question text cannot be empty.',
        },
      });
    }

    if (!courseId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_COURSE',
          message: 'courseId is required.',
        },
      });
    }

    // Resolve course
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;

    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: `Course '${courseId}' not found.`,
        },
      });
    }

    const resolvedUnit = Number(unitNumber) || 1;

    // DOUBT-01: Check for existing Class FAQ solutions
    const relatedFaqRow = db
      .prepare(`
        SELECT d.*, c.code as course_code
        FROM doubts d
        JOIN courses c ON d.course_id = c.id
        WHERE d.course_id = ? AND d.is_published_faq = 1 AND LOWER(d.question_text) LIKE ?
        LIMIT 1
      `)
      .get(course.id, `%${questionText.toLowerCase().slice(0, 20)}%`) as any;

    const suggestedFaq = relatedFaqRow ? formatDoubtRow(relatedFaqRow, db) : null;

    // Generate grounded AI draft and triage citations via AIEngine (OpenAI-compatible / mock fallback)
    const triage = await AIEngine.triageDoubt(
      course.code,
      resolvedUnit,
      questionText
    );
    const draftAnswer = triage.draftAnswer;
    const citations = triage.citations;

    // Fetch approved study materials to enhance citations
    const approvedMaterials = db
      .prepare(`
        SELECT title FROM study_materials
        WHERE course_id = ? AND unit_number = ? AND is_approved_for_ai = 1
      `)
      .all(course.id, resolvedUnit) as { title: string }[];

    const finalCitations = [
      ...citations,
      ...approvedMaterials.map((m) => m.title),
    ].slice(0, 4);

    const doubtId = `doubt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO doubts (
        id, student_id, course_id, unit_number, question_text,
        state, ai_draft_answer, faculty_verified_answer, verified_by_faculty_id,
        is_published_faq, citations_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'AI_DRAFTED', ?, NULL, NULL, 0, ?, ?, ?)
    `).run(
      doubtId,
      studentId,
      course.id,
      resolvedUnit,
      questionText.trim(),
      draftAnswer,
      JSON.stringify(finalCitations),
      now,
      now
    );

    const createdRow = db.prepare('SELECT * FROM doubts WHERE id = ?').get(doubtId);
    const doubt = formatDoubtRow(createdRow, db);

    return res.status(201).json({
      success: true,
      doubt,
      suggestedFaq,
      message: 'Doubt received and grounded AI draft generated.',
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'DOUBT_SUBMIT_FAILED',
        message: error.message || 'Failed to submit doubt',
      },
    });
  }
};

router.post('/submit', handleSubmitDoubt);
router.post('/', handleSubmitDoubt);

/**
 * POST /api/doubts/:id/escalate
 * Student escalates doubt to faculty queue -> State transitions to ESCALATED (DOUBT-02)
 */
router.post('/:id/escalate', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;

    const row = db.prepare('SELECT * FROM doubts WHERE id = ?').get(id) as any;
    if (!row) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'DOUBT_NOT_FOUND',
          message: `Doubt '${id}' not found.`,
        },
      });
    }

    // DOUBT-02: Escalated twice handling -> State remains ESCALATED
    if (row.state === 'ESCALATED') {
      const currentDoubt = formatDoubtRow(row, db);
      return res.status(200).json({
        success: true,
        alreadyEscalated: true,
        message: 'Doubt is already escalated to the faculty queue.',
        doubt: currentDoubt,
      });
    }

    if (row.state === 'VERIFIED_PUBLISHED') {
      const currentDoubt = formatDoubtRow(row, db);
      return res.status(200).json({
        success: true,
        alreadyVerified: true,
        message: 'Doubt is already verified and published in the Class FAQ.',
        doubt: currentDoubt,
      });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.prepare(`
      UPDATE doubts
      SET state = 'ESCALATED', updated_at = ?
      WHERE id = ?
    `).run(now, id);

    const updatedRow = db.prepare('SELECT * FROM doubts WHERE id = ?').get(id);
    const updatedDoubt = formatDoubtRow(updatedRow, db);

    return res.status(200).json({
      success: true,
      doubt: updatedDoubt,
      message: 'Doubt escalated to faculty queue successfully.',
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'DOUBT_ESCALATE_FAILED',
        message: error.message || 'Failed to escalate doubt',
      },
    });
  }
});

/**
 * POST /api/doubts/:id/verify
 * Faculty verifies doubt and promotes to Class FAQ (DOUBT-03)
 */
router.post(
  '/:id/verify',
  requireRole(['FACULTY', 'HOD', 'ADMINISTRATOR']),
  (req: AuthenticatedRequest, res: Response) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const { verifiedAnswer, publishFAQ = true } = req.body;

      // DOUBT-03: Empty answer rejection
      if (!verifiedAnswer || typeof verifiedAnswer !== 'string' || verifiedAnswer.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'EMPTY_ANSWER',
            message: 'Verified faculty answer cannot be empty.',
          },
        });
      }

      const row = db.prepare('SELECT * FROM doubts WHERE id = ?').get(id) as any;
      if (!row) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'DOUBT_NOT_FOUND',
            message: `Doubt '${id}' not found.`,
          },
        });
      }

      const facultyId = req.user?.id || 'user-fac-01';
      const isFaq = publishFAQ ? 1 : 0;
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

      db.prepare(`
        UPDATE doubts
        SET state = 'VERIFIED_PUBLISHED',
            faculty_verified_answer = ?,
            verified_by_faculty_id = ?,
            is_published_faq = ?,
            updated_at = ?
        WHERE id = ?
      `).run(verifiedAnswer.trim(), facultyId, isFaq, now, id);

      const updatedRow = db.prepare('SELECT * FROM doubts WHERE id = ?').get(id);
      const updatedDoubt = formatDoubtRow(updatedRow, db);

      return res.status(200).json({
        success: true,
        doubt: updatedDoubt,
        message: `Doubt verified and ${isFaq ? 'published to Class FAQ' : 'recorded'} successfully.`,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: {
          code: 'DOUBT_VERIFY_FAILED',
          message: error.message || 'Failed to verify doubt',
        },
      });
    }
  }
);

export default router;
