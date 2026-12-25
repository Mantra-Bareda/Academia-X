import React, { useState, useEffect } from 'react';
import {
  FileCheck,
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  Send,
  Loader2,
  ArrowRight,
  ChevronRight,
  BookOpen,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { StudentService } from '../../services/studentService';
import { MarkdownMathRenderer } from '../../components/common/MarkdownMathRenderer';
import type { Course } from '../../types';

export function StudentTestPortal() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [tests, setTests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Active Test-Taking State
  const [activeTest, setActiveTest] = useState<any | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any | null>(null);

  // Review modal state
  const [reviewTest, setReviewTest] = useState<any | null>(null);

  useEffect(() => {
    loadEnrolledCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadStudentTests(selectedCourseId);
    }
  }, [selectedCourseId]);

  const loadEnrolledCourses = async () => {
    try {
      const data: any = await StudentService.getCourses();
      const courseList = Array.isArray(data) ? data : (data.courses || []);
      setCourses(courseList);
      if (courseList.length > 0) {
        setSelectedCourseId(courseList[0].id);
      }
    } catch {
      showToast('Failed to load enrolled courses', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadStudentTests = async (courseId: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/tests/student/${courseId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTests(data.tests || []);
      }
    } catch {
      showToast('Failed to load course tests', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTest = (test: any) => {
    setActiveTest(test);
    setAnswers({});
    setSubmissionResult(null);
  };

  const handleAnswerChange = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleSubmitTest = async () => {
    if (!activeTest) return;

    // Check if at least some answers are filled
    const answeredCount = Object.keys(answers).length;
    if (answeredCount === 0) {
      showToast('Please answer at least one question before submitting.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/tests/${activeTest.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmissionResult(data);
        showToast(`Test Submitted! Scored ${data.score} / ${data.totalMarks}`, 'success');
        loadStudentTests(selectedCourseId);
      } else {
        showToast(data.message || 'Submission failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error submitting test', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-medium text-[#3B82F6]">
              <FileCheck className="h-4 w-4" />
              <span>Continuous Internal Evaluations</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Course Tests &amp; AI-Assisted Assessments
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Complete unit-wise quizzes and written assessments with instant scoring and subject-aware automated feedback.
            </p>
          </div>
        </div>

        {/* Course Selectors */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-border)] overflow-x-auto">
          {courses.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCourseId(c.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
                selectedCourseId === c.id
                  ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm font-bold'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              <span className="font-mono text-[#3B82F6]">{c.code}</span>
              <span className="truncate max-w-[140px]">{c.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tests Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-[var(--color-text-secondary)] flex items-center justify-center space-x-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#3B82F6]" />
          <span>Loading available assessments...</span>
        </div>
      ) : tests.length === 0 ? (
        <div className="p-12 text-center bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl space-y-2">
          <BookOpen className="w-8 h-8 text-[var(--color-text-muted)] mx-auto" />
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">No Active Tests</h3>
          <p className="text-xs text-[var(--color-text-secondary)]">
            No published tests currently scheduled for {selectedCourse?.title}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map((test) => {
            const isAttempted = test.hasAttempted;
            return (
              <div
                key={test.id}
                className="p-5 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4 hover:border-[#3B82F6]/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                      Unit {test.unitNumber || 1} • {test.testType}
                    </span>
                    {isAttempted ? (
                      <span className="text-[11px] font-mono font-bold text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded border border-[#10B981]/30">
                        Score: {test.attempt?.score} / {test.totalMarks}
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded border border-[#F59E0B]/30 font-semibold">
                        Pending Attempt
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-[var(--color-text-primary)] leading-snug">
                    {test.title}
                  </h3>

                  <div className="grid grid-cols-3 gap-2 py-2 text-center bg-[var(--color-surface-secondary)]/50 rounded-lg p-2 border border-[var(--color-border)]/50 text-xs">
                    <div>
                      <span className="text-[10px] text-[var(--color-text-muted)] block">Total Marks</span>
                      <span className="font-mono font-semibold text-[var(--color-text-primary)]">{test.totalMarks}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--color-text-muted)] block">Time</span>
                      <span className="font-mono font-semibold text-[var(--color-text-primary)]">{test.durationMinutes}m</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--color-text-muted)] block">Questions</span>
                      <span className="font-mono font-semibold text-[var(--color-text-primary)]">{test.questionsCount}</span>
                    </div>
                  </div>

                  {test.instructions && (
                    <p className="text-[11px] text-[var(--color-text-secondary)] line-clamp-2">
                      {test.instructions}
                    </p>
                  )}
                </div>

                {isAttempted ? (
                  <button
                    onClick={() => setReviewTest(test)}
                    className="w-full py-2 px-3 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <Award className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Review Test &amp; AI Feedback</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleStartTest(test)}
                    className="w-full py-2 px-3 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
                  >
                    <span>Start Test Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ACTIVE TEST TAKING MODAL */}
      {activeTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  {activeTest.title}
                </h3>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  Duration: {activeTest.durationMinutes} minutes • Total Marks: {activeTest.totalMarks}
                </span>
              </div>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to exit? Unsaved answers will be lost.')) {
                    setActiveTest(null);
                  }
                }}
                className="px-2 py-1 rounded text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)]"
              >
                Exit Test
              </button>
            </div>

            {submissionResult ? (
              <div className="p-6 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-4 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto" />
                <h3 className="text-lg font-bold text-[var(--color-text-primary)]">
                  Assessment Completed!
                </h3>
                <div className="text-3xl font-mono font-bold text-[#10B981]">
                  {submissionResult.score} / {submissionResult.totalMarks}
                  <span className="text-xs text-[var(--color-text-muted)] ml-2">
                    ({submissionResult.percentage}%)
                  </span>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] max-w-md mx-auto">
                  {submissionResult.message}
                </p>
                <button
                  onClick={() => setActiveTest(null)}
                  className="px-5 py-2 rounded-md bg-[#3B82F6] text-white text-xs font-semibold hover:bg-[#2563EB] transition-colors"
                >
                  Return to Tests Dashboard
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {activeTest.questions.map((q: any, idx: number) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-lg bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--color-text-primary)]">
                        Question {idx + 1} ({q.type})
                      </span>
                      <span className="text-xs font-mono text-[var(--color-text-secondary)]">
                        {q.marks} pts
                      </span>
                    </div>

                    <div className="text-xs text-[var(--color-text-primary)] font-medium leading-relaxed">
                      <MarkdownMathRenderer content={q.questionText} />
                    </div>

                    {q.type === 'MCQ' ? (
                      <div className="space-y-1.5 pt-1">
                        {q.options.map((opt: string, optIdx: number) => {
                          const isSelected = answers[q.id] === opt || answers[q.id] === ['A', 'B', 'C', 'D'][optIdx];
                          return (
                            <label
                              key={optIdx}
                              className={`flex items-center space-x-2.5 p-2.5 rounded-md border text-xs cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[#3B82F6]/10 border-[#3B82F6] text-[var(--color-text-primary)] font-medium'
                                  : 'bg-[var(--color-surface-primary)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border)]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${q.id}`}
                                checked={isSelected}
                                onChange={() => handleAnswerChange(q.id, opt)}
                                className="text-[#3B82F6] accent-[#3B82F6]"
                              />
                              <div className="flex-1">
                                <MarkdownMathRenderer content={opt} className="inline" />
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-1.5 pt-1">
                        <textarea
                          rows={4}
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          placeholder="Type your structured academic response here..."
                          className="w-full p-3 rounded-md bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] leading-relaxed"
                        />
                        <span className="text-[10px] text-[var(--color-text-muted)] block">
                          AI will evaluate your answer against instructor model criteria.
                        </span>
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)]">
                  <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                    Answered: {Object.keys(answers).length} / {activeTest.questions.length}
                  </span>

                  <button
                    onClick={handleSubmitTest}
                    disabled={isSubmitting}
                    className="px-6 py-2 rounded-md bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold shadow-sm transition-colors flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Evaluating Submissions with AI...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Assessment</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* REVIEW TEST MODAL */}
      {reviewTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  Performance Review: {reviewTest.title}
                </h3>
                <span className="text-xs font-mono text-[#10B981] font-bold">
                  Score: {reviewTest.attempt?.score} / {reviewTest.totalMarks}
                </span>
              </div>
              <button
                onClick={() => setReviewTest(null)}
                className="p-1 rounded text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {reviewTest.questions.map((q: any, idx: number) => {
                const evalItem = reviewTest.attempt?.aiEvaluation?.[q.id];
                const studentAns = reviewTest.attempt?.answers?.[q.id] || '(No answer provided)';

                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[var(--color-text-primary)]">
                        Question {idx + 1} ({q.type})
                      </span>
                      <span className="font-mono font-bold text-[#3B82F6]">
                        {evalItem?.score ?? (evalItem?.isCorrect ? q.marks : 0)} / {q.marks} pts
                      </span>
                    </div>

                    <div className="text-[var(--color-text-primary)] font-medium">
                      <MarkdownMathRenderer content={q.questionText} />
                    </div>

                    <div className="p-2.5 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-1">
                      <span className="text-[10px] text-[var(--color-text-muted)] block">Your Answer:</span>
                      <MarkdownMathRenderer content={studentAns} />
                    </div>

                    {q.type === 'MCQ' ? (
                      <div className="p-2.5 rounded bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] space-y-1">
                        <span className="font-semibold text-[10px] block">Correct Answer: {q.correctAnswer}</span>
                        {q.explanation && <MarkdownMathRenderer content={q.explanation} />}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {evalItem?.feedback && (
                          <div className="p-2.5 rounded bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6]">
                            <span className="font-semibold text-[10px] block mb-1">AI Examiner Feedback:</span>
                            <MarkdownMathRenderer content={evalItem.feedback} />
                          </div>
                        )}
                        {q.correctAnswer && (
                          <div className="p-2.5 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                            <span className="font-semibold text-[10px] text-[var(--color-text-muted)] block mb-1">
                              Instructor Model Solution:
                            </span>
                            <MarkdownMathRenderer content={q.correctAnswer} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
