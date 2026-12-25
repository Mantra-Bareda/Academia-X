import React, { useState, useEffect } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload,
  Code,
  BookOpen,
  Filter,
  Sparkles,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export interface AssignmentItem {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string;
  unitNumber: number;
  dueDate: string;
  maxMarks: number;
  teacherPdfUrl: string;
  status: 'SUBMITTED' | 'PENDING';
  submission?: {
    id: string;
    submittedAt: string;
    textContent: string;
    codeSnippet: string;
    similarityScore: number;
    reviewStatus: 'PENDING' | 'GRADED';
    marksAwarded: number | null;
    feedback: string | null;
    studentPdfUrl: string | null;
  } | null;
}

export function StudentAssignments() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SUBMITTED'>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Submit Modal
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [solutionText, setSolutionText] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch('/api/students/assignments', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        const data = await res.json();
        setAssignments(data.assignments || []);
      }
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenSubmit = (asg: AssignmentItem) => {
    setSelectedAssignment(asg);
    setSolutionText('');
    setCodeSnippet('');
    setIsSubmitModalOpen(true);
  };

  const handleSubmitSolution = async () => {
    if (!selectedAssignment) return;
    if (!solutionText.trim()) {
      showToast('Please enter your solution text or theoretical exposition', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      showToast('Generating official student submission PDF on backend...', 'info');
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/students/assignments/${selectedAssignment.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          textContent: solutionText,
          codeSnippet: codeSnippet || '// No code submitted',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to submit assignment');
      }

      showToast('Assignment submitted successfully! Submission PDF generated.', 'success');
      setIsSubmitModalOpen(false);
      loadAssignments();
    } catch (err: any) {
      showToast(err.message || 'Submission failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = assignments.filter((a) => {
    if (filter === 'PENDING') return a.status === 'PENDING';
    if (filter === 'SUBMITTED') return a.status === 'SUBMITTED';
    return true;
  });

  const pendingCount = assignments.filter((a) => a.status === 'PENDING').length;
  const submittedCount = assignments.filter((a) => a.status === 'SUBMITTED').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-mono text-[#10B981] mb-2">
            <FileText className="h-3.5 w-3.5" />
            <span>Continuous Internal Evaluation (CIE) • Coursework</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Course Assignments &amp; Submission Workbench
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            {user?.fullName || 'Aryan Sharma'} ({user?.enrollmentId || '25ENG3CAI1025'}) • Semester V Engineering Coursework
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-colors border ${
              filter === 'ALL'
                ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-transparent'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            All ({assignments.length})
          </button>
          <button
            onClick={() => setFilter('PENDING')}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-colors border ${
              filter === 'PENDING'
                ? 'bg-[#EF4444] text-white border-transparent'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setFilter('SUBMITTED')}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-colors border ${
              filter === 'SUBMITTED'
                ? 'bg-[#10B981] text-black font-semibold border-transparent'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            Submitted ({submittedCount})
          </button>
        </div>
      </div>

      {/* Assignment Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs font-mono text-[var(--color-text-secondary)]">
          Loading course assignments...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-center text-xs font-mono text-[var(--color-text-secondary)]">
          No assignments found matching the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((asg) => {
            const isSubmitted = asg.status === 'SUBMITTED';
            const submission = asg.submission;

            return (
              <div
                key={asg.id}
                className={`p-5 rounded-2xl bg-[var(--color-surface-primary)] border transition-all shadow-sm flex flex-col justify-between space-y-4 ${
                  isSubmitted ? 'border-[var(--color-border)]' : 'border-[#EF4444]/40 bg-[#EF4444]/5'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] font-mono font-bold text-[#3B82F6]">
                        {asg.courseCode}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                        Unit {asg.unitNumber}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                        isSubmitted
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                          : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                      }`}
                    >
                      {isSubmitted ? 'SUBMITTED' : 'ACTION REQUIRED'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-sans">
                    {asg.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] mt-1 line-clamp-2">
                    {asg.description}
                  </p>

                  <div className="flex items-center space-x-4 mt-3 text-xs font-mono text-[var(--color-text-secondary)]">
                    <span className="flex items-center space-x-1">
                      <Clock className="h-3.5 w-3.5 text-[#3B82F6]" />
                      <span>Due: {asg.dueDate}</span>
                    </span>
                    <span>Max Marks: {asg.maxMarks}</span>
                  </div>
                </div>

                {/* Submission State Box */}
                {isSubmitted && submission ? (
                  <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[var(--color-text-secondary)] uppercase">
                        Faculty Review Status:
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          submission.reviewStatus === 'GRADED'
                            ? 'bg-[#10B981]/15 text-[#10B981]'
                            : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                        }`}
                      >
                        {submission.reviewStatus === 'GRADED'
                          ? `GRADED (${submission.marksAwarded} / ${asg.maxMarks})`
                          : 'UNDER REVIEW'}
                      </span>
                    </div>

                    {submission.feedback && (
                      <p className="text-[11px] text-[var(--color-text-primary)] italic font-sans border-l-2 border-[#10B981] pl-2 py-0.5">
                        "{submission.feedback}"
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-between border-t border-[var(--color-border)]">
                      <span className="text-[10px] text-[var(--color-text-secondary)]">
                        Similarity Score: <strong className="text-[#10B981]">{submission.similarityScore}%</strong>
                      </span>
                      {submission.studentPdfUrl && (
                        <a
                          href={submission.studentPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] text-[#3B82F6] hover:underline inline-flex items-center space-x-1"
                        >
                          <Download className="h-3 w-3" />
                          <span>Download My Submission PDF</span>
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/20 text-xs font-mono flex items-center justify-between">
                    <span className="text-[11px] text-[#EF4444] font-medium">
                      Not submitted yet. Submission pending.
                    </span>
                  </div>
                )}

                {/* Actions Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
                  {asg.teacherPdfUrl ? (
                    <a
                      href={asg.teacherPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors inline-flex items-center space-x-1.5"
                    >
                      <Download className="h-3.5 w-3.5 text-[#3B82F6]" />
                      <span>Question Sheet PDF</span>
                    </a>
                  ) : <div />}

                  {!isSubmitted ? (
                    <button
                      onClick={() => handleOpenSubmit(asg)}
                      className="px-4 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#EF4444]/90 text-white text-xs font-mono font-bold transition-colors inline-flex items-center space-x-1.5 shadow-sm"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Submit Solution</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenSubmit(asg)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] transition-colors inline-flex items-center space-x-1"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Re-submit</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Modal */}
      {isSubmitModalOpen && selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h2 className="text-base font-bold font-sans text-[var(--color-text-primary)]">
                  Submit Solution: {selectedAssignment.title}
                </h2>
                <p className="text-xs font-mono text-[var(--color-text-secondary)] mt-0.5">
                  Course: {selectedAssignment.courseCode} • Max Marks: {selectedAssignment.maxMarks}
                </p>
              </div>
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-[var(--color-text-secondary)] block text-[11px] mb-1 font-bold">
                  1. Theoretical Derivation &amp; Solution Exposition:
                </label>
                <textarea
                  rows={5}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder="Provide your full mathematical derivations, algorithmic justifications, and theoretical explanations..."
                  className="w-full p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-sans text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div>
                <label className="text-[var(--color-text-secondary)] block text-[11px] mb-1 font-bold">
                  2. Code Implementation (Python / C / SQL):
                </label>
                <textarea
                  rows={6}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="# Enter your executable algorithm implementation..."
                  className="w-full p-3 rounded-xl bg-[#0B0D10] border border-[var(--color-border)] text-xs font-mono text-[#3B82F6] placeholder-gray-600 focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[11px] text-[var(--color-text-secondary)] font-sans">
                Upon submitting, the backend will automatically compile your solution into an official, tamper-evident Student Submission PDF with your Roll Number ({user?.enrollmentId}) and index it for Faculty Rubric Evaluation.
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[var(--color-border)]">
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-xs font-mono text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitSolution}
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                <span>{isSubmitting ? 'Compiling PDF & Submitting...' : 'Confirm Submission'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
