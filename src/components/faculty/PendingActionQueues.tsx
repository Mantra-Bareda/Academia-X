import React from 'react';
import {
  FileCode,
  HelpCircle,
  Sparkles,
  Award,
  BookOpen,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import type { AssignmentSubmission, DoubtItem } from '../../types';

interface PendingActionQueuesProps {
  submissions: AssignmentSubmission[];
  escalatedDoubts: DoubtItem[];
  onOpenSubmission: (sub: AssignmentSubmission) => void;
  onOpenDoubtVerify: (doubt: DoubtItem) => void;
  onNavigateSection: (section: string) => void;
}

export function PendingActionQueues({
  submissions,
  escalatedDoubts,
  onOpenSubmission,
  onOpenDoubtVerify,
  onNavigateSection,
}: PendingActionQueuesProps) {
  return (
    <div className="space-y-6">
      {/* 1. Pending Assignment Evaluator Queue */}
      <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
          <div className="flex items-center space-x-2">
            <FileCode className="h-4 w-4 text-[#10B981]" />
            <h3 className="text-xs font-bold text-[var(--color-text-primary)] font-mono uppercase tracking-wider">
              Submissions to Grade ({submissions.length})
            </h3>
          </div>
          <button
            onClick={() => onNavigateSection('evaluator')}
            className="text-[10px] font-mono text-[#3B82F6] hover:underline flex items-center space-x-1"
          >
            <span>Open Workbench</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="space-y-2.5">
          {submissions.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] text-center text-xs font-mono text-[var(--color-text-muted)]">
              All student submissions graded. Queue is clear!
            </div>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#10B981]/40 transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-[var(--color-text-primary)] font-sans truncate">
                      {sub.assignmentTitle}
                    </p>
                    <p className="text-[10px] font-mono text-[var(--color-text-secondary)] mt-0.5">
                      Student: <strong className="text-[var(--color-text-primary)]">{sub.studentName}</strong> ({sub.enrollmentId})
                    </p>
                  </div>
                  <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-semibold shrink-0">
                    Sim: {sub.similarityScore}%
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-[var(--color-border)]/60">
                  <span className="font-mono text-[10px] text-[var(--color-text-muted)]">
                    {sub.courseCode} • {sub.rubricCriteria.length} Criteria
                  </span>

                  <button
                    onClick={() => onOpenSubmission(sub)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[#10B981] hover:text-black hover:border-transparent text-xs font-mono font-bold text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                  >
                    <span>Inspect &amp; Grade</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 2. Escalated Doubts Queue */}
      <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
          <div className="flex items-center space-x-2">
            <HelpCircle className="h-4 w-4 text-[#F59E0B]" />
            <h3 className="text-xs font-bold text-[var(--color-text-primary)] font-mono uppercase tracking-wider">
              Escalated Doubts Queue ({escalatedDoubts.length})
            </h3>
          </div>
          <button
            onClick={() => onNavigateSection('doubts')}
            className="text-[10px] font-mono text-[#3B82F6] hover:underline flex items-center space-x-1"
          >
            <span>View All FAQ</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="space-y-2.5">
          {escalatedDoubts.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] text-center text-xs font-mono text-[var(--color-text-muted)]">
              No pending escalated doubts. All queries resolved!
            </div>
          ) : (
            escalatedDoubts.map((doubt) => (
              <div
                key={doubt.id}
                data-testid="escalated-doubt-card"
                className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#F59E0B]/40 transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-[var(--color-text-primary)] font-sans line-clamp-2 leading-relaxed">
                      "{doubt.questionText}"
                    </p>
                    <p className="text-[10px] font-mono text-[var(--color-text-secondary)] mt-1">
                      {doubt.studentName} ({doubt.enrollmentId}) • {doubt.courseCode} Unit {doubt.unitNumber}
                    </p>
                  </div>
                  <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 font-semibold shrink-0">
                    ESCALATED
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-end">
                  <button
                    data-testid="review-verify-doubt-btn"
                    onClick={() => onOpenDoubtVerify(doubt)}
                    className="px-3 py-1 rounded-lg bg-[#10B981] text-black text-xs font-mono font-bold hover:bg-[#10B981]/90 transition-colors flex items-center space-x-1.5 shadow-sm"
                  >
                    <UserCheck className="h-3 w-3" />
                    <span>Review &amp; Verify</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 3. AI Faculty Workbench Launcher */}
      <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3.5 shadow-sm">
        <div className="border-b border-[var(--color-border)] pb-2">
          <h3 className="text-xs font-bold text-[var(--color-text-primary)] font-mono uppercase tracking-wider flex items-center space-x-1.5">
            <Sparkles className="h-4 w-4 text-[#3B82F6]" />
            <span>AI Faculty Workbench Launcher</span>
          </h3>
          <p className="text-[10px] font-mono text-[var(--color-text-secondary)] mt-0.5">
            Author exams, evaluate submissions, and synthesize lecture materials
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {/* Action 1: Bloom Matrix Builder */}
          <button
            onClick={() => onNavigateSection('bloom')}
            className="w-full p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#10B981]/50 hover:bg-[var(--color-surface-hover)] transition-all text-left group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-lg bg-[#10B981]/15 text-[#10B981] group-hover:scale-105 transition-transform">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <p className="text-xs font-bold text-[var(--color-text-primary)] font-mono">
                      Bloom's Matrix Builder
                    </p>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#10B981]/15 text-[#10B981]">
                      50m Exam
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--color-text-secondary)] font-mono">
                    Balanced Unit × Bloom's Level exam generator
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)] group-hover:text-[#10B981] transition-colors" />
            </div>
          </button>

          {/* Action 2: Split-Screen Rubric Evaluator */}
          <button
            onClick={() => onNavigateSection('evaluator')}
            className="w-full p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#3B82F6]/50 hover:bg-[var(--color-surface-hover)] transition-all text-left group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-lg bg-[#3B82F6]/15 text-[#3B82F6] group-hover:scale-105 transition-transform">
                  <FileCode className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <p className="text-xs font-bold text-[var(--color-text-primary)] font-mono">
                      Rubric Evaluator
                    </p>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#3B82F6]/15 text-[#3B82F6]">
                      Human-in-Loop
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--color-text-secondary)] font-mono">
                    Split-screen PyTorch inspector with override controls
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)] group-hover:text-[#3B82F6] transition-colors" />
            </div>
          </button>

          {/* Action 3: AI Studio Lecture Notes */}
          <button
            onClick={() => onNavigateSection('ai-studio')}
            className="w-full p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-all text-left group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-lg bg-[var(--color-canvas)] text-[var(--color-text-secondary)] group-hover:text-[#3B82F6] group-hover:scale-105 transition-all">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--color-text-primary)] font-mono">
                    AI Studio: Notes &amp; Practice
                  </p>
                  <p className="text-[10px] text-[var(--color-text-secondary)] font-mono">
                    Author curriculum notes &amp; questions with source provenance
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-text-primary)] transition-colors" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
