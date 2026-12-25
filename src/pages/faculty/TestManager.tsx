import React, { useState, useEffect } from 'react';
import {
  FileCheck,
  Plus,
  Users,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  HelpCircle,
  Trash2,
  ChevronRight,
  Eye,
  BookOpen,
  Send,
  Loader2,
  X,
  FileText,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { FacultyService } from '../../services/facultyService';
import type { Course } from '../../types';

interface TestQuestion {
  id: string;
  questionText: string;
  type: 'MCQ' | 'WRITTEN';
  options: string[];
  correctAnswer: string;
  marks: number;
  explanation: string;
}

export function TestManager() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [tests, setTests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Create Test Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [testTitle, setTestTitle] = useState('');
  const [testUnit, setTestUnit] = useState<number>(1);
  const [testType, setTestType] = useState<'MCQ' | 'WRITTEN' | 'HYBRID'>('HYBRID');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [instructions, setInstructions] = useState('');
  const [questions, setQuestions] = useState<TestQuestion[]>([
    {
      id: 'q-1',
      questionText: '',
      type: 'MCQ',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 'Option A',
      marks: 5,
      explanation: '',
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Analytics Modal state
  const [selectedAnalyticsTestId, setSelectedAnalyticsTestId] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [analyticsTab, setAnalyticsTab] = useState<'attempted' | 'unattempted'>('attempted');

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadTests(selectedCourseId);
    }
  }, [selectedCourseId]);

  const loadCourses = async () => {
    try {
      const data = await FacultyService.getCourses();
      setCourses(data);
      if (data.length > 0) {
        setSelectedCourseId(data[0].id);
      }
    } catch (err: any) {
      showToast('Failed to load courses', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTests = async (courseId: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/tests/faculty/${courseId}`, {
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

  const handleOpenAnalytics = async (testId: string) => {
    setSelectedAnalyticsTestId(testId);
    setIsLoadingAnalytics(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/tests/${testId}/analytics`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAnalyticsData(data);
      } else {
        showToast('Failed to load test analytics', 'error');
      }
    } catch {
      showToast('Error loading test analytics', 'error');
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const handleAddQuestion = () => {
    const newQ: TestQuestion = {
      id: `q-${questions.length + 1}`,
      questionText: '',
      type: 'MCQ',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 'Option A',
      marks: 5,
      explanation: '',
    };
    setQuestions([...questions, newQ]);
  };

  const handleRemoveQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const handleUpdateQuestion = (idx: number, field: keyof TestQuestion, value: any) => {
    const updated = [...questions];
    updated[idx] = { ...updated[idx], [field]: value };
    setQuestions(updated);
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) {
      showToast('Please provide a test title', 'warning');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].questionText.trim()) {
        showToast(`Please write question text for Question ${i + 1}`, 'warning');
        return;
      }
      if (!questions[i].correctAnswer.trim()) {
        showToast(`Please provide the correct/model answer for Question ${i + 1}`, 'warning');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const totalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 1), 0);

      const res = await fetch('/api/tests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          courseId: selectedCourseId,
          title: testTitle,
          unitNumber: testUnit,
          testType,
          durationMinutes,
          totalMarks,
          instructions,
          questions,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Assessment created and published to students!', 'success');
        setIsCreateModalOpen(false);
        setTestTitle('');
        setInstructions('');
        loadTests(selectedCourseId);
      } else {
        showToast(data.message || 'Failed to create test', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error creating test', 'error');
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
              <span>Assessment &amp; Test Management</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Faculty Tests &amp; AI-Evaluated Assessments
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Create MCQ and written question assessments with subject-aware AI grading, automated rubric evaluation, and live attempt rosters.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="h-9 px-4 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium shadow-sm transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Test</span>
            </button>
          </div>
        </div>

        {/* Course Selector Tabs */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-border)] overflow-x-auto">
          {courses.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCourseId(c.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
                selectedCourseId === c.id
                  ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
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
          <span>Loading course assessments...</span>
        </div>
      ) : tests.length === 0 ? (
        <div className="p-12 text-center bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl space-y-3">
          <BookOpen className="w-8 h-8 text-[var(--color-text-muted)] mx-auto" />
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">No tests created yet</h3>
          <p className="text-xs text-[var(--color-text-secondary)] max-w-sm mx-auto">
            You have not set up any tests for {selectedCourse?.title || 'this course'}. Click below to configure an MCQ or written assessment.
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 rounded-md bg-[#3B82F6] text-white text-xs font-medium hover:bg-[#2563EB] transition-colors"
          >
            Create First Test
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map((test) => (
            <div
              key={test.id}
              className="p-5 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4 hover:border-[#3B82F6]/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    Unit {test.unitNumber || 1} • {test.testType}
                  </span>
                  <span className="text-[11px] font-medium text-[#10B981] flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Published</span>
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[var(--color-text-primary)] leading-snug">
                  {test.title}
                </h3>

                <div className="grid grid-cols-3 gap-2 py-2 text-center bg-[var(--color-surface-secondary)]/50 rounded-lg p-2 border border-[var(--color-border)]/50 text-xs">
                  <div>
                    <span className="text-[10px] text-[var(--color-text-muted)] block">Marks</span>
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

                {/* Attempt progress */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[11px] text-[var(--color-text-secondary)]">
                    <span>Participation: {test.attemptCount} / {test.enrolledCount} students</span>
                    <span className="font-mono font-semibold">{test.enrolledCount > 0 ? Math.round((test.attemptCount / test.enrolledCount) * 100) : 0}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--color-surface-secondary)] overflow-hidden">
                    <div
                      className="h-full bg-[#10B981] transition-all"
                      style={{ width: `${test.enrolledCount > 0 ? Math.min(100, (test.attemptCount / test.enrolledCount) * 100) : 0}%` }}
                    />
                  </div>
                  {test.unattemptedCount > 0 && (
                    <span className="text-[10px] text-[#F59E0B]">
                      {test.unattemptedCount} student(s) have not attempted
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleOpenAnalytics(test.id)}
                className="w-full py-2 px-3 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors flex items-center justify-center space-x-1.5"
              >
                <Eye className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>View Submissions &amp; Roster</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* CREATE TEST MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-none animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  Create Course Assessment
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Configuring test for {selectedCourse?.code} - {selectedCourse?.title}
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-[var(--color-text-secondary)]">Test Title</label>
                  <input
                    type="text"
                    required
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                    placeholder="e.g. Unit 1 CIE Quiz & Technical Written Evaluation"
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--color-text-secondary)]">Unit Number</label>
                  <select
                    value={testUnit}
                    onChange={(e) => setTestUnit(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                  >
                    {[1, 2, 3, 4, 5].map((u) => (
                      <option key={u} value={u}>Unit {u}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--color-text-secondary)]">Test Type</label>
                  <select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                  >
                    <option value="HYBRID">Hybrid (MCQ + Written Q&A)</option>
                    <option value="MCQ">Multiple Choice Only (MCQ)</option>
                    <option value="WRITTEN">Written Q&A Only</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--color-text-secondary)]">Duration (Minutes)</label>
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <label className="text-xs font-medium text-[var(--color-text-secondary)]">Total Marks</label>
                  <div className="px-3 py-2 rounded-md bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] text-xs font-mono font-bold text-[var(--color-text-primary)]">
                    {questions.reduce((sum, q) => sum + Number(q.marks || 1), 0)} Marks
                  </div>
                </div>
              </div>

              {/* Questions Builder */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--color-text-primary)]">
                    Questions Ledger ({questions.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddQuestion}
                    className="px-2.5 py-1 rounded bg-[#3B82F6]/10 text-[#3B82F6] hover:bg-[#3B82F6]/20 text-xs font-medium transition-colors flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Question</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--color-text-primary)]">
                          Question {idx + 1}
                        </span>
                        <div className="flex items-center space-x-2">
                          <select
                            value={q.type}
                            onChange={(e) => handleUpdateQuestion(idx, 'type', e.target.value)}
                            className="px-2 py-1 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)]"
                          >
                            <option value="MCQ">MCQ</option>
                            <option value="WRITTEN">Written Q&amp;A</option>
                          </select>
                          <input
                            type="number"
                            min="1"
                            value={q.marks}
                            onChange={(e) => handleUpdateQuestion(idx, 'marks', Number(e.target.value))}
                            className="w-16 px-2 py-1 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)]"
                            title="Marks"
                          />
                          <span className="text-xs text-[var(--color-text-secondary)]">pts</span>
                          {questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveQuestion(idx)}
                              className="p-1 text-[#F43F5E] hover:bg-[#F43F5E]/10 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        required
                        value={q.questionText}
                        onChange={(e) => handleUpdateQuestion(idx, 'questionText', e.target.value)}
                        placeholder="Enter the question text..."
                        className="w-full px-3 py-2 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                      />

                      {q.type === 'MCQ' ? (
                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                            Options &amp; Correct Answer
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => (
                              <input
                                key={optIdx}
                                type="text"
                                required
                                value={opt}
                                onChange={(e) => {
                                  const updatedOpts = [...q.options];
                                  updatedOpts[optIdx] = e.target.value;
                                  handleUpdateQuestion(idx, 'options', updatedOpts);
                                }}
                                className="px-3 py-1.5 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)]"
                              />
                            ))}
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] text-[var(--color-text-secondary)]">Select Correct Answer</label>
                            <select
                              value={q.correctAnswer}
                              onChange={(e) => handleUpdateQuestion(idx, 'correctAnswer', e.target.value)}
                              className="w-full px-3 py-1.5 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs font-semibold text-[#10B981]"
                            >
                              {q.options.map((opt, optIdx) => (
                                <option key={optIdx} value={opt}>
                                  Correct: {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1 pt-1">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                              Instructor Model Answer / Rubric (Used by AI to Grade Student Responses)
                            </label>
                            <span className="text-[10px] text-[#3B82F6]">Subject-Aware AI Evaluation</span>
                          </div>
                          <textarea
                            rows={3}
                            required
                            value={q.correctAnswer}
                            onChange={(e) => handleUpdateQuestion(idx, 'correctAnswer', e.target.value)}
                            placeholder="State the expected technical points, equations, algorithms, or vocabulary required for full marks..."
                            className="w-full px-3 py-2 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] text-xs hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium shadow-sm transition-colors flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <span>Publish Assessment</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUBMISSIONS & ANALYTICS MODAL */}
      {selectedAnalyticsTestId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl max-w-4xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  {analyticsData?.test?.title || 'Test Submission Roster'}
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Total Enrolled: {analyticsData?.stats?.totalEnrolled} • Attempted: {analyticsData?.stats?.attemptedCount} • Unattempted: {analyticsData?.stats?.unattemptedCount}
                </p>
              </div>
              <button
                onClick={() => setSelectedAnalyticsTestId(null)}
                className="p-1 rounded text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoadingAnalytics ? (
              <div className="py-12 text-center text-xs text-[var(--color-text-secondary)]">
                <Loader2 className="w-6 h-6 animate-spin text-[#3B82F6] mx-auto mb-2" />
                <span>Aggregating cohort performance data...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Stats ribbon */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                    <span className="text-[10px] text-[var(--color-text-muted)] block">Attempt Rate</span>
                    <span className="text-base font-bold text-[#10B981] font-mono">
                      {analyticsData?.stats?.completionRate}%
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                    <span className="text-[10px] text-[var(--color-text-muted)] block">Average Score</span>
                    <span className="text-base font-bold text-[#3B82F6] font-mono">
                      {analyticsData?.stats?.averageScore} / {analyticsData?.test?.totalMarks}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                    <span className="text-[10px] text-[var(--color-text-muted)] block">Highest Score</span>
                    <span className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                      {analyticsData?.stats?.highestScore}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                    <span className="text-[10px] text-[var(--color-text-muted)] block">Unattempted</span>
                    <span className="text-base font-bold text-[#F43F5E] font-mono">
                      {analyticsData?.stats?.unattemptedCount} Students
                    </span>
                  </div>
                </div>

                {/* Tab switch between Attempted vs Unattempted */}
                <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2">
                  <button
                    onClick={() => setAnalyticsTab('attempted')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      analyticsTab === 'attempted'
                        ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] font-bold'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    Attempted Students ({analyticsData?.attemptedStudents?.length || 0})
                  </button>
                  <button
                    onClick={() => setAnalyticsTab('unattempted')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      analyticsTab === 'unattempted'
                        ? 'bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30 font-bold'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    Unattempted Students ({analyticsData?.unattemptedStudents?.length || 0})
                  </button>
                </div>

                {/* Roster Tables */}
                {analyticsTab === 'attempted' ? (
                  <div className="border border-[var(--color-border)] rounded-lg overflow-hidden">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                        <tr>
                          <th className="p-3">Student Name</th>
                          <th className="p-3">Enrollment ID</th>
                          <th className="p-3">Score</th>
                          <th className="p-3">%</th>
                          <th className="p-3">Submission Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-border)]">
                        {analyticsData?.attemptedStudents?.map((s: any) => (
                          <tr key={s.attemptId} className="hover:bg-[var(--color-surface-secondary)]/50">
                            <td className="p-3 font-semibold text-[var(--color-text-primary)]">{s.fullName}</td>
                            <td className="p-3 font-mono text-[var(--color-text-secondary)]">{s.enrollmentId}</td>
                            <td className="p-3 font-mono font-bold text-[#10B981]">{s.score} / {s.totalMarks}</td>
                            <td className="p-3 font-mono">{s.percentage}%</td>
                            <td className="p-3 text-[var(--color-text-muted)]">{s.submittedAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 rounded bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] text-xs flex items-center justify-between">
                      <span>The following {analyticsData?.unattemptedStudents?.length} student(s) have not yet completed this mandatory assessment.</span>
                      <button
                        onClick={() => {
                          const emails = analyticsData?.unattemptedStudents?.map((s: any) => s.email).join(', ');
                          navigator.clipboard.writeText(emails || '');
                          showToast('Unattempted student email roster copied to clipboard!', 'info');
                        }}
                        className="px-2 py-1 rounded bg-[#F59E0B]/20 hover:bg-[#F59E0B]/30 text-xs font-semibold"
                      >
                        Copy Email List
                      </button>
                    </div>

                    <div className="border border-[var(--color-border)] rounded-lg overflow-hidden">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                          <tr>
                            <th className="p-3">Student Name</th>
                            <th className="p-3">Enrollment ID</th>
                            <th className="p-3">Section</th>
                            <th className="p-3">Institutional Email</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-border)]">
                          {analyticsData?.unattemptedStudents?.map((s: any) => (
                            <tr key={s.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                              <td className="p-3 font-semibold text-[var(--color-text-primary)]">{s.fullName}</td>
                              <td className="p-3 font-mono text-[var(--color-text-secondary)]">{s.enrollmentId}</td>
                              <td className="p-3 font-mono">{s.section || 'Sec A'}</td>
                              <td className="p-3 text-[#3B82F6] font-mono">{s.email}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
