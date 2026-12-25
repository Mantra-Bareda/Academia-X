import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  BookMarked,
  Check,
  AlertCircle,
  Loader2,
  FileText,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { DoubtService } from '../../services/doubtService';
import type { DoubtItem } from '../../types';

interface DoubtVerificationDrawerProps {
  doubt: DoubtItem | null;
  isOpen: boolean;
  onClose: () => void;
  onVerified: (updatedDoubt: DoubtItem) => void;
}

export function DoubtVerificationDrawer({
  doubt,
  isOpen,
  onClose,
  onVerified,
}: DoubtVerificationDrawerProps) {
  const { showToast } = useToast();

  const [verifiedAnswer, setVerifiedAnswer] = useState('');
  const [publishFAQ, setPublishFAQ] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync state whenever active doubt changes
  useEffect(() => {
    if (doubt) {
      // Prepopulate with faculty answer or AI draft for quick speed-grading review
      setVerifiedAnswer(
        doubt.facultyVerifiedAnswer ||
        doubt.aiDraftAnswer ||
        'Verified by Faculty: Because identity mapping ensures dE/dx = dE/dH * (dF/dx + 1), the gradient flows unattenuated across residual blocks.'
      );
      setPublishFAQ(true);
      setErrorMessage(null);
    }
  }, [doubt]);

  if (!isOpen || !doubt) return null;

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verifiedAnswer.trim()) {
      setErrorMessage('Verified faculty answer cannot be empty (DOUBT-03 guard).');
      showToast('Answer cannot be empty', 'error');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await DoubtService.verifyDoubt(
        doubt.id,
        verifiedAnswer.trim(),
        publishFAQ
      );

      showToast(
        publishFAQ
          ? 'Doubt verified and published to Class FAQ!'
          : 'Doubt verified and returned to student.',
        'success'
      );
      onVerified(res.doubt);
      onClose();
    } catch (err: any) {
      const msg = err.message || 'Failed to verify doubt';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div data-testid="doubt-verification-drawer" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
      <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3.5">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                Escalated Doubt Verification Workbench
              </h3>
              <p className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                Review Course AI draft, edit authoritative answer, and promote to Class FAQ (USP 5)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-start space-x-2 text-xs font-mono text-[#EF4444]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Student Context Card */}
        <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
            <span className="text-[var(--color-text-secondary)]">Student Query:</span>
            <div className="flex items-center space-x-2">
              <span className="text-[#3B82F6] font-bold">{doubt.courseCode}</span>
              <span className="text-[var(--color-text-secondary)]">•</span>
              <span className="text-[var(--color-text-primary)]">Unit {doubt.unitNumber}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                ESCALATED
              </span>
            </div>
          </div>

          <p className="text-xs font-bold text-[var(--color-text-primary)] font-sans leading-relaxed pt-1">
            "{doubt.questionText}"
          </p>

          <div className="flex items-center justify-between text-[11px] text-[var(--color-text-secondary)] pt-1 border-t border-[var(--color-border)]">
            <span>Asked by: <strong className="text-[var(--color-text-primary)]">{doubt.studentName}</strong> ({doubt.enrollmentId})</span>
            <span className="tabular-nums">{doubt.createdAt}</span>
          </div>
        </div>

        {/* AI Draft Answer Card with Citations */}
        {doubt.aiDraftAnswer && (
          <div className="p-4 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#3B82F6] font-bold flex items-center space-x-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Course AI Initial Draft Answer:</span>
              </span>
              <span className="text-[10px] font-mono text-[var(--color-text-muted)]">
                Deterministic SLA &lt;300ms
              </span>
            </div>

            <p className="text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed bg-[var(--color-surface-primary)] p-3 rounded-lg border border-[var(--color-border)]">
              {doubt.aiDraftAnswer}
            </p>

            {doubt.provenanceCitations && doubt.provenanceCitations.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="text-[10px] font-mono text-[var(--color-text-muted)] uppercase block">
                  Grounding Sources Indexed:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {doubt.provenanceCitations.map((cite, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-[#18222E] border border-[#3B82F6]/30 text-[#3B82F6] text-[10px] font-mono flex items-center space-x-1"
                    >
                      <Check className="h-2.5 w-2.5 text-[#10B981]" />
                      <span>{cite}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Faculty Form */}
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-mono font-bold text-[var(--color-text-primary)] flex items-center space-x-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                <span>Faculty Authoritative Answer *</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  if (doubt.aiDraftAnswer) {
                    setVerifiedAnswer(doubt.aiDraftAnswer);
                    showToast('Copied AI draft to answer editor', 'info');
                  }
                }}
                className="text-[10px] font-mono text-[#3B82F6] hover:underline"
              >
                Reset to AI Draft
              </button>
            </div>

            <textarea
              data-testid="faculty-verified-answer-textarea"
              rows={4}
              value={verifiedAnswer}
              onChange={(e) => setVerifiedAnswer(e.target.value)}
              placeholder="Refine or approve answer for the student and public class FAQ..."
              className="w-full p-3 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] leading-relaxed"
            />
          </div>

          {/* FAQ Promotion Toggle */}
          <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between">
            <div>
              <span className="text-xs font-mono font-bold text-[var(--color-text-primary)] block">
                Publish to Course Class FAQ
              </span>
              <p className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                Makes this answer publicly searchable for all students in {doubt.courseCode} to reduce redundant questions.
              </p>
            </div>

            <button
              data-testid="publish-faq-toggle"
              type="button"
              role="switch"
              aria-checked={publishFAQ}
              onClick={() => setPublishFAQ(!publishFAQ)}
              className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none p-0.5 shrink-0 ${
                publishFAQ ? 'bg-[#10B981]' : 'bg-[var(--color-canvas)] border border-[var(--color-border)]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  publishFAQ ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[var(--color-border)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              Cancel
            </button>

            <button
              data-testid="approve-publish-faq-btn"
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-mono font-bold transition-colors flex items-center space-x-1.5 disabled:opacity-50 shadow-md"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  <span>Approve &amp; Publish to Class FAQ</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
