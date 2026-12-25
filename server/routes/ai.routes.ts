import { Router, Response } from 'express';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { AIEngine } from '../services/aiEngine';
import { getDb } from '../db/connection';
import { BloomMatrixCell, RubricCriterion } from '../../src/types';

const router = Router();

// Protect ALL AI routes with JWT authentication
router.use(authenticateJwt);

/**
 * POST /api/ai/tutor/chat
 * Student & General AI Tutor with Course AI Source Provenance Pills (STU-05)
 */
router.post('/tutor/chat', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseId, unitNumber, questionText, message, query } = req.body;
    const effectiveQuestion = questionText || message || query;

    if (!courseId || !effectiveQuestion) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'courseId and questionText (or message) are required.',
        },
      });
    }

    const response = await AIEngine.chatWithTutor(
      courseId,
      unitNumber ? Number(unitNumber) : undefined,
      effectiveQuestion
    );

    return res.status(200).json({
      success: true,
      ...response,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'AI_TUTOR_FAILED',
        message: error.message || 'AI Tutor query failed',
      },
    });
  }
});

/**
 * POST /api/ai/notes/generate
 * Pedagogical AI Notes Generator with formula sheet and provenance pills (AI-NET-01)
 */
router.post('/notes/generate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseId, unitNumber = 1, topic } = req.body;

    if (!courseId || !topic) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'courseId and topic are required.',
        },
      });
    }

    const notes = await AIEngine.generateNotes(courseId, Number(unitNumber), topic);

    return res.status(200).json({
      success: true,
      notes,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'AI_NOTES_FAILED',
        message: error.message || 'Failed to generate notes',
      },
    });
  }
});

/**
 * POST /api/ai/questions/generate
 * Practice questions generator with Bloom's cognitive taxonomy level
 */
router.post('/questions/generate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      courseId,
      unitNumber = 1,
      topic = 'Core Unit Concepts',
      format = 'MCQ',
      count = 3,
      difficulty = 'MEDIUM',
    } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_COURSE_ID',
          message: 'courseId is required.',
        },
      });
    }

    const result = await AIEngine.generatePracticeQuestions(
      courseId,
      Number(unitNumber),
      topic,
      format,
      Number(count),
      difficulty as any
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'AI_QUESTIONS_FAILED',
        message: error.message || 'Failed to generate questions',
      },
    });
  }
});

/**
 * POST /api/ai/bloom-matrix/generate
 * Synchronized Question Paper, Marking Scheme, and Model Answers generator (FAC-05)
 * Role Guard: FACULTY, HOD, ADMINISTRATOR
 */
router.post(
  '/bloom-matrix/generate',
  requireRole(['FACULTY', 'HOD', 'ADMINISTRATOR']),
  async (req: AuthenticatedRequest, res: Response) => {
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

      // Persist generated exam paper to SQLite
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
  }
);

/**
 * POST /api/ai/rubric/evaluate
 * Human-in-the-Loop Rubric Evaluator
 */
router.post('/rubric/evaluate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseCode, assignmentTitle, submissionText, codeSnippet, existingCriteria } = req.body;
    if (!courseCode || !assignmentTitle || !submissionText) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'courseCode, assignmentTitle, and submissionText are required.',
        },
      });
    }

    const result = await AIEngine.evaluateAssignment(
      courseCode,
      assignmentTitle,
      submissionText,
      codeSnippet,
      existingCriteria
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'EVALUATION_FAILED',
        message: error.message || 'Failed to evaluate assignment',
      },
    });
  }
});

/**
 * POST /api/ai/recovery-pack/generate
 * Closed-Loop Recovery Study Pack generator
 */
router.post('/recovery-pack/generate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseId, triggerReason } = req.body;
    const studentId = req.user?.id || 'user-stu-01';

    if (!courseId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_COURSE_ID',
          message: 'courseId is required.',
        },
      });
    }

    const pack = await AIEngine.generateRecoveryPack(studentId, courseId, triggerReason);
    return res.status(200).json({
      success: true,
      recoveryPack: pack,
      ...pack,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'RECOVERY_PACK_FAILED',
        message: error.message || 'Failed to generate recovery pack',
      },
    });
  }
});

/**
 * POST /api/ai/doubts/triage
 * Doubt Pipeline Triage & Grounded Draft generator
 */
router.post('/doubts/triage', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseCode, unitNumber = 1, questionText } = req.body;
    if (!courseCode || !questionText) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'courseCode and questionText are required.',
        },
      });
    }

    const result = await AIEngine.triageDoubt(courseCode, Number(unitNumber), questionText);
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'DOUBT_TRIAGE_FAILED',
        message: error.message || 'Failed to triage doubt',
      },
    });
  }
});

export default router;
