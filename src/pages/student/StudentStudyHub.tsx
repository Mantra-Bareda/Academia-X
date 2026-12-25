import React, { useState, useEffect } from 'react';
import {
  BookMarked,
  Sparkles,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Layers,
  Save,
  Loader2,
  FileText,
  RotateCcw,
  Check,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { StudentService } from '../../services/studentService';
import { MarkdownMathRenderer } from '../../components/common/MarkdownMathRenderer';
import type { Course } from '../../types';

export function StudentStudyHub() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'teacherNotes' | 'personalNotes' | 'practiceQuiz'>('teacherNotes');

  // Notes state
  const [unitData, setUnitData] = useState<any>(null);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [isSavingPersonalNote, setIsSavingPersonalNote] = useState(false);
  const [personalNoteContent, setPersonalNoteContent] = useState('');

  // Daily Practice Quiz state
  const [activeQuiz, setActiveQuiz] = useState<any | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<any | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [pastQuizzes, setPastQuizzes] = useState<any[]>([]);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadUnitNotes(selectedCourseId, selectedUnit);
      loadPracticeHistory(selectedCourseId);
    }
  }, [selectedCourseId, selectedUnit]);

  const loadCourses = async () => {
    try {
      const data: any = await StudentService.getCourses();
      const courseList = Array.isArray(data) ? data : (data.courses || []);
      setCourses(courseList);
      if (courseList.length > 0) {
        setSelectedCourseId(courseList[0].id);
      }
    } catch {
      showToast('Failed to load courses', 'error');
    }
  };

  const loadUnitNotes = async (courseId: string, unitNum: number) => {
    setIsLoadingNotes(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/study/notes/unit?courseId=${courseId}&unitNumber=${unitNum}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUnitData(data);
        if (data.studentNote) {
          setPersonalNoteContent(data.studentNote.content || '');
        } else {
          setPersonalNoteContent('');
        }
      }
    } catch {
      showToast('Failed to load study notes', 'error');
    } finally {
      setIsLoadingNotes(false);
    }
  };

  const loadPracticeHistory = async (courseId: string) => {
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/study/practice/history?courseId=${courseId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPastQuizzes(data.quizzes || []);
      }
    } catch {
      // Ignore
    }
  };

  const handleGeneratePersonalNotes = async () => {
    setIsGeneratingNotes(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch('/api/study/notes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          courseId: selectedCourseId,
          unitNumber: selectedUnit,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.note) {
        showToast('Personal unit notes generated and saved to your account!', 'success');
        loadUnitNotes(selectedCourseId, selectedUnit);
      } else {
        showToast(data.message || 'Generation failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error generating notes', 'error');
    } finally {
      setIsGeneratingNotes(false);
    }
  };

  const handleSavePersonalNotes = async () => {
    if (!unitData?.studentNote?.id) return;
    setIsSavingPersonalNote(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/study/notes/${unitData.studentNote.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          content: personalNoteContent,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Your personal study notes have been saved.', 'success');
        loadUnitNotes(selectedCourseId, selectedUnit);
      } else {
        showToast('Failed to save notes', 'error');
      }
    } catch {
      showToast('Error saving notes', 'error');
    } finally {
      setIsSavingPersonalNote(false);
    }
  };

  const handleGeneratePracticeQuiz = async () => {
    setIsGeneratingQuiz(true);
    setActiveQuiz(null);
    setQuizResult(null);
    setQuizAnswers({});

    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch('/api/study/practice/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          courseId: selectedCourseId,
          unitNumber: selectedUnit,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.quiz) {
        setActiveQuiz(data.quiz);
        showToast(data.message || 'Daily 10-Question Hard Practice Set Ready!', 'success');
        loadPracticeHistory(selectedCourseId);
      } else {
        showToast(data.message || 'Failed to generate practice quiz', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error generating quiz', 'error');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    setIsSubmittingQuiz(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/study/practice/${activeQuiz.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ answers: quizAnswers }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setQuizResult(data);
        showToast(`Practice Completed! Scored ${data.score} / ${data.totalQuestions}`, 'success');
        loadPracticeHistory(selectedCourseId);
      } else {
        showToast(data.message || 'Submission failed', 'error');
      }
    } catch {
      showToast('Error submitting quiz', 'error');
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-medium text-[#10B981]">
              <BookMarked className="h-4 w-4" />
              <span>Academic Curriculum &amp; Study Hub</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Unit Notes &amp; Daily Practice Hub
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Study verified course notes from your professor, generate your 1-time personalized unit guide, and practice daily 10-question hard MCQs with full explanations.
            </p>
          </div>
        </div>

        {/* Course & Unit Selectors */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-2 overflow-x-auto">
            {courses.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCourseId(c.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  selectedCourseId === c.id
                    ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm font-bold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
                }`}
              >
                <span className="font-mono text-[#3B82F6] mr-1">{c.code}</span>
                <span className="truncate max-w-[120px]">{c.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1.5 bg-[var(--color-surface-secondary)]/60 p-1 rounded-lg border border-[var(--color-border)] text-xs">
            <span className="text-[var(--color-text-muted)] text-[11px] px-2">Unit:</span>
            {[1, 2, 3, 4, 5].map((u) => (
              <button
                key={u}
                onClick={() => setSelectedUnit(u)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  selectedUnit === u
                    ? 'bg-[#3B82F6] text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Unit {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('teacherNotes')}
          className={`px-4 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
            activeTab === 'teacherNotes'
              ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm font-bold'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-[#10B981]" />
          <span>Teacher's Official Notes</span>
        </button>

        <button
          onClick={() => setActiveTab('personalNotes')}
          className={`px-4 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
            activeTab === 'personalNotes'
              ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm font-bold'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>My Unit Notes {unitData?.studentNote ? '(Saved)' : '(1-Time AI Generation)'}</span>
        </button>

        <button
          onClick={() => setActiveTab('practiceQuiz')}
          className={`px-4 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
            activeTab === 'practiceQuiz'
              ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm font-bold'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Award className="w-3.5 h-3.5 text-[#3B82F6]" />
          <span>Daily 10-Question Hard Practice Set</span>
        </button>
      </div>

      {/* TAB 1: TEACHER'S OFFICIAL NOTES */}
      {activeTab === 'teacherNotes' && (
        <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          {isLoadingNotes ? (
            <div className="p-12 text-center text-xs text-[var(--color-text-secondary)] flex items-center justify-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#10B981]" />
              <span>Fetching professor's official notes...</span>
            </div>
          ) : unitData?.teacherNote ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                    {unitData.teacherNote.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Authored by {unitData.teacherNote.authorName} • Updated: {unitData.teacherNote.updatedAt?.split(' ')[0]}
                  </p>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-semibold">
                  Verified Course Material
                </span>
              </div>

              <div className="p-5 rounded-lg bg-[var(--color-surface-secondary)]/30 border border-[var(--color-border)]">
                <MarkdownMathRenderer content={unitData.teacherNote.content} />
              </div>
            </div>
          ) : (
            <div className="p-12 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-[var(--color-text-muted)] mx-auto" />
              <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                No Teacher Notes Published for Unit {selectedUnit} Yet
              </h3>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Your professor has not yet published the official notes for this unit. You can generate your personal study notes in the next tab!
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERSONAL NOTES (STRICT 1-TIME GENERATION + EDITING) */}
      {activeTab === 'personalNotes' && (
        <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          {unitData?.studentNote ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                    {unitData.studentNote.title}
                  </h3>
                  <span className="text-xs text-[#10B981] font-semibold">
                    Saved in your account • You can edit your notes below anytime
                  </span>
                </div>

                <button
                  onClick={handleSavePersonalNotes}
                  disabled={isSavingPersonalNote}
                  className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium transition-colors flex items-center space-x-1.5 disabled:opacity-50 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Personal Edits</span>
                </button>
              </div>

              <textarea
                rows={16}
                value={personalNoteContent}
                onChange={(e) => setPersonalNoteContent(e.target.value)}
                className="w-full p-4 rounded-lg bg-[var(--color-surface-secondary)]/40 border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] leading-relaxed resize-y"
              />
            </div>
          ) : (
            <div className="p-8 text-center space-y-4 max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  Generate Personal Study Guide for Unit {selectedUnit}
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Students can generate custom unit notes <strong>1 time per unit</strong>. Once generated, your notes are permanently saved to your account so you can edit and study without wasting AI tokens.
                </p>
              </div>

              <button
                onClick={handleGeneratePersonalNotes}
                disabled={isGeneratingNotes}
                className="px-6 py-2.5 rounded-md bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold shadow-sm transition-colors flex items-center space-x-2 mx-auto disabled:opacity-50"
              >
                {isGeneratingNotes ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synthesizing Unit Notes...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate My 1-Time Unit {selectedUnit} Notes</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DAILY 10-QUESTION HARD MCQ PRACTICE SET */}
      {activeTab === 'practiceQuiz' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  Daily 10-Question Hard MCQ Practice Set
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Unit {selectedUnit}: 10 rigorous, high-difficulty questions with complete explanations. (Allowed: 1 set/day per unit)
                </p>
              </div>

              {!activeQuiz && !quizResult && (
                <button
                  onClick={handleGeneratePracticeQuiz}
                  disabled={isGeneratingQuiz}
                  className="px-4 py-2 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium shadow-sm transition-colors flex items-center space-x-2 disabled:opacity-50"
                >
                  {isGeneratingQuiz ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                  <span>Generate Today's Practice Set</span>
                </button>
              )}
            </div>

            {/* Quiz Result View */}
            {quizResult && (
              <div className="p-6 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-5 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto" />
                <h3 className="text-lg font-bold text-[var(--color-text-primary)]">
                  Practice Set Evaluated!
                </h3>
                <div className="text-3xl font-mono font-bold text-[#10B981]">
                  {quizResult.score} / {quizResult.totalQuestions}
                  <span className="text-xs text-[var(--color-text-muted)] ml-2 font-normal">
                    ({quizResult.percentage}%)
                  </span>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] max-w-md mx-auto">
                  {quizResult.message}
                </p>

                <div className="text-left space-y-3 pt-3">
                  <h4 className="text-xs font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border)] pb-1">
                    Question Breakdown &amp; Explanations
                  </h4>
                  {Object.entries(quizResult.breakdown || {}).map(([qId, item]: [string, any], idx) => (
                    <div
                      key={qId}
                      className="p-3.5 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--color-text-primary)]">
                          Question {idx + 1}
                        </span>
                        {item.isCorrect ? (
                          <span className="text-[#10B981] font-bold flex items-center space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Correct</span>
                          </span>
                        ) : (
                          <span className="text-[#F43F5E] font-bold flex items-center space-x-1">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </div>

                      <div className="text-[var(--color-text-primary)] font-medium">
                        <MarkdownMathRenderer content={item.questionText} />
                      </div>

                      <div className="text-[11px] space-y-1">
                        <div>
                          <span className="text-[var(--color-text-muted)]">Your Answer: </span>
                          <span className="font-semibold text-[var(--color-text-primary)]">{item.studentAnswer || '(None)'}</span>
                        </div>
                        <div>
                          <span className="text-[#10B981]">Correct Answer: </span>
                          <span className="font-bold text-[#10B981]">{item.correctAnswer}</span>
                        </div>
                        <div className="p-2.5 rounded bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] mt-1">
                          <strong className="text-[var(--color-text-primary)]">Explanation: </strong>
                          <MarkdownMathRenderer content={item.explanation} className="mt-1" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setActiveQuiz(null);
                    setQuizResult(null);
                  }}
                  className="px-5 py-2 rounded-md bg-[#3B82F6] text-white text-xs font-semibold hover:bg-[#2563EB]"
                >
                  Close &amp; Return to Practice Ledger
                </button>
              </div>
            )}

            {/* Active Quiz Question Taker */}
            {activeQuiz && !quizResult && (
              <div className="space-y-5">
                {activeQuiz.questions.map((q: any, idx: number) => {
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-lg bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] space-y-3 text-xs"
                    >
                      <span className="font-bold text-[var(--color-text-primary)]">
                        Question {idx + 1} of {activeQuiz.questions.length}
                      </span>
                      <div className="text-[var(--color-text-primary)] font-medium leading-relaxed">
                        <MarkdownMathRenderer content={q.questionText} />
                      </div>

                      <div className="space-y-1.5 pt-1">
                        {q.options.map((opt: string, optIdx: number) => {
                          const optKey = ['A', 'B', 'C', 'D'][optIdx];
                          const isSelected = quizAnswers[q.id] === optKey;
                          return (
                            <label
                              key={optIdx}
                              className={`flex items-center space-x-2.5 p-2.5 rounded-md border cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[#3B82F6]/10 border-[#3B82F6] text-[var(--color-text-primary)] font-semibold'
                                  : 'bg-[var(--color-surface-primary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`prac-q-${q.id}`}
                                checked={isSelected}
                                onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: optKey })}
                                className="text-[#3B82F6] accent-[#3B82F6]"
                              />
                              <div className="flex-1">
                                <MarkdownMathRenderer content={opt} className="inline" />
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
                  <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                    Answered: {Object.keys(quizAnswers).length} / {activeQuiz.questions.length}
                  </span>

                  <button
                    onClick={handleSubmitQuiz}
                    disabled={isSubmittingQuiz}
                    className="px-6 py-2 rounded-md bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold shadow-sm transition-colors flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isSubmittingQuiz ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Evaluating...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Submit &amp; View Explanations</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Past Practice Quizzes History */}
            {!activeQuiz && !quizResult && pastQuizzes.length > 0 && (
              <div className="space-y-3 pt-3">
                <h4 className="text-xs font-bold text-[var(--color-text-primary)]">
                  Past Practice Attempts &amp; Review Ledger
                </h4>
                <div className="space-y-2">
                  {pastQuizzes.map((pq) => (
                    <div
                      key={pq.id}
                      className="p-3.5 rounded-lg bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-[var(--color-text-primary)]">
                          Unit {pq.unitNumber} Practice Set ({pq.dateGenerated})
                        </span>
                        <span className="text-[11px] text-[var(--color-text-secondary)] block">
                          Score: {pq.score} / {pq.questions?.length || 10} • {pq.isCompleted ? 'Completed' : 'Incomplete'}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setActiveQuiz(pq);
                          setQuizAnswers(pq.userAnswers || {});
                        }}
                        className="px-3 py-1.5 rounded bg-[var(--color-surface-primary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] font-medium"
                      >
                        Review Questions &amp; Explanations
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
