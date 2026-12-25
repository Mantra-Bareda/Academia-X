import { Router, Response } from 'express';
import { z } from 'zod';
import path from 'path';
import { getDb } from '../db/connection';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { Course, SyllabusUnit, StudyMaterial, BloomMatrixCell, QuestionPaperOutput, RubricCriterion, AssignmentSubmission } from '../../src/types';
import { AIEngine } from '../services/aiEngine';
import { PDFService } from '../services/pdfService';

const router = Router();

// Protect ALL faculty routes with JWT and roles: FACULTY, HOD, or ADMINISTRATOR
router.use(authenticateJwt);
router.use(requireRole(['FACULTY', 'HOD', 'ADMINISTRATOR']));

/**
 * GET /api/faculty/courses
 * Return courses taught by the faculty member (or all courses if HOD/ADMIN)
 */
router.get('/courses', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const userId = req.user?.id;
    const userRole = req.user?.role;

    let coursesQuery = `
      SELECT c.*, u.full_name as facultyName
      FROM courses c
      JOIN users u ON c.faculty_id = u.id
    `;
    const params: any[] = [];

    if (userRole === 'FACULTY' && userId) {
      coursesQuery += ' WHERE c.faculty_id = ?';
      params.push(userId);
    }
    coursesQuery += ' ORDER BY c.code ASC';

    const courseRows = db.prepare(coursesQuery).all(...params) as any[];

    const courses: Course[] = courseRows.map((c) => {
      // Get syllabus units for this course
      const unitRows = db
        .prepare('SELECT * FROM syllabus_units WHERE course_id = ? ORDER BY unit_number ASC')
        .all(c.id) as any[];

      const syllabusUnits: SyllabusUnit[] = unitRows.map((u) => {
        const approvedCount = db
          .prepare('SELECT COUNT(*) as count FROM study_materials WHERE course_id = ? AND unit_number = ? AND is_approved_for_ai = 1')
          .get(c.id, u.unit_number) as { count: number };

        return {
          id: u.id,
          unitNumber: u.unit_number,
          title: u.title,
          topics: JSON.parse(u.topics_json || '[]'),
          approvedMaterialsCount: approvedCount ? approvedCount.count : 0,
        };
      });

      return {
        id: c.id,
        code: c.code,
        title: c.title,
        department: c.department,
        semester: c.semester,
        credits: c.credits,
        facultyId: c.faculty_id,
        facultyName: c.facultyName,
        syllabusUnits,
      };
    });

    return res.status(200).json({
      success: true,
      courses,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'FACULTY_COURSES_FETCH_FAILED',
      message: error.message || 'Failed to fetch faculty courses',
    });
  }
});

/**
 * GET /api/faculty/roster/:courseId
 * Return student roster for a course with attendance % and CIE marks
 */
router.get('/roster/:courseId', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;

    // Resolve course
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'COURSE_NOT_FOUND',
        message: `Course '${courseId}' not found`,
      });
    }

    // Query enrolled students
    const studentRows = db
      .prepare(`
        SELECT 
          u.id, u.email, u.enrollment_id as enrollmentId, u.full_name as fullName,
          u.role, u.department, u.semester, u.section, u.avatar_url as avatarUrl,
          u.is_active as isActive, u.created_at as createdAt
        FROM enrollments e
        JOIN users u ON e.student_id = u.id
        WHERE e.course_id = ?
        ORDER BY u.enrollment_id ASC
      `)
      .all(course.id) as any[];

    const students = studentRows.map((s) => {
      // Calculate attendance percentage in this course
      const attStats = db
        .prepare(`
          SELECT 
            COUNT(*) as conducted,
            SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as attended
          FROM attendance_logs
          WHERE student_id = ? AND course_id = ?
        `)
        .get(s.id, course.id) as { conducted: number; attended: number };

      const conducted = attStats.conducted || 0;
      const attended = attStats.attended || 0;
      const attendancePct = conducted > 0 ? Math.round((attended / conducted) * 10000) / 100 : 100.0;

      // Fetch CIE score
      const cieRow = db
        .prepare('SELECT total_internal FROM cie_marks WHERE student_id = ? AND course_id = ?')
        .get(s.id, course.id) as any;

      const cieScore = cieRow ? cieRow.total_internal : 0;

      return {
        ...s,
        isActive: Boolean(s.isActive),
        attendancePct,
        cieScore,
      };
    });

    return res.status(200).json({
      success: true,
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      totalStudents: students.length,
      students,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'ROSTER_FETCH_FAILED',
      message: error.message || 'Failed to fetch course roster',
    });
  }
});

/**
 * GET /api/faculty/attendance/session
 * Check if attendance was already recorded for a specific date and course, and retrieve student statuses
 */
router.get('/attendance/session', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId, date } = req.query;

    if (!courseId || !date) {
      return res.status(400).json({
        success: false,
        error: 'MISSING_PARAMS',
        message: 'courseId and date query parameters are required',
      });
    }

    const course = db
      .prepare('SELECT id, code FROM courses WHERE id = ? OR code = ?')
      .get(String(courseId), String(courseId)) as any;

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'COURSE_NOT_FOUND',
        message: 'Course not found',
      });
    }

    const records = db
      .prepare(`
        SELECT student_id as studentId, status 
        FROM attendance_logs 
        WHERE course_id = ? AND date = ?
      `)
      .all(course.id, String(date)) as Array<{ studentId: string; status: 'PRESENT' | 'ABSENT' | 'EXCUSED' }>;

    return res.status(200).json({
      success: true,
      exists: records.length > 0,
      count: records.length,
      records,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'ATTENDANCE_SESSION_FETCH_FAILED',
      message: error.message || 'Failed to fetch session attendance',
    });
  }
});

/**
 * POST /api/faculty/attendance/batch
 * Record or edit attendance for students with duplicate-date protection (FAC-01)
 */
router.post('/attendance/batch', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId, date, allowUpdate, isUpdate } = req.body;
    const records = req.body.records || req.body.attendanceRecords;

    if (!courseId || !date || !Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'courseId, date, and records array are required.',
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
          message: `Course '${courseId}' not found`,
        },
      });
    }

    // Role Ownership Guard: FACULTY can only record attendance for courses assigned to them
    if (req.user?.role === 'FACULTY' && course.faculty_id !== req.user?.id) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN_COURSE_ACCESS',
          message: `You are only authorized to manage attendance and curriculum for your own assigned courses. Course ${course.code} is assigned to another instructor.`,
        },
      });
    }

    // Check duplicate-date protection (FAC-01)
    const existing = db
      .prepare('SELECT COUNT(*) as count FROM attendance_logs WHERE course_id = ? AND date = ?')
      .get(course.id, date) as { count: number };

    const shouldUpdate = Boolean(allowUpdate || isUpdate);

    if (existing && existing.count > 0 && !shouldUpdate) {
      return res.status(409).json({
        success: false,
        canEdit: true,
        error: {
          code: 'ATTENDANCE_EXISTS',
          message: `Attendance for course ${course.code} on date ${date} has already been recorded. Use the Edit Attendance option to modify existing entries.`,
        },
      });
    }

    // Execute batch insert or update in a transaction
    const conductedBy = req.user?.id || course.faculty_id;
    const insertStmt = db.prepare(`
      INSERT INTO attendance_logs (id, student_id, course_id, date, status, conducted_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    `);

    const performSave = db.transaction((rows: typeof records) => {
      if (existing && existing.count > 0) {
        db.prepare('DELETE FROM attendance_logs WHERE course_id = ? AND date = ?').run(course.id, date);
      }
      for (const r of rows) {
        const id = `att-${course.id}-${r.studentId}-${date}-${Math.random().toString(36).substring(2, 7)}`;
        const status = ['PRESENT', 'ABSENT', 'EXCUSED'].includes(r.status) ? r.status : 'PRESENT';
        insertStmt.run(id, r.studentId, course.id, date, status, conductedBy);
      }
    });

    performSave(records);

    // Calculate newly shortlisted / attendance shortage students (< 75% in this course)
    let newlyShortlistedCount = 0;
    for (const r of records) {
      const stats = db
        .prepare(`
          SELECT 
            COUNT(*) as conducted,
            SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as attended
          FROM attendance_logs
          WHERE student_id = ? AND course_id = ?
        `)
        .get(r.studentId, course.id) as { conducted: number; attended: number };

      if (stats && stats.conducted > 0) {
        const pct = (stats.attended / stats.conducted) * 100;
        if (pct < 75.0) {
          newlyShortlistedCount++;
        }
      }
    }

    return res.status(200).json({
      success: true,
      isUpdated: Boolean(existing && existing.count > 0),
      markedCount: records.length,
      newlyShortlistedCount,
      message: existing && existing.count > 0
        ? `Attendance for ${date} successfully updated for ${records.length} students.`
        : `Batch attendance successfully recorded for ${records.length} students.`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'ATTENDANCE_BATCH_FAILED',
        message: error.message || 'Failed to submit batch attendance',
      },
    });
  }
});

/**
 * POST /api/faculty/cie/batch
 * Record Continuous Internal Evaluation (CIE) test marks
 */
router.post('/cie/batch', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId, records } = req.body;

    if (!courseId || !Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'courseId and records array are required.',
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
          message: `Course '${courseId}' not found`,
        },
      });
    }

    // Role Ownership Guard: FACULTY can only enter CIE marks for courses assigned to them
    if (req.user?.role === 'FACULTY' && course.faculty_id !== req.user?.id) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN_COURSE_ACCESS',
          message: `You are only authorized to evaluate marks for your own assigned courses. Course ${course.code} is assigned to another instructor.`,
        },
      });
    }

    // Validate marks bounds: UT1 <= 20, UT2 <= 20, Assignment <= 10
    for (const r of records) {
      if (
        r.unitTest1 < 0 || r.unitTest1 > 20 ||
        r.unitTest2 < 0 || r.unitTest2 > 20 ||
        r.assignmentScore < 0 || r.assignmentScore > 10
      ) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_MARKS',
            message: 'Marks exceed limits: Unit Test 1 (<=20), Unit Test 2 (<=20), Assignment (<=10)',
          },
        });
      }
    }

    // Upsert CIE marks
    const upsertStmt = db.prepare(`
      INSERT INTO cie_marks (id, student_id, course_id, unit_test_1, unit_test_2, assignment_score, total_internal, max_internal)
      VALUES (?, ?, ?, ?, ?, ?, ?, 50)
      ON CONFLICT(student_id, course_id) DO UPDATE SET
        unit_test_1 = excluded.unit_test_1,
        unit_test_2 = excluded.unit_test_2,
        assignment_score = excluded.assignment_score,
        total_internal = excluded.total_internal
    `);

    const updateMany = db.transaction((rows: typeof records) => {
      for (const r of rows) {
        const id = `cie-${course.id}-${r.studentId}`;
        const total = r.unitTest1 + r.unitTest2 + r.assignmentScore;
        upsertStmt.run(id, r.studentId, course.id, r.unitTest1, r.unitTest2, r.assignmentScore, total);
      }
    });

    updateMany(records);

    return res.status(200).json({
      success: true,
      updatedCount: records.length,
      message: `CIE marks successfully updated for ${records.length} students.`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'CIE_BATCH_FAILED',
        message: error.message || 'Failed to update CIE marks',
      },
    });
  }
});

/**
 * POST /api/faculty/resources/upload
 * Upload study material with AI indexing flag (FAC-02)
 */
router.post('/resources/upload', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const {
      courseId,
      unitNumber,
      title,
      fileType = 'PDF',
      fileUrl,
      fileSize = '2.4 MB',
      isApprovedForAI = true,
      contentSnippet,
      isCorrupt,
    } = req.body;

    // Validate required fields
    if (!courseId || !unitNumber || !title) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'courseId, unitNumber, and title are required.',
        },
      });
    }

    // FAC-02: Corrupt or invalid file format rejection
    const allowedTypes = ['PDF', 'DOCX', 'TEXT'];
    const normalizedType = String(fileType).toUpperCase();
    if (!allowedTypes.includes(normalizedType) || isCorrupt) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_FILE_FORMAT',
          message: 'Invalid file format. Only valid PDF, DOCX, and TEXT files are supported.',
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
          message: `Course '${courseId}' not found`,
        },
      });
    }

    // Role Ownership Guard: FACULTY can only upload materials for their own courses
    if (req.user?.role === 'FACULTY' && course.faculty_id !== req.user?.id) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN_COURSE_ACCESS',
          message: `You are only authorized to upload materials for your own assigned courses. Course ${course.code} is assigned to another instructor.`,
        },
      });
    }

    const matId = `mat-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const uploadedBy = req.user?.id || course.faculty_id;
    const isApprovedFlag = isApprovedForAI ? 1 : 0;
    const resolvedUrl = fileUrl || `/uploads/materials/${matId}.${normalizedType.toLowerCase()}`;
    const resolvedSnippet = contentSnippet || `Comprehensive academic study notes for Unit ${unitNumber}: ${title}.`;

    db.prepare(`
      INSERT INTO study_materials (
        id, course_id, unit_number, title, file_type, file_url, file_size,
        uploaded_by, is_approved_for_ai, content_snippet, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(
      matId,
      course.id,
      Number(unitNumber),
      title,
      normalizedType,
      resolvedUrl,
      fileSize,
      uploadedBy,
      isApprovedFlag,
      resolvedSnippet
    );

    const material: StudyMaterial = {
      id: matId,
      courseId: course.id,
      unitNumber: Number(unitNumber),
      title,
      fileType: normalizedType as any,
      fileUrl: resolvedUrl,
      fileSize,
      uploadedBy,
      uploadedAt: new Date().toISOString(),
      isApprovedForAI: Boolean(isApprovedFlag),
      contentSnippet: resolvedSnippet,
    };

    return res.status(201).json({
      success: true,
      material,
      message: `Resource uploaded successfully. ${isApprovedFlag ? 'Indexed and approved for Course AI Tutor.' : 'Pending AI indexing approval.'}`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'RESOURCE_UPLOAD_FAILED',
        message: error.message || 'Failed to upload study material',
      },
    });
  }
});

/**
 * GET /api/faculty/resources/:courseId
 * Fetch study materials for a course with AI indexing status
 */
router.get('/resources/:courseId', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;

    const course = db
      .prepare('SELECT id FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;
    const resolvedId = course ? course.id : courseId;

    const materials = db
      .prepare(`
        SELECT * FROM study_materials
        WHERE course_id = ?
        ORDER BY unit_number ASC, created_at DESC
      `)
      .all(resolvedId) as any[];

    return res.status(200).json({
      success: true,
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
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'RESOURCES_FETCH_FAILED',
        message: error.message || 'Failed to fetch study materials',
      },
    });
  }
});

/**
 * POST /api/faculty/bloom-matrix/generate & /api/faculty/ai/bloom-matrix/generate
 * Bloom's Taxonomy Matrix Exam Paper Generator (FAC-05)
 */
const handleBloomMatrixGenerate = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId, totalMarks, matrix, examTitle, durationMinutes } = req.body;

    if (!courseId || totalMarks === undefined || !Array.isArray(matrix)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'courseId, totalMarks, and matrix array are required.',
        },
      });
    }

    // Check mark balance (FAC-05)
    const calculatedSum = matrix.reduce((acc: number, c: BloomMatrixCell) => acc + (c.marksAssigned || 0), 0);
    if (calculatedSum !== Number(totalMarks)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'BLOOM_MARK_IMBALANCE',
          message: `Mark sum (${calculatedSum}) does not match target total marks (${totalMarks}). Mark balance is required before generating.`,
          calculatedSum,
          targetTotal: Number(totalMarks),
          difference: calculatedSum - Number(totalMarks),
        },
      });
    }

    const paper = await AIEngine.generateBloomExamPaper(
      courseId,
      Number(totalMarks),
      matrix,
      examTitle,
      durationMinutes ? Number(durationMinutes) : 90
    );

    // Persist to question_papers
    const course = db
      .prepare('SELECT id FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;
    const resolvedCourseId = course ? course.id : courseId;
    const createdBy = req.user?.id || 'user-fac-01';

    try {
      db.prepare(`
        INSERT INTO question_papers (
          id, course_id, exam_title, total_marks, duration_minutes,
          bloom_matrix_json, paper_json, marking_scheme_json, model_answers_json,
          created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(
        paper.id,
        resolvedCourseId,
        paper.examTitle,
        paper.totalMarks,
        paper.durationMinutes,
        JSON.stringify(matrix),
        JSON.stringify({ questions: paper.questions }),
        JSON.stringify(paper.markingScheme),
        JSON.stringify(paper.modelAnswers),
        createdBy
      );
    } catch (dbErr: any) {
      console.warn('[DB INSERT QUESTION PAPER WARNING]', dbErr.message);
    }

    return res.status(200).json({
      success: true,
      paper,
      ...paper,
    });
  } catch (error: any) {
    if (error.message?.includes('BLOOM_MARK_IMBALANCE')) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'BLOOM_MARK_IMBALANCE',
          message: error.message,
        },
      });
    }
    return res.status(500).json({
      success: false,
      error: {
        code: 'BLOOM_GEN_FAILED',
        message: error.message || 'Failed to generate Bloom matrix exam paper',
      },
    });
  }
};
router.post('/bloom-matrix/generate', handleBloomMatrixGenerate);
router.post('/ai/bloom-matrix/generate', handleBloomMatrixGenerate);

/**
 * GET /api/faculty/evaluator/submissions/:assignmentId & /api/faculty/ai/evaluator/submissions/:assignmentId
 * Split-Screen Rubric Workbench submission inspector (FAC-03)
 */
const handleGetEvaluatorSubmissions = (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { assignmentId } = req.params;

    const query = `
      SELECT 
        s.*,
        u.full_name as student_name,
        u.enrollment_id,
        c.code as course_code
      FROM assignment_submissions s
      JOIN users u ON s.student_id = u.id
      JOIN courses c ON s.course_id = c.id
      WHERE s.id = ? OR s.course_id = ? OR c.code = ? OR s.assignment_title LIKE ?
      ORDER BY s.submitted_at DESC
    `;
    const searchPattern = `%${assignmentId}%`;
    let rows = db.prepare(query).all(assignmentId, assignmentId, assignmentId, searchPattern) as any[];

    if (rows.length === 0) {
      rows = db.prepare(`
        SELECT 
          s.*,
          u.full_name as student_name,
          u.enrollment_id,
          c.code as course_code
        FROM assignment_submissions s
        JOIN users u ON s.student_id = u.id
        JOIN courses c ON s.course_id = c.id
        ORDER BY s.submitted_at DESC
      `).all() as any[];
    }

    const submissions: AssignmentSubmission[] = rows.map((r) => {
      const criteria: RubricCriterion[] = JSON.parse(r.rubric_json || '[]');
      const hasOverride = criteria.some((c) => c.status === 'OVERRIDDEN');

      return {
        id: r.id,
        assignmentId: r.id,
        assignmentTitle: r.assignment_title,
        courseCode: r.course_code,
        studentId: r.student_id,
        studentName: r.student_name,
        enrollmentId: r.enrollment_id,
        submittedAt: r.submitted_at,
        textContent: r.text_content,
        codeSnippet: r.code_snippet,
        similarityScore: r.similarity_score,
        rubricCriteria: criteria,
        overallFeedback: r.overall_feedback || '',
        facultyReviewStatus: r.faculty_review_status,
        totalMarksAwarded: r.total_marks_awarded,
        totalMaxMarks: r.total_max_marks,
        facultyOverride: hasOverride,
      };
    });

    return res.status(200).json({
      success: true,
      total: submissions.length,
      submissions,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'SUBMISSIONS_FETCH_FAILED',
        message: error.message || 'Failed to fetch assignment submissions',
      },
    });
  }
};
router.get('/evaluator/submissions/:assignmentId', handleGetEvaluatorSubmissions);
router.get('/ai/evaluator/submissions/:assignmentId', handleGetEvaluatorSubmissions);

/**
 * POST /api/faculty/evaluator/grade & /api/faculty/ai/evaluator/grade
 * Persist faculty rubric criterion marks with override tracking (FAC-04)
 */
const handleGradeSubmission = (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { submissionId, rubricCriteria, feedback, overallFeedback } = req.body;

    if (!submissionId || !Array.isArray(rubricCriteria)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'submissionId and rubricCriteria array are required.',
        },
      });
    }

    const existing = db
      .prepare('SELECT * FROM assignment_submissions WHERE id = ?')
      .get(submissionId) as any;

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SUBMISSION_NOT_FOUND',
          message: `Submission '${submissionId}' not found.`,
        },
      });
    }

    // Boundary check (FAC-04): ensure awardedMarks <= maxMarks and >= 0 for all criteria
    let facultyOverride = false;
    for (const c of rubricCriteria) {
      if (c.awardedMarks === undefined || c.awardedMarks === null || c.awardedMarks < 0 || c.awardedMarks > c.maxMarks) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MARK_EXCEEDS_CEILING',
            message: `Awarded mark (${c.awardedMarks}) cannot exceed maximum allowed marks (${c.maxMarks}) for criterion '${c.name}'.`,
          },
        });
      }

      if (c.awardedMarks !== c.aiSuggestedMarks || c.status === 'OVERRIDDEN') {
        c.status = 'OVERRIDDEN';
        facultyOverride = true;
      }
    }

    const totalAwarded = rubricCriteria.reduce((sum: number, c: RubricCriterion) => sum + c.awardedMarks, 0);
    const finalFeedback = feedback || overallFeedback || existing.overall_feedback || 'Graded by Faculty.';

    db.prepare(`
      UPDATE assignment_submissions
      SET 
        rubric_json = ?,
        total_marks_awarded = ?,
        overall_feedback = ?,
        faculty_review_status = 'GRADED'
      WHERE id = ?
    `).run(
      JSON.stringify(rubricCriteria),
      totalAwarded,
      finalFeedback,
      submissionId
    );

    const updated = db.prepare(`
      SELECT 
        s.*,
        u.full_name as student_name,
        u.enrollment_id,
        c.code as course_code
      FROM assignment_submissions s
      JOIN users u ON s.student_id = u.id
      JOIN courses c ON s.course_id = c.id
      WHERE s.id = ?
    `).get(submissionId) as any;

    const submission: AssignmentSubmission = {
      id: updated.id,
      assignmentId: updated.id,
      assignmentTitle: updated.assignment_title,
      courseCode: updated.course_code,
      studentId: updated.student_id,
      studentName: updated.student_name,
      enrollmentId: updated.enrollment_id,
      submittedAt: updated.submitted_at,
      textContent: updated.text_content,
      codeSnippet: updated.code_snippet,
      similarityScore: updated.similarity_score,
      rubricCriteria,
      overallFeedback: finalFeedback,
      facultyReviewStatus: 'GRADED',
      totalMarksAwarded: totalAwarded,
      totalMaxMarks: updated.total_max_marks,
    };

    return res.status(200).json({
      success: true,
      submission,
      faculty_override: facultyOverride,
      facultyOverride,
      message: `Grade successfully finalized. Total score: ${totalAwarded}/${updated.total_max_marks}`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'GRADING_FAILED',
        message: error.message || 'Failed to post submission grade',
      },
    });
  }
};
router.post('/evaluator/grade', handleGradeSubmission);
router.post('/ai/evaluator/grade', handleGradeSubmission);

/**
 * GET /api/faculty/assignments
 * Return assignments created by faculty with submission stats
 */
router.get('/assignments', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const facultyId = req.user?.id;
    const userRole = req.user?.role;

    let query = `
      SELECT 
        a.*, c.code as course_code, c.title as course_title,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = a.course_id) as total_students,
        (SELECT COUNT(*) FROM assignment_submissions s WHERE s.assignment_id = a.id) as submitted_count,
        (SELECT COUNT(*) FROM assignment_submissions s WHERE s.assignment_id = a.id AND s.faculty_review_status = 'GRADED') as graded_count
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
    `;
    const params: any[] = [];
    if (userRole === 'FACULTY' && facultyId) {
      query += ' WHERE c.faculty_id = ?';
      params.push(facultyId);
    }
    query += ' ORDER BY a.due_date ASC';

    const rows = db.prepare(query).all(...params) as any[];

    const assignments = rows.map((r) => ({
      id: r.id,
      courseId: r.course_id,
      courseCode: r.course_code,
      courseTitle: r.course_title,
      title: r.title,
      description: r.description,
      unitNumber: r.unit_number,
      dueDate: r.due_date,
      maxMarks: r.max_marks,
      teacherPdfUrl: r.teacher_pdf_url,
      totalStudents: r.total_students || 0,
      submittedCount: r.submitted_count || 0,
      gradedCount: r.graded_count || 0,
      pendingCount: (r.submitted_count || 0) - (r.graded_count || 0),
    }));

    return res.status(200).json({ success: true, assignments });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch assignments' });
  }
});

/**
 * POST /api/faculty/assignments
 * Create a new assignment and generate teacher question sheet PDF
 */
router.post('/assignments', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const facultyId = req.user?.id || 'user-fac-01';
    const { courseId, title, description, unitNumber, dueDate, maxMarks = 50, questions = [] } = req.body;

    if (!courseId || !title || !unitNumber || !dueDate) {
      return res.status(400).json({ success: false, message: 'Missing required assignment fields' });
    }

    const course = db.prepare('SELECT * FROM courses WHERE id = ? OR code = ?').get(courseId, courseId) as any;
    if (!course) {
      return res.status(404).json({ success: false, message: `Course ${courseId} not found` });
    }

    const asgId = `asg-${course.code.toLowerCase()}-${Date.now()}`;
    const pdfFileName = `assignment_${course.code.toLowerCase()}_${Date.now()}.pdf`;
    const pdfPath = path.resolve(process.cwd(), 'uploads', 'assignments', pdfFileName);

    const questionsList = questions.length > 0 ? questions : [
      { qNumber: 1, question: `Explain the core concepts and architectural components of Unit ${unitNumber} in ${course.title}.`, marks: 25, bloomsLevel: 'L3 Apply' },
      { qNumber: 2, question: `Derive the mathematical formulas and verify analytical properties for Unit ${unitNumber}.`, marks: 25, bloomsLevel: 'L4 Analyze' },
    ];

    await PDFService.generateAssignmentPDF(
      course.code,
      course.title,
      title,
      Number(unitNumber),
      dueDate,
      Number(maxMarks),
      questionsList,
      pdfPath
    );

    const teacherPdfUrl = `/uploads/assignments/${pdfFileName}`;

    db.prepare(`
      INSERT INTO assignments (id, course_id, title, description, unit_number, due_date, max_marks, teacher_pdf_url, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(asgId, course.id, title, description || '', Number(unitNumber), dueDate, Number(maxMarks), teacherPdfUrl, facultyId);

    return res.status(201).json({
      success: true,
      message: 'Assignment created successfully and teacher PDF compiled.',
      assignmentId: asgId,
      teacherPdfUrl,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to create assignment' });
  }
});

/**
 * GET /api/faculty/assignments/:id/submissions
 * Get student submissions for an assignment
 */
router.get('/assignments/:id/submissions', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { id } = req.params;

    const rows = db.prepare(`
      SELECT s.*, u.full_name as student_name, u.enrollment_id, u.email as student_email
      FROM assignment_submissions s
      JOIN users u ON s.student_id = u.id
      WHERE s.assignment_id = ?
      ORDER BY s.submitted_at DESC
    `).all(id) as any[];

    const submissions = rows.map((r) => ({
      id: r.id,
      studentId: r.student_id,
      studentName: r.student_name,
      enrollmentId: r.enrollment_id,
      studentEmail: r.student_email,
      assignmentId: r.assignment_id,
      assignmentTitle: r.assignment_title,
      submittedAt: r.submitted_at,
      textContent: r.text_content,
      codeSnippet: r.code_snippet,
      similarityScore: r.similarity_score,
      rubricCriteria: JSON.parse(r.rubric_json || '[]'),
      overallFeedback: r.overall_feedback,
      facultyReviewStatus: r.faculty_review_status,
      totalMarksAwarded: r.total_marks_awarded,
      totalMaxMarks: r.total_max_marks,
      studentPdfUrl: r.student_pdf_url,
    }));

    return res.status(200).json({ success: true, submissions });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch assignment submissions' });
  }
});

export default router;
