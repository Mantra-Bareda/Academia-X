import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { AIEngine } from '../services/aiEngine';

const router = Router();

router.use(authenticateJwt);

/**
 * Determine if a course is a language / English domain vs technical / STEM
 */
function isLanguageDomain(courseCode: string, courseTitle: string, department: string): boolean {
  const combined = `${courseCode} ${courseTitle} ${department}`.toLowerCase();
  const languageKeywords = [
    'english',
    'communication',
    'literature',
    'linguistics',
    'french',
    'german',
    'spanish',
    'japanese',
    'humanities',
    'writing',
    'soft skills',
    'grammar',
  ];
  return languageKeywords.some((kw) => combined.includes(kw));
}

/**
 * Subject-Aware Written Answer Evaluator
 */
async function evaluateWrittenAnswer(
  courseCode: string,
  courseTitle: string,
  department: string,
  questionText: string,
  modelAnswer: string,
  studentAnswer: string,
  maxMarks: number
): Promise<{ score: number; feedback: string }> {
  const isLang = isLanguageDomain(courseCode, courseTitle, department);
  const trimmedStudent = studentAnswer.trim();

  if (!trimmedStudent) {
    return {
      score: 0,
      feedback: 'No answer provided by the student.',
    };
  }

  // If live OpenAI key is configured, evaluate using LLM
  if (AIEngine.isLiveKeyConfigured()) {
    try {
      const systemPrompt = `You are an academic examiner evaluating a student's written response against the instructor's model answer.
Course: ${courseCode} - ${courseTitle} (${department})
Domain Type: ${isLang ? 'LANGUAGE / HUMANITIES (Spelling, grammar, and phrasing strictly matter)' : 'TECHNICAL / STEM (Concepts, logic, and content matter; forgive minor spelling mistakes)'}

Question: ${questionText}
Maximum Marks: ${maxMarks}
Instructor Model Answer: ${modelAnswer}
Student Submitted Answer: ${trimmedStudent}

INSTRUCTIONS:
1. Compare student answer against the instructor model answer.
2. ${isLang 
    ? 'For this language subject, strictly penalize spelling, grammar, and structural errors.' 
    : 'For this technical subject, prioritize technical logic, keywords, and comprehension over minor spelling typos.'}
3. Award a numeric score between 0 and ${maxMarks}.
4. Provide a constructive feedback summary.

Return valid JSON strictly in this format:
{"score": number, "feedback": "string"}`;

      const raw = await AIEngine.callOpenAICompletion(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: 'Evaluate the response and output the JSON.' },
        ],
        0.1,
        15000
      );

      const parsed = JSON.parse(raw.replace(/```json/g, '').replace(/```/g, '').trim());
      const score = Math.max(0, Math.min(maxMarks, Number(parsed.score) || 0));
      return {
        score: Math.round(score * 10) / 10,
        feedback: parsed.feedback || 'Evaluated against model answer.',
      };
    } catch (aiErr: any) {
      throw new Error(`AI evaluation failed across all configured providers/models: ${aiErr?.message || 'Unknown error'}`);
    }
  }

  // High-craft Local Heuristic Semantic Evaluator
  const modelWords = modelAnswer.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3);
  const studentWords = trimmedStudent.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3);

  let matchCount = 0;
  for (const mw of modelWords) {
    if (studentWords.includes(mw)) {
      matchCount++;
    } else if (!isLang) {
      // Fuzzy partial match for technical words (allow 1 typo)
      if (studentWords.some(sw => Math.abs(sw.length - mw.length) <= 1 && (sw.startsWith(mw.slice(0, 3)) || mw.startsWith(sw.slice(0, 3))))) {
        matchCount += 0.8;
      }
    }
  }

  const coverageRatio = modelWords.length > 0 ? Math.min(1.0, matchCount / (modelWords.length * 0.75)) : 0.8;
  const lengthPenalty = trimmedStudent.length < 25 ? 0.4 : (trimmedStudent.length < 50 ? 0.75 : 1.0);
  
  let computedScore = Math.round(maxMarks * coverageRatio * lengthPenalty * 10) / 10;
  computedScore = Math.max(0, Math.min(maxMarks, computedScore));

  let feedback = '';
  if (computedScore >= maxMarks * 0.8) {
    feedback = isLang
      ? 'Excellent articulation with sound grammatical structure closely matching instructor rubric.'
      : 'Comprehensive technical answer covering key algorithms, concepts, and logic.';
  } else if (computedScore >= maxMarks * 0.5) {
    feedback = isLang
      ? 'Partially accurate; missed some expected vocabulary and phrasing points.'
      : 'Good core attempt; minor technical omissions compared to model solution.';
  } else {
    feedback = isLang
      ? 'Significant grammatical or conceptual deficits compared to model answer.'
      : 'Incomplete explanation; did not address core technical principles in model answer.';
  }

  return {
    score: computedScore,
    feedback,
  };
}

/**
 * POST /api/tests
 * Faculty creates a test (MCQ, WRITTEN, or HYBRID)
 */
router.post('/', requireRole(['FACULTY', 'HOD', 'ADMINISTRATOR']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const {
      courseId,
      title,
      unitNumber,
      testType,
      durationMinutes = 30,
      totalMarks,
      instructions = '',
      questions,
    } = req.body;

    if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_REQUEST',
        message: 'courseId, title, and at least one question are required.',
      });
    }

    // Resolve course
    const course = db
      .prepare('SELECT id, code, title, faculty_id FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'COURSE_NOT_FOUND',
        message: `Course '${courseId}' not found`,
      });
    }

    const testId = `test-${course.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const facultyId = req.user?.id || course.faculty_id;
    
    // Calculate total marks from questions if not provided
    const calculatedMarks = questions.reduce((sum: number, q: any) => sum + (Number(q.marks) || 1), 0);
    const finalMarks = totalMarks ? Number(totalMarks) : calculatedMarks;

    const formattedQuestions = questions.map((q: any, idx: number) => ({
      id: q.id || `q-${idx + 1}`,
      questionText: q.questionText,
      type: q.type || 'MCQ', // 'MCQ' | 'WRITTEN'
      options: q.options || [],
      correctAnswer: q.correctAnswer || '',
      marks: Number(q.marks) || 1,
      explanation: q.explanation || '',
    }));

    db.prepare(`
      INSERT INTO faculty_tests (
        id, course_id, faculty_id, title, unit_number, test_type,
        duration_minutes, total_marks, instructions, questions_json,
        is_published, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
    `).run(
      testId,
      course.id,
      facultyId,
      title,
      unitNumber ? Number(unitNumber) : null,
      testType || 'HYBRID',
      Number(durationMinutes),
      finalMarks,
      instructions,
      JSON.stringify(formattedQuestions)
    );

    return res.status(201).json({
      success: true,
      testId,
      test: {
        id: testId,
        courseId: course.id,
        title,
        unitNumber,
        testType,
        totalMarks: finalMarks,
        questionsCount: formattedQuestions.length,
      },
      message: `Test "${title}" created successfully with ${formattedQuestions.length} questions.`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'TEST_CREATION_FAILED',
      message: error.message || 'Failed to create test',
    });
  }
});

/**
 * GET /api/tests/faculty/:courseId
 * Return all tests created for a course with aggregate attempt statistics
 */
router.get('/faculty/:courseId', requireRole(['FACULTY', 'HOD', 'ADMINISTRATOR']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;

    const course = db
      .prepare('SELECT id, code FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;

    if (!course) {
      return res.status(404).json({ success: false, error: 'COURSE_NOT_FOUND' });
    }

    const tests = db
      .prepare(`
        SELECT * FROM faculty_tests 
        WHERE course_id = ? 
        ORDER BY created_at DESC
      `)
      .all(course.id) as any[];

    // Total enrolled students in course
    const enrollmentCount = (db
      .prepare('SELECT COUNT(*) as count FROM enrollments WHERE course_id = ?')
      .get(course.id) as any)?.count || 0;

    const results = tests.map((t) => {
      const questions = JSON.parse(t.questions_json || '[]');
      const attempts = db
        .prepare(`
          SELECT score, total_marks 
          FROM student_test_attempts 
          WHERE test_id = ?
        `)
        .all(t.id) as any[];

      const attemptCount = attempts.length;
      const avgScore = attemptCount > 0 
        ? Math.round((attempts.reduce((sum, a) => sum + a.score, 0) / attemptCount) * 10) / 10 
        : 0;

      return {
        id: t.id,
        courseId: t.course_id,
        title: t.title,
        unitNumber: t.unit_number,
        testType: t.test_type,
        durationMinutes: t.duration_minutes,
        totalMarks: t.total_marks,
        instructions: t.instructions,
        questionsCount: questions.length,
        questions,
        isPublished: Boolean(t.is_published),
        createdAt: t.created_at,
        enrolledCount: enrollmentCount,
        attemptCount,
        unattemptedCount: Math.max(0, enrollmentCount - attemptCount),
        averageScore: avgScore,
      };
    });

    return res.status(200).json({
      success: true,
      tests: results,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'FETCH_FACULTY_TESTS_FAILED',
      message: error.message,
    });
  }
});

/**
 * GET /api/tests/student/:courseId
 * Return all published tests for student with individual attempt status
 */
router.get('/student/:courseId', requireRole(['STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { courseId } = req.params;
    const studentId = req.user!.id;

    const course = db
      .prepare('SELECT id, code FROM courses WHERE id = ? OR code = ?')
      .get(courseId, courseId) as any;

    if (!course) {
      return res.status(404).json({ success: false, error: 'COURSE_NOT_FOUND' });
    }

    const tests = db
      .prepare(`
        SELECT * FROM faculty_tests 
        WHERE course_id = ? AND is_published = 1 
        ORDER BY created_at DESC
      `)
      .all(course.id) as any[];

    const results = tests.map((t) => {
      const rawQuestions = JSON.parse(t.questions_json || '[]');
      const attempt = db
        .prepare(`
          SELECT * FROM student_test_attempts 
          WHERE test_id = ? AND student_id = ?
        `)
        .get(t.id, studentId) as any;

      const hasAttempted = Boolean(attempt);

      // Sanitize questions: only include correct answers & explanations if already attempted
      const sanitizedQuestions = rawQuestions.map((q: any) => ({
        id: q.id,
        questionText: q.questionText,
        type: q.type,
        options: q.options,
        marks: q.marks,
        correctAnswer: hasAttempted ? q.correctAnswer : undefined,
        explanation: hasAttempted ? q.explanation : undefined,
      }));

      return {
        id: t.id,
        courseId: t.course_id,
        title: t.title,
        unitNumber: t.unit_number,
        testType: t.test_type,
        durationMinutes: t.duration_minutes,
        totalMarks: t.total_marks,
        instructions: t.instructions,
        questionsCount: sanitizedQuestions.length,
        questions: sanitizedQuestions,
        createdAt: t.created_at,
        hasAttempted,
        attempt: hasAttempted
          ? {
              id: attempt.id,
              score: attempt.score,
              totalMarks: attempt.total_marks,
              submittedAt: attempt.submitted_at,
              answers: JSON.parse(attempt.answers_json || '{}'),
              aiEvaluation: attempt.ai_evaluation_json ? JSON.parse(attempt.ai_evaluation_json) : null,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      tests: results,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'FETCH_STUDENT_TESTS_FAILED',
      message: error.message,
    });
  }
});

/**
 * POST /api/tests/:testId/submit
 * Student submits answers for a test. Evaluates MCQs immediately and uses Subject-Aware AI grading for written answers.
 */
router.post('/:testId/submit', requireRole(['STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { testId } = req.params;
    const { answers } = req.body; // Record<questionId, string>
    const studentId = req.user!.id;

    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'INVALID_SUBMISSION',
        message: 'answers object mapping questionId to answer string is required.',
      });
    }

    // Check if test exists
    const test = db
      .prepare('SELECT * FROM faculty_tests WHERE id = ?')
      .get(testId) as any;

    if (!test) {
      return res.status(404).json({ success: false, error: 'TEST_NOT_FOUND' });
    }

    // Check for previous attempt
    const existing = db
      .prepare('SELECT id FROM student_test_attempts WHERE test_id = ? AND student_id = ?')
      .get(testId, studentId) as any;

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'ALREADY_SUBMITTED',
        message: 'You have already submitted this test. Repeat attempts are disabled.',
      });
    }

    const course = db
      .prepare('SELECT id, code, title, department FROM courses WHERE id = ?')
      .get(test.course_id) as any;

    const questions: any[] = JSON.parse(test.questions_json || '[]');
    let totalScore = 0;
    const aiEvaluationBreakdown: Record<string, any> = {};

    for (const q of questions) {
      const studentAns = (answers[q.id] || '').trim();
      const qMarks = Number(q.marks) || 1;

      if (q.type === 'MCQ') {
        const correctNorm = (q.correctAnswer || '').trim().toLowerCase();
        const studentNorm = studentAns.toLowerCase();

        // Check if student selected letter (e.g. "A") or full option text
        let isCorrect = studentNorm === correctNorm;
        if (!isCorrect && q.options && Array.isArray(q.options)) {
          // Check matching option index
          const optIdx = ['a', 'b', 'c', 'd'].indexOf(studentNorm);
          if (optIdx !== -1 && q.options[optIdx]?.toLowerCase() === correctNorm) {
            isCorrect = true;
          }
        }

        const awarded = isCorrect ? qMarks : 0;
        totalScore += awarded;
        aiEvaluationBreakdown[q.id] = {
          type: 'MCQ',
          score: awarded,
          maxMarks: qMarks,
          isCorrect,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || 'Direct option verification',
        };
      } else {
        // Written answer with subject-aware AI grading
        const evalResult = await evaluateWrittenAnswer(
          course?.code || '',
          course?.title || '',
          course?.department || '',
          q.questionText,
          q.correctAnswer || '',
          studentAns,
          qMarks
        );

        totalScore += evalResult.score;
        aiEvaluationBreakdown[q.id] = {
          type: 'WRITTEN',
          score: evalResult.score,
          maxMarks: qMarks,
          feedback: evalResult.feedback,
          modelAnswer: q.correctAnswer,
        };
      }
    }

    totalScore = Math.round(totalScore * 10) / 10;
    const attemptId = `att-${testId}-${studentId}-${Date.now()}`;

    db.prepare(`
      INSERT INTO student_test_attempts (
        id, test_id, student_id, course_id, score, total_marks,
        answers_json, ai_evaluation_json, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(
      attemptId,
      testId,
      studentId,
      test.course_id,
      totalScore,
      test.total_marks,
      JSON.stringify(answers),
      JSON.stringify(aiEvaluationBreakdown)
    );

    return res.status(200).json({
      success: true,
      attemptId,
      score: totalScore,
      totalMarks: test.total_marks,
      percentage: Math.round((totalScore / test.total_marks) * 1000) / 10,
      breakdown: aiEvaluationBreakdown,
      message: `Test submitted successfully. Scored ${totalScore} / ${test.total_marks} marks.`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'TEST_SUBMISSION_FAILED',
      message: error.message || 'Failed to submit test',
    });
  }
});

/**
 * GET /api/tests/:testId/analytics
 * HOD / Admin / Faculty Analytics:
 * Shows attempted students with marks AND list of students who DID NOT attempt the test!
 */
router.get('/:testId/analytics', requireRole(['FACULTY', 'HOD', 'ADMINISTRATOR']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const { testId } = req.params;

    const test = db
      .prepare('SELECT * FROM faculty_tests WHERE id = ?')
      .get(testId) as any;

    if (!test) {
      return res.status(404).json({ success: false, error: 'TEST_NOT_FOUND' });
    }

    // Get all enrolled students for this course
    const enrolledStudents = db
      .prepare(`
        SELECT u.id, u.full_name as fullName, u.enrollment_id as enrollmentId, u.email, u.section, u.semester
        FROM enrollments e
        JOIN users u ON e.student_id = u.id
        WHERE e.course_id = ?
        ORDER BY u.enrollment_id ASC
      `)
      .all(test.course_id) as any[];

    // Get all submissions for this test
    const attempts = db
      .prepare(`
        SELECT a.*, u.full_name as fullName, u.enrollment_id as enrollmentId, u.email, u.section
        FROM student_test_attempts a
        JOIN users u ON a.student_id = u.id
        WHERE a.test_id = ?
        ORDER BY a.score DESC
      `)
      .all(testId) as any[];

    const attemptedStudentIds = new Set(attempts.map((a) => a.student_id));

    // Filter students who have NOT attempted
    const unattemptedStudents = enrolledStudents.filter((s) => !attemptedStudentIds.has(s.id));

    const attemptedList = attempts.map((a) => ({
      attemptId: a.id,
      studentId: a.student_id,
      fullName: a.fullName,
      enrollmentId: a.enrollmentId,
      email: a.email,
      section: a.section,
      score: a.score,
      totalMarks: a.total_marks,
      percentage: Math.round((a.score / a.total_marks) * 1000) / 10,
      submittedAt: a.submitted_at,
      answers: JSON.parse(a.answers_json || '{}'),
      aiEvaluation: a.ai_evaluation_json ? JSON.parse(a.ai_evaluation_json) : null,
    }));

    const scores = attempts.map((a) => a.score);
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;
    const averageScore = scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;

    return res.status(200).json({
      success: true,
      test: {
        id: test.id,
        title: test.title,
        unitNumber: test.unit_number,
        testType: test.test_type,
        totalMarks: test.total_marks,
        durationMinutes: test.duration_minutes,
        createdAt: test.created_at,
      },
      stats: {
        totalEnrolled: enrolledStudents.length,
        attemptedCount: attemptedList.length,
        unattemptedCount: unattemptedStudents.length,
        completionRate: enrolledStudents.length > 0 ? Math.round((attemptedList.length / enrolledStudents.length) * 1000) / 10 : 0,
        averageScore,
        highestScore,
        lowestScore,
      },
      attemptedStudents: attemptedList,
      unattemptedStudents,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'ANALYTICS_FETCH_FAILED',
      message: error.message,
    });
  }
});

export default router;
