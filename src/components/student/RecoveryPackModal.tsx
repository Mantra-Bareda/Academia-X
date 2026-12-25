import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Copy,
  Check,
  Printer,
  BookOpen,
  Award,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import type { RecoveryStudyPack } from '../../types';
import { useToast } from '../../context/ToastContext';

interface RecoveryPackModalProps {
  isOpen: boolean;
  pack: RecoveryStudyPack | null;
  isLoading?: boolean;
  onClose: () => void;
}

export function RecoveryPackModal({
  isOpen,
  pack,
  isLoading = false,
  onClose,
}: RecoveryPackModalProps) {
  const { showToast } = useToast();
  const [copiedFormulaIdx, setCopiedFormulaIdx] = useState<number | null>(null);
  const [expandedQuestions, setExpandedQuestions] = useState<Record<number, boolean>>({
    0: true, // first question expanded by default
  });

  if (!isOpen) return null;

  const toggleQuestion = (idx: number) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const copyFormula = (formula: string, idx: number) => {
    navigator.clipboard?.writeText(formula);
    setCopiedFormulaIdx(idx);
    showToast('Formula copied to clipboard', 'info');
    setTimeout(() => setCopiedFormulaIdx(null), 2000);
  };

  const copyAllNotes = () => {
    if (!pack) return;
    const text = `CLOSED-LOOP RECOVERY STUDY PACK: ${pack.courseCode}
Trigger: ${pack.triggerReason}
Generated: ${pack.generatedAt}

1. HIGH-YIELD SUMMARY:
${pack.summaryNotes}

2. FORMULA SHEET:
${pack.formulaSheet.join('\n')}

3. KEY PRACTICE QUESTIONS:
${pack.keyQuestions.map((q, i) => `Q${i + 1} [${q.bloomsLevel}]: ${q.question}\nAnswer: ${q.modelAnswer}`).join('\n\n')}`;

    navigator.clipboard?.writeText(text);
    showToast('Complete Recovery Study Pack copied to clipboard', 'success');
  };

  const printPack = () => {
    window.print();
    showToast('Initiated printing of Recovery Study Pack', 'info');
  };

  return (
    <div
      id="recovery-pack-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in"
    >
      <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[var(--color-border)] flex items-center justify-between shrink-0 bg-[var(--color-surface-secondary)]/50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                  Course Catch-Up Study Pack: {pack?.courseCode || 'CS501'}
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-semibold">
                  High-Yield Review
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
                Curriculum Catch-Up &amp; Study Guide • Prepared from faculty syllabus materials
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 font-mono text-xs">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3">
              <Sparkles className="h-8 w-8 text-[#10B981] animate-spin" />
              <p className="text-xs text-[var(--color-text-secondary)] font-mono">
                Synthesizing targeted syllabus recovery pack from verified course materials...
              </p>
            </div>
          ) : pack ? (
            <>
              {/* Focus Area & Provenance Alert */}
              <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                  <span className="font-bold text-[#3B82F6]">Study Focus:</span>
                  <span>
                    {pack.triggerReason === 'ATTENDANCE_SHORTAGE'
                      ? 'Catch-Up Review for Missed Lectures & Essential Topics'
                      : 'High-Yield Revision for Internal Assessments'}
                  </span>
                </div>
                <span className="text-[10px] text-[var(--color-text-secondary)]">
                  Prepared: {pack.generatedAt}
                </span>
              </div>

              {/* 1. High-Yield 5-Minute Summary Notes */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                  <FileText className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="font-bold uppercase tracking-wider text-xs">
                    1. High-Yield 5-Minute Summary Notes
                  </h3>
                </div>
                <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] leading-relaxed text-[var(--color-text-primary)] space-y-2">
                  <p className="whitespace-pre-line text-xs font-sans">
                    {pack.summaryNotes}
                  </p>
                </div>
              </div>

              {/* 2. Core Mathematical Formula Sheet */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                    <BookOpen className="h-4 w-4 text-[#10B981]" />
                    <h3 className="font-bold uppercase tracking-wider text-xs">
                      2. Core Mathematical Formula Sheet
                    </h3>
                  </div>
                  <span className="text-[10px] text-[var(--color-text-secondary)]">
                    {pack.formulaSheet.length} Essential Equations
                  </span>
                </div>
                <div className="space-y-2">
                  {pack.formulaSheet.map((formula, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between group hover:border-[#10B981]/40 transition-colors"
                    >
                      <code className="text-[#3B82F6] font-mono text-xs">{formula}</code>
                      <button
                        onClick={() => copyFormula(formula, idx)}
                        className="p-1 rounded-lg hover:bg-[var(--color-canvas)] text-[var(--color-text-secondary)] hover:text-[#10B981] transition-colors"
                        title="Copy formula"
                      >
                        {copiedFormulaIdx === idx ? (
                          <Check className="h-3.5 w-3.5 text-[#10B981]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Key Practice Questions & Model Answers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                    <Award className="h-4 w-4 text-[#F59E0B]" />
                    <h3 className="font-bold uppercase tracking-wider text-xs">
                      3. Key Practice Questions &amp; Model Answers
                    </h3>
                  </div>
                  <span className="text-[10px] text-[var(--color-text-secondary)]">
                    {pack.keyQuestions.length} Bloom-Calibrated Questions
                  </span>
                </div>

                <div className="space-y-3">
                  {pack.keyQuestions.map((q, idx) => {
                    const isExpanded = Boolean(expandedQuestions[idx]);
                    return (
                      <div
                        key={idx}
                        className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] overflow-hidden"
                      >
                        <button
                          onClick={() => toggleQuestion(idx)}
                          className="w-full p-3.5 text-left flex items-start justify-between gap-3 hover:bg-[var(--color-surface-hover)] transition-colors"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] px-2 py-0.5 rounded bg-[#3B82F6]/15 text-[#3B82F6] font-semibold border border-[#3B82F6]/30">
                                {q.bloomsLevel}
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                  q.difficulty === 'HARD'
                                    ? 'bg-[#EF4444]/15 text-[#EF4444]'
                                    : q.difficulty === 'MEDIUM'
                                    ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                    : 'bg-[#10B981]/15 text-[#10B981]'
                                }`}
                              >
                                {q.difficulty}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                              Q{idx + 1}: {q.question}
                            </p>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0 mt-1" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0 mt-1" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="p-3.5 border-t border-[var(--color-border)] bg-[var(--color-canvas)]/50 space-y-1.5 animate-fade-in">
                            <span className="text-[10px] text-[#10B981] font-bold uppercase tracking-wider block">
                              Model Answer &amp; Proof:
                            </span>
                            <p className="text-xs text-[var(--color-text-primary)] leading-relaxed font-sans">
                              {q.modelAnswer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Course AI Source Provenance Citations */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-[var(--color-text-secondary)] block">
                  Grounding Sources &amp; Faculty Approvals
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {pack.provenanceSources.map((src, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center space-x-2 text-xs"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#10B981] shrink-0" />
                      <div className="truncate">
                        <p className="font-semibold text-[var(--color-text-primary)] truncate">
                          {src.materialTitle}
                        </p>
                        <p className="text-[10px] text-[var(--color-text-secondary)]">
                          Unit {src.unitNumber} • {src.facultyVerified ? 'Faculty Approved' : 'Syllabus Aligned'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-center py-8 text-[var(--color-text-secondary)]">
              No Recovery Pack loaded.
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <button
              onClick={copyAllNotes}
              className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy All</span>
            </button>
            <button
              onClick={printPack}
              className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Notes</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#10B981] text-black font-mono text-xs font-bold hover:bg-[#10B981]/90 transition-colors shadow-sm"
          >
            Close Catch-Up Pack
          </button>
        </div>
      </div>
    </div>
  );
}
