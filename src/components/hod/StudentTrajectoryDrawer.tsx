import React, { useState, useEffect } from 'react';
import {
  X,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User,
  Clock,
  Sparkles,
  BookOpen,
  Send,
  Loader2,
  FileText,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import type { StudentRiskProfile } from '../../types';

interface StudentTrajectoryDrawerProps {
  student: StudentRiskProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onLogIntervention: (payload: {
    studentId: string;
    actionTaken: string;
    notes: string;
    studentName?: string;
  }) => Promise<boolean>;
}

export function StudentTrajectoryDrawer({
  student,
  isOpen,
  onClose,
  onLogIntervention,
}: StudentTrajectoryDrawerProps) {
  // Form state
  const [actionTaken, setActionTaken] = useState<string>(
    'Early Warning Attendance Counseling & Recovery Pack Assignment'
  );
  const [customAction, setCustomAction] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset form when active student changes
  useEffect(() => {
    if (student) {
      setActionTaken('Early Warning Attendance Counseling & Recovery Pack Assignment');
      setCustomAction('');
      setNotes('');
      setSuccessMessage(null);
    }
  }, [student?.studentId]);

  if (!isOpen || !student) return null;

  // Calculate needed classes for 75%
  const isCondonation = student.aggregateAttendance < 75.0;
  const classesNeeded = isCondonation
    ? Math.max(1, Math.ceil((75.0 * 29 - 100 * (student.aggregateAttendance * 0.29)) / 25))
    : 0;

  // Realistic 14-day lecture history fixtures
  const attendanceSlopeHistory = [
    { date: 'Nov 02', course: 'CS501', status: 'PRESENT' },
    { date: 'Nov 03', course: 'CS502', status: 'PRESENT' },
    { date: 'Nov 04', course: 'CS503', status: 'PRESENT' },
    { date: 'Nov 05', course: 'CS501', status: student.aggregateAttendance < 75 ? 'ABSENT' : 'PRESENT' },
    { date: 'Nov 06', course: 'CS504', status: 'PRESENT' },
    { date: 'Nov 08', course: 'CS501', status: student.aggregateAttendance < 75 ? 'ABSENT' : 'PRESENT' },
    { date: 'Nov 09', course: 'CS502', status: 'PRESENT' },
    { date: 'Nov 10', course: 'CS503', status: student.aggregateAttendance < 65 ? 'ABSENT' : 'PRESENT' },
    { date: 'Nov 11', course: 'CS505', status: 'PRESENT' },
    { date: 'Nov 12', course: 'CS501', status: student.aggregateAttendance < 75 ? 'ABSENT' : 'PRESENT' },
    { date: 'Nov 13', course: 'CS504', status: 'PRESENT' },
    { date: 'Nov 14', course: 'CS501', status: student.aggregateAttendance < 75 ? 'ABSENT' : 'PRESENT' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAction = actionTaken === 'CUSTOM' ? customAction.trim() : actionTaken;
    if (!finalAction) return;

    setIsSubmitting(true);
    setSuccessMessage(null);

    const ok = await onLogIntervention({
      studentId: student.studentId,
      studentName: student.fullName,
      actionTaken: finalAction,
      notes: notes.trim() || 'Student counseled regarding attendance trajectory and academic remedial pacer.',
    });

    setIsSubmitting(false);
    if (ok) {
      setSuccessMessage(`Intervention successfully logged for ${student.fullName}.`);
      setNotes('');
      setCustomAction('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden animate-fade-in"
      data-testid="trajectory-drawer-root"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/70 bg-[var(--color-surface-primary)] transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <aside
          data-testid="trajectory-drawer"
          className="w-screen max-w-2xl bg-[var(--color-surface-primary)] border-l border-[var(--color-border)] shadow-2xl flex flex-col justify-between overflow-y-auto"
        >
          {/* Header */}
          <div>
            <div className="p-6 border-b border-[var(--color-border)] flex items-start justify-between bg-[var(--color-surface-secondary)]/30">
              <div className="flex items-start space-x-3.5">
                <div className="h-12 w-12 rounded-2xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6] font-bold font-mono text-base shadow-inner shrink-0">
                  {student.fullName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-lg font-bold text-[var(--color-text-primary)] font-mono">
                      {student.fullName}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        student.riskTier === 'HIGH'
                          ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                          : student.riskTier === 'MEDIUM'
                          ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                          : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                      }`}
                    >
                      {student.riskTier} RISK • {student.compositeRiskScore.toFixed(1)}/100
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
                    {student.enrollmentId} • {student.department} • Sem {student.semester} (Sec {student.section})
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)] transition-colors"
                aria-label="Close Trajectory Drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Success alert banner */}
            {successMessage && (
              <div
                data-testid="intervention-success-banner"
                className="m-6 mb-0 p-3.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-mono text-[#10B981] flex items-center space-x-2 animate-fade-in"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="font-semibold">{successMessage}</span>
              </div>
            )}

            {/* Drawer Body */}
            <div className="p-6 space-y-6">
              {/* Section 1: 14-Day Attendance Slope & Trajectory Analysis */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-primary)] flex items-center space-x-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#3B82F6]" />
                    <span>14-Day Attendance Velocity &amp; Slope</span>
                  </span>
                  <span
                    className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded font-mono text-xs font-bold ${
                      student.attendanceVelocity < 0
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                        : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                    }`}
                  >
                    {student.attendanceVelocity < 0 ? (
                      <TrendingDown className="h-3 w-3" />
                    ) : (
                      <TrendingUp className="h-3 w-3" />
                    )}
                    <span>
                      {student.attendanceVelocity > 0 ? '+' : ''}
                      {student.attendanceVelocity.toFixed(1)}% (14 Days)
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono">
                    <span className="text-[10px] text-[var(--color-text-secondary)] block uppercase">
                      Current Aggregate
                    </span>
                    <span
                      className={`text-lg font-bold tabular-nums ${
                        isCondonation ? 'text-[#EF4444]' : 'text-[#10B981]'
                      }`}
                    >
                      {student.aggregateAttendance.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] block mt-0.5">
                      {isCondonation ? 'CONDONATION ZONE' : 'SAFE (>=75%)'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono">
                    <span className="text-[10px] text-[var(--color-text-secondary)] block uppercase">
                      Target AICTE
                    </span>
                    <span className="text-lg font-bold text-[var(--color-text-primary)] tabular-nums">
                      75.0%
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] block mt-0.5">
                      Statutory Minimum
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono">
                    <span className="text-[10px] text-[var(--color-text-secondary)] block uppercase">
                      Classes to Safe
                    </span>
                    <span
                      className={`text-lg font-bold tabular-nums ${
                        classesNeeded > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'
                      }`}
                    >
                      {classesNeeded > 0 ? `+${classesNeeded} Classes` : '0 (Safe)'}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] block mt-0.5">
                      Consecutive Required
                    </span>
                  </div>
                </div>

                {/* 14-Day Attendance Session Grid */}
                <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[var(--color-text-secondary)]">Recent Session Pacing</span>
                    <span className="text-[10px] text-[var(--color-text-secondary)]">
                      Green: Present • Red: Absent
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {attendanceSlopeHistory.map((sess, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded-lg border text-center font-mono ${
                          sess.status === 'PRESENT'
                            ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                            : 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]'
                        }`}
                      >
                        <div className="text-[10px] font-semibold">{sess.course}</div>
                        <div className="text-[9px] opacity-80">{sess.date}</div>
                        <div className="text-xs font-bold mt-0.5">
                          {sess.status === 'PRESENT' ? 'P' : 'A'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Section 2: Continuous Internal Evaluation (CIE) History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-primary)] flex items-center space-x-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>CIE Internal Marks &amp; Weak Concepts Diagnostic</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                    Avg CIE: {student.averageCIEPercentage.toFixed(1)}%
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3 font-mono text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
                      <span className="text-[10px] text-[var(--color-text-secondary)] block">Unit Test 1</span>
                      <span className="text-sm font-bold text-[var(--color-text-primary)]">12.0 / 20</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
                      <span className="text-[10px] text-[var(--color-text-secondary)] block">Unit Test 2</span>
                      <span className="text-sm font-bold text-[var(--color-text-primary)]">10.5 / 20</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
                      <span className="text-[10px] text-[var(--color-text-secondary)] block">Assignment</span>
                      <span className="text-sm font-bold text-[var(--color-text-primary)]">4.5 / 10</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
                      <span className="text-[10px] text-[var(--color-text-secondary)] block">Total Internal</span>
                      <span className="text-sm font-bold text-[#EF4444]">22.5 / 50</span>
                    </div>
                  </div>

                  {student.averageCIEPercentage < 50 && (
                    <div className="p-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-[11px] space-y-1">
                      <div className="font-bold flex items-center space-x-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Weak Concepts Trigger (&lt;25/50) in CS501:</span>
                      </div>
                      <p className="leading-relaxed pl-5">
                        • Backpropagation Through Time (BPTT) Jacobian calculation
                        <br />
                        • Vanishing &amp; Exploding Gradients in Recurrent Architectures
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Intervention History Timeline */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-primary)] flex items-center space-x-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Counseling &amp; Remediation History</span>
                  </span>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    {student.interventions.length} Recorded
                  </span>
                </div>

                {student.interventions.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[var(--color-surface-secondary)]/50 border border-dashed border-[var(--color-border)] text-center font-mono space-y-1">
                    <ShieldAlert className="h-6 w-6 text-[var(--color-text-secondary)] mx-auto opacity-40" />
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      No prior counseling sessions logged for this student.
                    </p>
                    <p className="text-[10px] text-[var(--color-text-secondary)]/70">
                      Use the intervention form below to log the first session.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {student.interventions.map((inv) => (
                      <div
                        key={inv.id}
                        className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 font-mono text-xs"
                      >
                        <div className="flex items-center justify-between border-b border-[var(--color-border)]/60 pb-2">
                          <span className="font-bold text-[#3B82F6]">{inv.actionTaken}</span>
                          <span className="text-[10px] text-[var(--color-text-secondary)]">
                            {inv.date}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--color-text-primary)] leading-relaxed">
                          {inv.notes}
                        </p>
                        <div className="text-[10px] text-[var(--color-text-secondary)] flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>Logged by: {inv.loggedBy}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 4: Functional [Log Counseling Session] Form */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-secondary)]/70 border border-[var(--color-border)] space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
                      Log Counseling Session
                    </h3>
                    <p className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                      Record academic counseling intervention for institutional audit &amp; mentoring
                    </p>
                  </div>
                </div>

                <form
                  data-testid="counseling-intervention-form"
                  onSubmit={handleSubmit}
                  className="space-y-3.5"
                >
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono font-semibold text-[var(--color-text-secondary)] block">
                      Action Taken / Remedial Plan
                    </label>
                    <select
                      data-testid="intervention-action-select"
                      value={actionTaken}
                      onChange={(e) => setActionTaken(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                    >
                      <option value="Early Warning Attendance Counseling & Recovery Pack Assignment">
                        Early Warning Attendance Counseling &amp; Recovery Pack Assignment
                      </option>
                      <option value="Bi-Weekly Mentorship & Lab Remediation Assigned">
                        Bi-Weekly Mentorship &amp; Lab Remediation Assigned
                      </option>
                      <option value="Parent-Guardian Academic Notification Dispatched">
                        Parent-Guardian Academic Notification Dispatched
                      </option>
                      <option value="Peer Tutor Assignment & Remedial Test Schedule">
                        Peer Tutor Assignment &amp; Remedial Test Schedule
                      </option>
                      <option value="Dean of Academic Affairs Formal Review">
                        Dean of Academic Affairs Formal Review
                      </option>
                      <option value="CUSTOM">Custom Counseling Action...</option>
                    </select>

                    {actionTaken === 'CUSTOM' && (
                      <input
                        type="text"
                        placeholder="Enter specific counseling action..."
                        value={customAction}
                        onChange={(e) => setCustomAction(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] mt-1.5"
                        required
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono font-semibold text-[var(--color-text-secondary)] block">
                      Counseling Notes &amp; Agreed Commitments
                    </label>
                    <textarea
                      data-testid="intervention-notes-input"
                      name="notes"
                      rows={3}
                      placeholder="Detail student interaction, root causes identified, and target attendance commitments..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] resize-none"
                    />
                  </div>

                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                      Logged to SQLite interventions audit table
                    </span>

                    <button
                      type="submit"
                      data-testid="log-counseling-btn"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono text-xs font-bold transition-all shadow-sm flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Logging Session...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          <span>Log Counseling Session</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/30 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono text-[var(--color-text-primary)] transition-colors"
            >
              Close Trajectory Drawer
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
