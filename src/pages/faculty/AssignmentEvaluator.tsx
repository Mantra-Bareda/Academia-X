import React, { useState, useEffect } from 'react';
import {
  FileCode,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  Check,
  ShieldCheck,
  Award,
  Layers,
  Copy,
  Sliders,
  AlertCircle,
  FileText,
  User,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FacultyService } from '../../services/facultyService';
import type { AssignmentSubmission, RubricCriterion } from '../../types';

interface AssignmentEvaluatorProps {
  onNavigateSection?: (section: string) => void;
  initialSubmissionId?: string;
}

export function AssignmentEvaluator({
  onNavigateSection,
  initialSubmissionId = 'sub-001',
}: AssignmentEvaluatorProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>(initialSubmissionId);
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeEvidenceTab, setActiveEvidenceTab] = useState<'all' | 'code' | 'report'>('all');
  const [copiedCode, setCopiedCode] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Rubric local editable state
  const [criteria, setCriteria] = useState<RubricCriterion[]>([]);
  const [overallFeedback, setOverallFeedback] = useState<string>('');
  const [reviewStatus, setReviewStatus] = useState<'PENDING' | 'GRADED'>('PENDING');

  useEffect(() => {
    loadSubmissions();
  }, [initialSubmissionId]);

  const loadSubmissions = async () => {
    setIsLoading(true);
    try {
      const subs = await FacultyService.getPendingSubmissions('all');
      setSubmissions(subs);

      const target =
        subs.find((s) => s.id === selectedSubmissionId) ||
        subs[0] ||
        null;

      if (target) {
        setSubmission(target);
        setSelectedSubmissionId(target.id);
        setCriteria(target.rubricCriteria || []);
        setOverallFeedback(
          target.overallFeedback ||
            'Final grade reviewed by Dr. Radhika Nair: PyTorch implementation matches ResNet-18 specifications.'
        );
        setReviewStatus(target.facultyReviewStatus || 'PENDING');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load assignment submissions', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSubmission = (subId: string) => {
    setSelectedSubmissionId(subId);
    const sub = submissions.find((s) => s.id === subId);
    if (sub) {
      setSubmission(sub);
      setCriteria(sub.rubricCriteria || []);
      setOverallFeedback(sub.overallFeedback || '');
      setReviewStatus(sub.facultyReviewStatus || 'PENDING');
      setSaveSuccessMessage(null);
    }
  };

  const totalAwarded = criteria.reduce((sum, c) => sum + (c.awardedMarks || 0), 0);
  const totalMax = criteria.reduce((sum, c) => sum + (c.maxMarks || 0), 0) || submission?.totalMaxMarks || 50;
  const percentage = Number(((totalAwarded / totalMax) * 100).toFixed(1));
  const hasOverride = criteria.some(
    (c) => c.status === 'OVERRIDDEN' || c.awardedMarks !== c.aiSuggestedMarks
  );

  // Rubric button action handlers
  const handleCriterionAction = (
    id: string,
    action: 'accept' | 'adjust_up' | 'adjust_down' | 'override_max'
  ) => {
    setSaveSuccessMessage(null);
    setCriteria((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (action === 'accept') {
          return {
            ...c,
            awardedMarks: c.aiSuggestedMarks,
            status: 'ACCEPTED',
          };
        }
        if (action === 'adjust_up') {
          const nextVal = Math.min(c.maxMarks, c.awardedMarks + 1);
          return {
            ...c,
            awardedMarks: nextVal,
            status: nextVal === c.aiSuggestedMarks ? 'ACCEPTED' : 'ADJUSTED',
          };
        }
        if (action === 'adjust_down') {
          const nextVal = Math.max(0, c.awardedMarks - 1);
          return {
            ...c,
            awardedMarks: nextVal,
            status: nextVal === c.aiSuggestedMarks ? 'ACCEPTED' : 'ADJUSTED',
          };
        }
        if (action === 'override_max') {
          return {
            ...c,
            awardedMarks: c.maxMarks,
            status: 'OVERRIDDEN',
          };
        }
        return c;
      })
    );
  };

  // Direct manual mark change
  const handleManualMarkChange = (id: string, value: number) => {
    setSaveSuccessMessage(null);
    const clamped = Math.max(0, Math.min(100, value));
    setCriteria((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const boundedVal = Math.min(c.maxMarks, clamped);
        const newStatus =
          boundedVal === c.aiSuggestedMarks
            ? 'ACCEPTED'
            : boundedVal === c.maxMarks
            ? 'OVERRIDDEN'
            : 'ADJUSTED';
        return {
          ...c,
          awardedMarks: boundedVal,
          status: newStatus,
        };
      })
    );
  };

  // Accept all AI suggestions
  const handleAcceptAllAI = () => {
    setSaveSuccessMessage(null);
    setCriteria((prev) =>
      prev.map((c) => ({
        ...c,
        awardedMarks: c.aiSuggestedMarks,
        status: 'ACCEPTED',
      }))
    );
    showToast('Accepted all AI suggested rubric marks', 'info');
  };

  // Finalize & Post Grade
  const handleFinalizeGrade = async () => {
    if (!submission) return;

    // Validate marks boundary
    for (const c of criteria) {
      if (c.awardedMarks < 0 || c.awardedMarks > c.maxMarks) {
        showToast(
          `Awarded mark (${c.awardedMarks}) cannot exceed max marks (${c.maxMarks}) for ${c.name}`,
          'error'
        );
        return;
      }
    }

    setIsSaving(true);
    setSaveSuccessMessage(null);

    try {
      const res = await FacultyService.gradeSubmission(
        submission.id,
        criteria,
        overallFeedback
      );

      setReviewStatus('GRADED');
      const msg = `Grade successfully finalized. Total score: ${res.submission.totalMarksAwarded ?? totalAwarded}/${totalMax} posted to gradebook.`;
      setSaveSuccessMessage(msg);
      showToast(msg, 'success');

      // Update in submissions list
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submission.id
            ? {
                ...s,
                rubricCriteria: criteria,
                overallFeedback,
                totalMarksAwarded: totalAwarded,
                facultyReviewStatus: 'GRADED',
                facultyOverride: hasOverride,
              }
            : s
        )
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to finalize submission grade', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyCode = () => {
    if (!submission?.codeSnippet) return;
    navigator.clipboard.writeText(submission.codeSnippet);
    setCopiedCode(true);
    showToast('PyTorch code copied to clipboard', 'info');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center space-y-4">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#10B981] border-r-transparent" />
        <p className="text-xs font-mono text-[var(--color-text-secondary)]">
          Loading Assignment Evaluator Workbench...
        </p>
      </div>
    );
  }

  return (
    <div data-testid="assignment-evaluator-page" className="space-y-6 animate-fade-in pb-12">
      {/* 1. Header & Navigation Ribbon */}
      <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#10B981]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              {onNavigateSection && (
                <button
                  onClick={() => onNavigateSection('overview')}
                  className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Back to Overview</span>
                </button>
              )}

              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-bold">
                USP 3: Human-in-the-Loop AI Evaluator
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] font-bold">
                {submission?.courseCode || 'CS501'} Deep Learning
              </span>
              <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                Split-Screen Rubric &amp; Evidence Inspector
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
                {submission?.assignmentTitle || 'Assignment 2: Implementing ResNet-18 Skip Connections in PyTorch'}
              </h1>
            </div>

            <div className="flex items-center space-x-3 text-xs font-mono text-[var(--color-text-secondary)] flex-wrap gap-y-1">
              <span>
                Student: <strong className="text-[var(--color-text-primary)]">{submission?.studentName}</strong> (
                {submission?.enrollmentId})
              </span>
              <span>•</span>
              <span>Submitted: {submission?.submittedAt || '2026-11-12 21:45:00'}</span>
            </div>
          </div>

          {/* Right Meta Badges */}
          <div className="flex items-center space-x-3 flex-wrap gap-y-2">
            {/* Similarity Score Pill */}
            <div
              data-testid="similarity-score-badge"
              className="px-3 py-1.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center space-x-1.5"
            >
              <ShieldCheck className="h-4 w-4 text-[#10B981]" />
              <span className="text-xs font-mono font-bold text-[#10B981]">
                Similarity: {submission?.similarityScore ?? 4.2}% (Clean)
              </span>
            </div>

            {/* Score Pill */}
            <div className="px-3 py-1.5 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center space-x-1.5">
              <Award className="h-4 w-4 text-[#3B82F6]" />
              <span className="text-xs font-mono font-bold text-[#3B82F6] tabular-nums">
                Score: {totalAwarded} / {totalMax} ({percentage}%)
              </span>
            </div>

            {/* Status Pill */}
            <span
              data-testid="review-status-badge"
              className={`text-xs font-mono font-bold px-3 py-1.5 rounded-xl border flex items-center space-x-1.5 ${
                reviewStatus === 'GRADED'
                  ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                  : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
              }`}
            >
              {reviewStatus === 'GRADED' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  <span>GRADED &amp; PERSISTED</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                  <span>PENDING FACULTY REVIEW</span>
                </>
              )}
            </span>

            {/* Override active indicator */}
            {hasOverride && (
              <span
                data-testid="faculty-override-pill"
                className="text-xs font-mono font-bold px-2.5 py-1.5 rounded-xl bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#F59E0B] flex items-center space-x-1"
              >
                <span>Faculty Override Active</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Persistence Success Banner */}
      {saveSuccessMessage && (
        <div
          data-testid="grade-save-success-banner"
          className="p-4 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-between animate-fade-in"
        >
          <div className="flex items-center space-x-3 text-xs font-mono text-[#10B981]">
            <CheckCircle2 className="h-5 w-5 text-[#10B981] shrink-0" />
            <span className="font-bold">{saveSuccessMessage}</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40">
            Recorded in SQLite
          </span>
        </div>
      )}

      {/* 2. Split-Screen Layout (50% / 50%) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ============================================================== */}
        {/* LEFT PANE (50%): Student Submission & Evidence Inspector       */}
        {/* ============================================================== */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm flex flex-col h-[750px]">
          {/* Header & Tabs */}
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 shrink-0">
            <div className="flex items-center space-x-2">
              <FileCode className="h-4 w-4 text-[#3B82F6]" />
              <h2 className="text-xs font-bold text-[var(--color-text-primary)] font-mono uppercase tracking-wider">
                Student Submission &amp; Architecture Evidence
              </h2>
            </div>

            {/* View Switcher Tabs */}
            <div className="flex items-center space-x-1 bg-[var(--color-surface-secondary)] p-0.5 rounded-lg border border-[var(--color-border)]">
              <button
                onClick={() => setActiveEvidenceTab('all')}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md transition-colors ${
                  activeEvidenceTab === 'all'
                    ? 'bg-[#10B981] text-black font-bold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveEvidenceTab('code')}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md transition-colors ${
                  activeEvidenceTab === 'code'
                    ? 'bg-[#10B981] text-black font-bold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                PyTorch Code
              </button>
              <button
                onClick={() => setActiveEvidenceTab('report')}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md transition-colors ${
                  activeEvidenceTab === 'report'
                    ? 'bg-[#10B981] text-black font-bold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Report
              </button>
            </div>
          </div>

          {/* Scrollable Submission Content */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {/* Student Report Text & Mathematical Formulation */}
            {(activeEvidenceTab === 'all' || activeEvidenceTab === 'report') && (
              <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                  <span className="text-[11px] font-mono font-bold text-[#3B82F6] flex items-center space-x-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    <span>Technical Report &amp; Mathematical Derivations</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-semibold">
                    Criterion 1 &amp; 2 Evidence
                  </span>
                </div>

                <div className="space-y-3 text-xs text-[var(--color-text-primary)] leading-relaxed">
                  <h3 className="font-bold text-sm text-[var(--color-text-primary)]">
                    ResNet-18 Implementation and Vanishing Gradient Mitigation
                  </h3>
                  <p className="text-[var(--color-text-secondary)]">
                    Deep feedforward neural networks suffer from the <em>degradation problem</em>: as network depth
                    increases, accuracy saturates and then degrades rapidly. This degradation is not caused by
                    overfitting (training error also worsens), but by the extreme difficulty of optimizing deep stacked
                    layers via gradient descent.
                  </p>

                  <div className="p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] font-mono text-xs space-y-1.5">
                    <div className="text-[var(--color-text-secondary)]">
                      # Mathematical Formulation of Residual Mapping
                    </div>
                    <div className="text-[#10B981] font-bold">H(x) = F(x) + x</div>
                    <div className="text-[var(--color-text-secondary)] pt-1">
                      During backpropagation with error loss E:
                    </div>
                    <div className="text-[#3B82F6] font-bold">
                      dE/dx = dE/dH * (dF/dx + 1)
                    </div>
                  </div>

                  <p className="text-[var(--color-text-secondary)]">
                    The additive term <code className="font-mono text-[#10B981] font-bold">+1</code> guarantees that
                    gradient signals propagate unimpeded across arbitrary layer depths even when{' '}
                    <code className="font-mono text-[var(--color-text-primary)]">dF/dx</code> vanishes to zero. This
                    mathematical property forms the foundation of residual learning and resolves the vanishing gradient
                    bottleneck.
                  </p>

                  {/* CIFAR-10 Empirical Details */}
                  <div className="p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-1 text-[11px] font-mono">
                    <div className="flex items-center justify-between text-[#F59E0B] font-bold">
                      <span className="flex items-center space-x-1">
                        <TrendingUp className="h-3.5 w-3.5" />
                        <span>Empirical CIFAR-10 Training Results (Criterion 4)</span>
                      </span>
                      <span className="text-[#10B981]">Acc: 91.2%</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Trained for 30 epochs using SGD with momentum (0.9), weight decay 1e-4, and Cosine Annealing
                      learning rate schedule starting at 0.1 down to 1e-5. Train loss smoothly decayed from 2.14 to
                      0.18.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PyTorch Code Block */}
            {(activeEvidenceTab === 'all' || activeEvidenceTab === 'code') && (
              <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] font-mono font-bold text-[#10B981]">
                      resnet18_skip_connection.py
                    </span>
                    <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                      PyTorch 2.4 • nn.Module
                    </span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="px-2 py-0.5 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[10px] font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                  >
                    {copiedCode ? <Check className="h-3 w-3 text-[#10B981]" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>

                <div
                  data-testid="student-code-block"
                  className="p-3 rounded-lg bg-[#0B0D10] border border-[var(--color-border)] font-mono text-xs text-[var(--color-text-primary)] overflow-x-auto leading-relaxed"
                >
                  <pre className="text-xs">
                    <code>{`import torch
import torch.nn as nn

class ResidualBlock(nn.Module):
    """
    ResNet BasicBlock with Identity Shortcut and 1x1 Conv Downsampling.
    Verified for CIFAR-10 classification benchmark.
    """
    def __init__(self, in_channels, out_channels, stride=1):
        super(ResidualBlock, self).__init__()
        self.conv1 = nn.Conv2d(
            in_channels, out_channels, kernel_size=3, stride=stride, padding=1, bias=False
        )
        self.bn1 = nn.BatchNorm2d(out_channels)
        self.relu = nn.ReLU(inplace=True)
        self.conv2 = nn.Conv2d(
            out_channels, out_channels, kernel_size=3, stride=1, padding=1, bias=False
        )
        self.bn2 = nn.BatchNorm2d(out_channels)

        # Identity shortcut downsampling if spatial dimension or channels change
        self.shortcut = nn.Sequential()
        if stride != 1 or in_channels != out_channels:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_channels, out_channels, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm2d(out_channels)
            )

    def forward(self, x):
        residual = self.shortcut(x)
        out = self.conv1(x)
        out = self.bn1(out)
        out = self.relu(out)
        out = self.conv2(out)
        out = self.bn2(out)
        # Additive skip connection prevents vanishing gradient
        out += residual
        out = self.relu(out)
        return out`}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT PANE (50%): Rubric & Evidence Inspector                  */}
        {/* ============================================================== */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm flex flex-col h-[750px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 shrink-0">
            <div>
              <h2 className="text-xs font-bold text-[var(--color-text-primary)] font-mono uppercase tracking-wider flex items-center space-x-1.5">
                <Sliders className="h-4 w-4 text-[#10B981]" />
                <span>Rubric &amp; Evidence Inspector</span>
              </h2>
              <p className="text-[10px] text-[var(--color-text-secondary)] font-mono mt-0.5">
                Inspect AI deductions, adjust marks, or override criteria
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleAcceptAllAI}
                className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[11px] font-mono text-[var(--color-text-secondary)] hover:text-[#10B981] transition-colors"
              >
                Accept All AI
              </button>
              <span className="font-mono text-xs font-bold text-[#10B981] bg-[#10B981]/15 px-2.5 py-1 rounded-lg border border-[#10B981]/30 tabular-nums">
                {totalAwarded} / {totalMax} Marks
              </span>
            </div>
          </div>

          {/* Scrollable Criteria List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {criteria.map((c, index) => {
              const isOverridden = c.status === 'OVERRIDDEN';
              const isAdjusted = c.status === 'ADJUSTED';
              const isAccepted = c.status === 'ACCEPTED';

              return (
                <div
                  key={c.id}
                  data-testid={`rubric-criterion-card-${index}`}
                  className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                    isOverridden
                      ? 'bg-[var(--color-surface-secondary)] border-[#F59E0B]/40'
                      : isAdjusted
                      ? 'bg-[var(--color-surface-secondary)] border-[#3B82F6]/40'
                      : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)]'
                  }`}
                >
                  {/* Top line: Name & Scores */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-[var(--color-text-primary)] font-sans">
                        {index + 1}. {c.name}
                      </h4>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                          Max: <strong className="text-[var(--color-text-primary)]">{c.maxMarks}m</strong>
                        </span>
                        <span className="text-[10px] font-mono text-[var(--color-text-muted)]">•</span>
                        <span className="text-[10px] font-mono text-[#3B82F6]">
                          AI Suggestion: <strong>{c.aiSuggestedMarks}m</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="font-mono text-sm font-bold text-[#10B981] tabular-nums">
                        {c.awardedMarks} / {c.maxMarks}
                      </span>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          isOverridden
                            ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                            : isAdjusted
                            ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
                            : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                  </div>

                  {/* AI Reasoning Box */}
                  <div className="p-2.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[11px] font-mono text-[var(--color-text-secondary)] flex items-start space-x-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#3B82F6] shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{c.aiReasoning}</p>
                  </div>

                  {/* Controls: Stepper and Action Group */}
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--color-border)]/60 gap-2 flex-wrap">
                    {/* Stepper counter */}
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleCriterionAction(c.id, 'adjust_down')}
                        className="h-6 w-6 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono font-bold text-[var(--color-text-primary)] flex items-center justify-center transition-colors"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        max={c.maxMarks}
                        value={c.awardedMarks}
                        onChange={(e) => handleManualMarkChange(c.id, parseInt(e.target.value, 10) || 0)}
                        className="w-12 h-6 text-center text-xs font-mono font-bold bg-[var(--color-canvas)] border border-[var(--color-border)] rounded text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                      />
                      <button
                        onClick={() => handleCriterionAction(c.id, 'adjust_up')}
                        className="h-6 w-6 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono font-bold text-[var(--color-text-primary)] flex items-center justify-center transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Action buttons: Accept / Adjust / Override */}
                    <div className="flex items-center space-x-1.5">
                      <button
                        data-testid={`accept-btn-${c.id}`}
                        onClick={() => handleCriterionAction(c.id, 'accept')}
                        className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors border ${
                          isAccepted
                            ? 'bg-[#10B981] text-black border-transparent font-bold'
                            : 'bg-[var(--color-canvas)] border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[#10B981]/50'
                        }`}
                      >
                        Accept ({c.aiSuggestedMarks})
                      </button>

                      <button
                        data-testid={`adjust-btn-${c.id}`}
                        onClick={() => handleCriterionAction(c.id, 'adjust_up')}
                        className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors border ${
                          isAdjusted
                            ? 'bg-[#3B82F6] text-black border-transparent font-bold'
                            : 'bg-[var(--color-canvas)] border-[var(--color-border)] text-[#3B82F6] hover:border-[#3B82F6]/50'
                        }`}
                      >
                        Adjust (+1)
                      </button>

                      <button
                        data-testid={`override-btn-${c.id}`}
                        onClick={() => handleCriterionAction(c.id, 'override_max')}
                        className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors border ${
                          isOverridden
                            ? 'bg-[#F59E0B] text-black border-transparent font-bold'
                            : 'bg-[var(--color-canvas)] border-[var(--color-border)] text-[#F59E0B] hover:border-[#F59E0B]/50'
                        }`}
                      >
                        Override ({c.maxMarks})
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Bottom Bar / Finalize Grade */}
          <div className="pt-3 border-t border-[var(--color-border)] space-y-3 shrink-0">
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-1">
                <label className="text-[var(--color-text-secondary)]">Overall Faculty Evaluation Feedback:</label>
                <span className="text-[10px] text-[var(--color-text-muted)]">Sent to student portal</span>
              </div>
              <textarea
                data-testid="evaluator-feedback-textarea"
                value={overallFeedback}
                onChange={(e) => setOverallFeedback(e.target.value)}
                rows={2}
                placeholder="Enter feedback for student submission..."
                className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] transition-colors"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm font-bold text-[#10B981] tabular-nums">
                  Total: {totalAwarded} / {totalMax} Marks
                </span>
                <span className="text-xs font-mono text-[var(--color-text-secondary)]">
                  ({percentage}%)
                </span>
              </div>

              <button
                data-testid="finalize-grade-btn"
                onClick={handleFinalizeGrade}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-mono font-bold transition-all flex items-center space-x-2 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black border-r-transparent" />
                    <span>Posting Grade...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Finalize &amp; Post Grade</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
