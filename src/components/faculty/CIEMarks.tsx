import React, { useState, useEffect, useMemo } from 'react';
import {
  Sliders,
  Check,
  RotateCcw,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Award,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { FacultyService, type FacultyRosterStudent, type CIEBatchRecord } from '../../services/facultyService';
import type { Course } from '../../types';

interface CIEMarksProps {
  course: Course;
  roster: FacultyRosterStudent[];
  isLoadingRoster: boolean;
  onMarksUpdated?: () => void;
}

interface StudentMarksState {
  unitTest1: number;
  unitTest2: number;
  assignmentScore: number;
}

export function CIEMarks({
  course,
  roster,
  isLoadingRoster,
  onMarksUpdated,
}: CIEMarksProps) {
  const { showToast } = useToast();

  const [marksMap, setMarksMap] = useState<Record<string, StudentMarksState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitMessage, setLastSubmitMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Track course ID to avoid wiping submit message on roster re-fetch
  const lastCourseIdRef = React.useRef(course.id);

  // Initialize marks from roster or sensible defaults
  useEffect(() => {
    if (roster && roster.length > 0) {
      if (lastCourseIdRef.current !== course.id || Object.keys(marksMap).length === 0) {
        const initialMap: Record<string, StudentMarksState> = {};
        roster.forEach((s) => {
          // Derive approximate components from cieScore (or default)
          const total = s.cieScore || 20;
          let ut1 = Math.min(20, Math.round(total * 0.4));
          let ut2 = Math.min(20, Math.round(total * 0.4));
          let assign = Math.min(10, Math.max(0, Math.round(total - ut1 - ut2)));

          // If Aryan Sharma, seeded at 22.5/50 (weak CIE candidate)
          if (s.enrollmentId === '25ENG3CAI1025') {
            ut1 = 9;
            ut2 = 8.5;
            assign = 5;
          }

          initialMap[s.id] = {
            unitTest1: ut1,
            unitTest2: ut2,
            assignmentScore: assign,
          };
        });
        setMarksMap(initialMap);
        lastCourseIdRef.current = course.id;
      }
    }
  }, [roster, course.id]);

  const handleMarkChange = (
    studentId: string,
    field: keyof StudentMarksState,
    value: string
  ) => {
    const num = parseFloat(value) || 0;
    setMarksMap((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { unitTest1: 0, unitTest2: 0, assignmentScore: 0 }),
        [field]: num,
      },
    }));
  };

  // Quick Action: Auto-fill Passing Marks for all
  const handleAutoFillPassing = () => {
    const updated: Record<string, StudentMarksState> = {};
    roster.forEach((s) => {
      updated[s.id] = {
        unitTest1: 15,
        unitTest2: 16,
        assignmentScore: 8,
      };
    });
    setMarksMap(updated);
    showToast('Auto-filled passing baseline (39/50) for all students', 'info');
  };

  // Validation: Check if any marks violate limits
  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    roster.forEach((s) => {
      const m = marksMap[s.id];
      if (!m) return;
      if (m.unitTest1 < 0 || m.unitTest1 > 20) {
        errors.push(`${s.fullName}: Unit Test 1 mark (${m.unitTest1}) must be between 0 and 20.`);
      }
      if (m.unitTest2 < 0 || m.unitTest2 > 20) {
        errors.push(`${s.fullName}: Unit Test 2 mark (${m.unitTest2}) must be between 0 and 20.`);
      }
      if (m.assignmentScore < 0 || m.assignmentScore > 10) {
        errors.push(`${s.fullName}: Assignment mark (${m.assignmentScore}) must be between 0 and 10.`);
      }
    });
    return errors;
  }, [roster, marksMap]);

  // Aggregate metrics
  const summary = useMemo(() => {
    let weakCount = 0;
    let safeCount = 0;
    let totalScoreSum = 0;

    roster.forEach((s) => {
      const m = marksMap[s.id] || { unitTest1: 0, unitTest2: 0, assignmentScore: 0 };
      const tot = m.unitTest1 + m.unitTest2 + m.assignmentScore;
      totalScoreSum += tot;
      if (tot < 25) weakCount++;
      else safeCount++;
    });

    const avgScore = roster.length > 0 ? (totalScoreSum / roster.length).toFixed(1) : '0';

    return {
      weakCount,
      safeCount,
      avgScore,
    };
  }, [roster, marksMap]);

  // Batch Submit CIE Marks
  const handleSubmitBatch = async () => {
    if (validationErrors.length > 0) {
      setErrorMessage(validationErrors[0]);
      showToast(validationErrors[0], 'error');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setLastSubmitMessage(null);

    const records: CIEBatchRecord[] = roster.map((s) => {
      const m = marksMap[s.id] || { unitTest1: 0, unitTest2: 0, assignmentScore: 0 };
      return {
        studentId: s.id,
        unitTest1: m.unitTest1,
        unitTest2: m.unitTest2,
        assignmentScore: m.assignmentScore,
      };
    });

    try {
      const res = await FacultyService.submitCIEBatch(course.id, records);
      setLastSubmitMessage(
        `CIE internal marks successfully posted to database for ${res.updatedCount} students. Average internal score: ${summary.avgScore}/50.`
      );
      showToast('CIE internal marks successfully saved', 'success');
      if (onMarksUpdated) {
        onMarksUpdated();
      }
    } catch (err: any) {
      const msg = err.message || 'Failed to update CIE marks';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header bar: Title & KPI Ribbon */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--color-border)]">
        <div>
          <div className="flex items-center space-x-2">
            <Sliders className="h-4 w-4 text-[#3B82F6]" />
            <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
              Continuous Internal Evaluation (CIE) Register
            </h3>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981]">
              Max: 50 Marks
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
            Inline unit tests (UT1: 20m, UT2: 20m) &amp; assignment marks (10m) with live Recovery Pack alerts
          </p>
        </div>

        <button
          onClick={handleAutoFillPassing}
          className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[#3B82F6]/40 transition-colors flex items-center space-x-1.5"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
          <span>Auto-fill Benchmark</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Class Average</span>
          <p className="text-lg font-bold font-mono text-[var(--color-text-primary)] tabular-nums mt-1">
            {summary.avgScore} <span className="text-xs font-normal text-[var(--color-text-secondary)]">/ 50</span>
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Safe (&gt;=25m)</span>
          <p className="text-lg font-bold font-mono text-[#10B981] tabular-nums mt-1">
            {summary.safeCount}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Weak (&lt;25m)</span>
          <p className="text-lg font-bold font-mono text-[#EF4444] tabular-nums mt-1">
            {summary.weakCount} <span className="text-[10px] font-normal text-[#EF4444]">(At-Risk)</span>
          </p>
        </div>
      </div>

      {/* Success / Error Notification Strips */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-start space-x-2.5 text-xs font-mono text-[#EF4444] animate-fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Marks Bound Limit Violation</p>
            <p className="text-[11px] opacity-90 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {lastSubmitMessage && (
        <div className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-start space-x-2.5 text-xs font-mono text-[#10B981] animate-fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">CIE Ledger Successfully Persisted</p>
            <p className="text-[11px] opacity-90 mt-0.5">{lastSubmitMessage}</p>
          </div>
        </div>
      )}

      {/* Editable CIE Table */}
      <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-[var(--color-surface-secondary)] border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-2.5 px-3">Student Name &amp; ID</th>
                <th className="py-2.5 px-3">Unit Test 1 (/20)</th>
                <th className="py-2.5 px-3">Unit Test 2 (/20)</th>
                <th className="py-2.5 px-3">Assignment (/10)</th>
                <th className="py-2.5 px-3">Total Internal (/50)</th>
                <th className="py-2.5 px-3 text-right">CIE Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {isLoadingRoster ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--color-text-secondary)]">
                    <Loader2 className="h-5 w-5 text-[#3B82F6] animate-spin inline mr-2" />
                    Loading CIE internal marks...
                  </td>
                </tr>
              ) : roster.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--color-text-muted)]">
                    No enrolled students found.
                  </td>
                </tr>
              ) : (
                roster.map((student) => {
                  const m = marksMap[student.id] || { unitTest1: 0, unitTest2: 0, assignmentScore: 0 };
                  const total = m.unitTest1 + m.unitTest2 + m.assignmentScore;
                  const isWeak = total < 25;
                  const ut1Invalid = m.unitTest1 < 0 || m.unitTest1 > 20;
                  const ut2Invalid = m.unitTest2 < 0 || m.unitTest2 > 20;
                  const assignInvalid = m.assignmentScore < 0 || m.assignmentScore > 10;

                  return (
                    <tr
                      key={student.id}
                      className={`hover:bg-[var(--color-surface-hover)] transition-colors ${
                        isWeak ? 'bg-[#EF4444]/5' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="h-7 w-7 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-center font-bold text-[10px] text-[var(--color-text-primary)] shrink-0">
                            {student.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--color-text-primary)] font-sans">
                              {student.fullName}
                            </p>
                            <p className="text-[10px] text-[#3B82F6] tabular-nums">
                              {student.enrollmentId}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* UT 1 Input */}
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={m.unitTest1}
                          onChange={(e) => handleMarkChange(student.id, 'unitTest1', e.target.value)}
                          className={`w-16 px-2 py-1 rounded-lg text-xs font-mono font-bold text-center tabular-nums bg-[var(--color-canvas)] border focus:outline-none ${
                            ut1Invalid
                              ? 'border-[#EF4444] text-[#EF4444]'
                              : 'border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981]'
                          }`}
                        />
                      </td>

                      {/* UT 2 Input */}
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={m.unitTest2}
                          onChange={(e) => handleMarkChange(student.id, 'unitTest2', e.target.value)}
                          className={`w-16 px-2 py-1 rounded-lg text-xs font-mono font-bold text-center tabular-nums bg-[var(--color-canvas)] border focus:outline-none ${
                            ut2Invalid
                              ? 'border-[#EF4444] text-[#EF4444]'
                              : 'border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981]'
                          }`}
                        />
                      </td>

                      {/* Assignment Input */}
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="10"
                          value={m.assignmentScore}
                          onChange={(e) => handleMarkChange(student.id, 'assignmentScore', e.target.value)}
                          className={`w-16 px-2 py-1 rounded-lg text-xs font-mono font-bold text-center tabular-nums bg-[var(--color-canvas)] border focus:outline-none ${
                            assignInvalid
                              ? 'border-[#EF4444] text-[#EF4444]'
                              : 'border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981]'
                          }`}
                        />
                      </td>

                      {/* Total Score */}
                      <td className="py-3 px-3">
                        <span
                          className={`font-bold tabular-nums text-sm ${
                            isWeak ? 'text-[#EF4444]' : 'text-[#10B981]'
                          }`}
                        >
                          {total} <span className="text-xs font-normal text-[var(--color-text-secondary)]">/ 50</span>
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center space-x-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                              isWeak
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                                : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                            }`}
                          >
                            {isWeak ? 'WEAK (<25)' : 'SAFE'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
        <p className="text-xs font-mono text-[var(--color-text-secondary)]">
          AICTE Passing Floor: 25 / 50 marks. Students under 25 are queued for targeted Recovery Packs.
        </p>

        <button
          onClick={handleSubmitBatch}
          disabled={isSubmitting || validationErrors.length > 0 || roster.length === 0}
          className="px-5 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black text-xs font-mono font-bold transition-colors flex items-center space-x-2 disabled:opacity-50 shadow-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving CIE Marks...</span>
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              <span>Save &amp; Post CIE Marks</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
