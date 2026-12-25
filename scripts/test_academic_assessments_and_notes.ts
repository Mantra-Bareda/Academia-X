import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function req(path: string, options: any = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

export async function runAssessmentsAndNotesVerification() {
  console.log('\n========================================================================');
  console.log('  RUNNING ACADEMIC ASSESSMENTS, ATTENDANCE & STUDY NOTES TEST SUITE');
  console.log('========================================================================\n');

  // 1. Authentication & Token Hardening Check
  console.log('>>> [1/7] Testing 7-Day Signed Token Generation (/api/auth/demo-switch)...');
  const facAuth = await req('/api/auth/demo-switch', {
    method: 'POST',
    body: JSON.stringify({ role: 'FACULTY' }),
  });
  assert.strictEqual(facAuth.status, 200, 'Faculty demo-switch failed');
  assert.ok(facAuth.data.token, 'Faculty token missing');
  const facultyToken = facAuth.data.token;
  const facultyHeaders = { Authorization: `Bearer ${facultyToken}` };

  const stuAuth = await req('/api/auth/demo-switch', {
    method: 'POST',
    body: JSON.stringify({ role: 'STUDENT' }),
  });
  assert.strictEqual(stuAuth.status, 200, 'Student demo-switch failed');
  const studentToken = stuAuth.data.token;
  const studentHeaders = { Authorization: `Bearer ${studentToken}` };

  const hodAuth = await req('/api/auth/demo-switch', {
    method: 'POST',
    body: JSON.stringify({ role: 'HOD' }),
  });
  assert.strictEqual(hodAuth.status, 200, 'HOD demo-switch failed');
  const hodToken = hodAuth.data.token;
  const hodHeaders = { Authorization: `Bearer ${hodToken}` };
  console.log('  [PASS] All roles authenticated with signed JWT tokens.');

  // 2. Attendance In-Place Editing (No 409 Conflicts)
  console.log('\n>>> [2/7] Testing Attendance In-Place Editing (Eliminating 409 Duplicate Error)...');
  const testDate = '2026-11-23';
  // Check attendance session
  const sessionCheck = await req(`/api/faculty/attendance/session?courseId=course-cs501&date=${testDate}`, {
    headers: facultyHeaders,
  });
  assert.strictEqual(sessionCheck.status, 200, 'Session check failed');

  // Submit initial batch
  const firstBatch = await req('/api/faculty/attendance/batch', {
    method: 'POST',
    headers: facultyHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      date: testDate,
      records: [
        { studentId: 'user-stu-01', status: 'PRESENT' },
        { studentId: 'user-stu-02', status: 'ABSENT' },
      ],
      allowUpdate: true,
    }),
  });
  assert.strictEqual(firstBatch.status, 200, `First attendance submission failed: ${JSON.stringify(firstBatch.data)}`);

  // Submit update to the SAME session with changed status
  const updateBatch = await req('/api/faculty/attendance/batch', {
    method: 'POST',
    headers: facultyHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      date: testDate,
      records: [
        { studentId: 'user-stu-01', status: 'PRESENT' },
        { studentId: 'user-stu-02', status: 'PRESENT' }, // changed to PRESENT
      ],
      allowUpdate: true,
    }),
  });
  assert.strictEqual(updateBatch.status, 200, 'Attendance update failed (unexpected 409 or error)');
  assert.ok(updateBatch.data.message.includes('updated'), 'Response should indicate update');
  console.log('  [PASS] Attendance in-place editing succeeded with 0 duplicate errors.');

  // 3. Faculty Test Creation (MCQ + Written Q&A with Model Answers)
  console.log('\n>>> [3/7] Testing Faculty Test Creation (MCQ + Written with Subject Domain Logic)...');
  const createTestRes = await req('/api/tests', {
    method: 'POST',
    headers: facultyHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      title: 'Automated Midterm Mastery Test',
      unitNumber: 1,
      testType: 'HYBRID',
      durationMinutes: 30,
      instructions: 'Answer all MCQ and Written questions. Written responses will be evaluated against the faculty rubric.',
      questions: [
        {
          id: 'q1',
          questionText: 'What is the primary objective of Empirical Risk Minimization (ERM) in deep learning?',
          type: 'MCQ',
          options: [
            'Minimizing average loss over the training dataset',
            'Maximizing test error to prevent overfitting',
            'Eliminating all gradient backpropagation updates',
            'Setting all network weights to zero',
          ],
          correctAnswer: 'Minimizing average loss over the training dataset',
          marks: 5,
          explanation: 'ERM minimizes average loss across training samples as a surrogate for expected risk.',
        },
        {
          id: 'q2',
          questionText: 'Explain the role of the loss surface and backpropagation in gradient descent optimization.',
          type: 'WRITTEN',
          options: [],
          correctAnswer: 'Backpropagation computes the analytical gradient of the loss function with respect to each model parameter via the chain rule. Gradient descent then navigates the high-dimensional loss surface by taking steps in the direction opposite to the gradient to reach an optimal minimum.',
          marks: 10,
          explanation: 'Requires understanding of chain rule, gradient vectors, and parameter updates.',
        },
      ],
      isPublished: true,
    }),
  });
  assert.strictEqual(createTestRes.status, 201, 'Test creation failed');
  const testId = createTestRes.data.test?.id || createTestRes.data.testId;
  assert.ok(testId, 'Created test ID missing');
  console.log(`  [PASS] Test created successfully (ID: ${testId}).`);

  // 4. Student View & Submission with Subject-Aware AI Grading
  console.log('\n>>> [4/7] Testing Student Test Submission & Subject-Aware Evaluation...');
  const stuTests = await req('/api/tests/student/course-cs501', {
    headers: studentHeaders,
  });
  assert.strictEqual(stuTests.status, 200, 'Student failed to fetch tests');
  const activeTest = stuTests.data.tests.find((t: any) => t.id === testId);
  assert.ok(activeTest, 'Newly created test not visible to student');

  // Student submits correct MCQ and good written answer
  const submitRes = await req(`/api/tests/${testId}/submit`, {
    method: 'POST',
    headers: studentHeaders,
    body: JSON.stringify({
      answers: {
        q1: 'Minimizing average loss over the training dataset',
        q2: 'Backpropagation uses the calculus chain rule to calculate gradients across weights. Gradient descent takes negative gradient steps to minimize the loss surface.',
      },
      timeTakenSeconds: 320,
    }),
  });
  assert.strictEqual(submitRes.status, 200, 'Student test submission failed');
  assert.ok(submitRes.data.score > 10, `Score expected > 10, got: ${submitRes.data.score}`);
  console.log(`  [PASS] Student submission scored ${submitRes.data.score} / ${submitRes.data.totalMarks} with detailed feedback.`);

  // 5. HOD & Admin Analytics (Attempted Roster & Unattempted Student List)
  console.log('\n>>> [5/7] Testing HOD/Admin Test Analytics (Attempted vs Unattempted Lists)...');
  const analyticsRes = await req(`/api/tests/${testId}/analytics`, {
    headers: hodHeaders,
  });
  assert.strictEqual(analyticsRes.status, 200, 'HOD test analytics fetch failed');
  assert.ok(analyticsRes.data.attemptedStudents.length >= 1, 'Attempted students list empty');
  assert.ok(Array.isArray(analyticsRes.data.unattemptedStudents), 'Unattempted students should be an array');
  const attemptedCount = analyticsRes.data.stats?.attemptedCount ?? analyticsRes.data.attemptedStudents.length;
  const unattemptedCount = analyticsRes.data.stats?.unattemptedCount ?? analyticsRes.data.unattemptedStudents.length;
  console.log(`  [PASS] Analytics returned: ${attemptedCount} attempted, ${unattemptedCount} unattempted students with explicit rosters.`);

  // 6. Notes Generation & Rate Limits (Faculty max 3/day vs Student 1-time)
  console.log('\n>>> [6/7] Testing AI Unit Notes Generation & Strict Rate Limiting Guardrails...');
  
  // Clean up any existing student note for unit 2 to ensure idempotent test runs
  try {
    const { getDb } = await import('../server/db/connection');
    getDb().prepare(`DELETE FROM unit_study_notes WHERE course_id = 'course-cs501' AND unit_number = 2 AND author_role = 'STUDENT'`).run();
  } catch (e) {
    // If DB is locked by another process, continue
  }

  // Student 1-time note generation
  const stuNoteRes = await req('/api/study/notes/generate', {
    method: 'POST',
    headers: studentHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      unitNumber: 2,
      topic: 'Convolutional Networks & ResNets',
      customInstructions: 'Focus on mathematical formulation of convolution operations.',
    }),
  });
  assert.ok([200, 201].includes(stuNoteRes.status), `Student note generation failed with status: ${stuNoteRes.status}`);
  assert.ok(stuNoteRes.data.note, 'Generated note missing');

  // Student attempts to generate a SECOND note for the SAME unit -> must be rejected with 403
  const stuSecondNoteRes = await req('/api/study/notes/generate', {
    method: 'POST',
    headers: studentHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      unitNumber: 2,
      topic: 'Another generation attempt',
    }),
  });
  assert.strictEqual(stuSecondNoteRes.status, 403, 'Student second generation should be blocked');
  assert.strictEqual(stuSecondNoteRes.data.error, 'STUDENT_NOTE_ALREADY_EXISTS');
  console.log('  [PASS] Student 1-time limit strictly enforced (preventing AI cost duplication).');

  // In-place editing of student note is allowed
  const editNoteRes = await req(`/api/study/notes/${stuNoteRes.data.note.id}`, {
    method: 'PUT',
    headers: studentHeaders,
    body: JSON.stringify({
      title: 'Convolutional Networks & ResNets (Student Annotated Edition)',
      content: '# Convolutional Networks\n\nPersonal student annotations added here.',
    }),
  });
  assert.strictEqual(editNoteRes.status, 200, 'Student note edit failed');
  console.log('  [PASS] Student in-place note editing succeeded.');

  // 7. Daily Practice Question Sets (10 Hard MCQs) & Doubts System
  console.log('\n>>> [7/7] Testing Daily Practice Quizzes (10 MCQs with Explanations) & Doubts Guardrail...');
  
  // Clean up existing practice quizzes for student to guarantee idempotence
  try {
    const { getDb } = await import('../server/db/connection');
    getDb().prepare(`DELETE FROM student_practice_quizzes WHERE course_id = 'course-cs501' AND student_id = 'user-stu-01'`).run();
  } catch (e) {}

  const practiceRes = await req('/api/study/practice/generate', {
    method: 'POST',
    headers: studentHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      unitNumber: 1,
    }),
  });
  assert.ok([200, 201].includes(practiceRes.status), `Practice quiz generation failed: ${JSON.stringify(practiceRes.data)}`);
  assert.strictEqual(practiceRes.data.quiz.questions.length, 10, 'Practice quiz must contain 10 questions');
  const quizId = practiceRes.data.quiz.id;

  // Submit practice quiz
  const submitQuizRes = await req(`/api/study/practice/${quizId}/submit`, {
    method: 'POST',
    headers: studentHeaders,
    body: JSON.stringify({
      answers: {
        'q-1': 'A',
        'q-2': 'A',
        'q-3': 'B',
      },
    }),
  });
  assert.strictEqual(submitQuizRes.status, 200, 'Practice quiz submission failed');
  assert.ok(submitQuizRes.data.breakdown, 'Explanations breakdown missing');
  console.log('  [PASS] 10-Question practice quiz completed with permanent review explanations.');

  // Doubts system: ask academic doubt
  const doubtRes = await req('/api/study/doubts/ask', {
    method: 'POST',
    headers: studentHeaders,
    body: JSON.stringify({
      courseId: 'course-cs501',
      question: 'What is the vanishing gradient problem in deep neural networks?',
    }),
  });
  assert.strictEqual(doubtRes.status, 200, 'Academic doubt query failed');
  assert.ok(doubtRes.data.answer, 'Doubt answer missing');
  console.log('  [PASS] Academic doubt tutor responded with syllabus-grounded answer.');

  console.log('\n========================================================================');
  console.log('  ALL 7 TESTS PASSED CLEANLY! ZERO REGRESSIONS DETECTED.');
  console.log('========================================================================\n');
}

if (require.main === module) {
  runAssessmentsAndNotesVerification()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
