import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  FileText,
  Info,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StudentService } from '../../services/studentService';
import { RecoveryPackModal } from '../../components/student/RecoveryPackModal';
import { useToast } from '../../context/ToastContext';
import type { SubjectAttendanceSummary, RecoveryStudyPack } from '../../types';

interface StudentAttendanceProps {
  onOpenRecoveryPack?: (courseId: string) => void;
}

export function StudentAttendance({ onOpenRecoveryPack }: StudentAttendanceProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState<SubjectAttendanceSummary[]>([]);
  const [aggregatePct, setAggregatePct] = useState<number>(78.4);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Recovery Pack Modal
  const [activeRecoveryPack, setActiveRecoveryPack] = useState<RecoveryStudyPack | null>(null);
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    async function loadAttendance() {
      try {
        const res = await StudentService.getAttendance();
        if (mounted) {
          setSubjects(res.subjects || []);
          setAggregatePct(res.aggregate || 78.4);
        }
      } catch (e) {
        console.error('Failed to load attendance:', e);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadAttendance();
    return () => {
      mounted = false;
    };
  }, []);

  const handleLaunchRecovery = async (courseId: string) => {
    setIsGenerating(true);
    setIsRecoveryModalOpen(true);
    showToast(`Generating course catch-up notes for ${courseId}`, 'info');

    try {
      const pack = await StudentService.generateRecoveryPack(courseId, 'ATTENDANCE_SHORTAGE');
      setActiveRecoveryPack(pack);
      showToast('Course catch-up pack prepared from syllabus', 'success');
    } catch {
      const fallback = await StudentService.getRecoveryPack(courseId);
      setActiveRecoveryPack(fallback);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMedicalLeaveRequest = () => {
    showToast('Medical leave exemption desk opened. Attach physician certificate for HOD verification.', 'info');
  };

  const totalConducted = subjects.reduce((sum, s) => sum + s.conductedLectures, 0);
  const totalAttended = subjects.reduce((sum, s) => sum + s.attendedLectures, 0);
  const isEligible = aggregatePct >= 75.0;
  const marginPct = Math.abs(aggregatePct - 75.0).toFixed(1);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* 1. Header Banner & Dominant Focal Point: Statutory AICTE 75.0% Health Bar */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Attendance Records &amp; Course Breakdown
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Student: {user?.fullName || 'Aryan Sharma'} ({user?.enrollmentId || '25ENG3CAI1025'}) • Semester V • AICTE 75.0% Requirement
          </p>
        </div>

        {/* Single Primary Action Button */}
        <button
          onClick={handleMedicalLeaveRequest}
          className="h-10 px-4 rounded-md font-sans text-sm font-medium text-white bg-[#3B82F6] hover:bg-[#2563EB] border border-[#2563EB]/30 shadow-sm transition-colors flex items-center space-x-2 shrink-0 self-start md:self-auto"
        >
          <FileText className="h-4 w-4" />
          <span>Submit Medical Leave Request</span>
        </button>
      </div>

      {/* 2. Dominant Focal Point: Mathematical Margin Health Card */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              Statutory 75% Clearance Status
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Minimum aggregate requirement across all credited laboratory and theory sessions
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span
              className={`px-2.5 py-1 rounded-sm text-xs font-mono font-medium border ${
                isEligible
                  ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30'
                  : 'bg-[#F43F5E]/10 text-[#F43F5E] border-[#F43F5E]/30'
              }`}
            >
              {isEligible ? 'Good Standing' : 'Below 75.0%'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-1">
          <div className="md:col-span-4 space-y-1">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums">
                {aggregatePct.toFixed(1)}%
              </span>
              <span className={`text-xs font-mono ${isEligible ? 'text-[#10B981]' : 'text-[#F43F5E]'}`}>
                {isEligible ? `+${marginPct}% margin` : `-${marginPct}% deficit`}
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              {totalAttended} attended of {totalConducted} conducted lectures
            </p>
          </div>

          <div className="md:col-span-8 space-y-2">
            <div className="h-3 w-full rounded-md bg-[var(--color-surface-secondary)] overflow-hidden relative">
              <div
                className={`h-full rounded-md transition-all duration-300 ${
                  aggregatePct >= 75
                    ? 'bg-[#10B981]'
                    : aggregatePct >= 65
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#F43F5E]'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, aggregatePct))}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[var(--color-text-muted)] opacity-70"
                style={{ left: '75%' }}
                title="AICTE 75.0% Statutory Floor"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)] font-mono">
              <span>0%</span>
              <span className="font-semibold text-[var(--color-text-primary)]">75.0% Mandatory Cutoff</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Course Breakdown Table */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
              Course-Wise Lecture Ledger
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Exact class counts, current percentages, and safe attendance margins
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--color-text-secondary)]">
            {subjects.length} Enrolled Courses
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-3 px-3 font-medium">Course Code</th>
                <th className="py-3 px-3 font-medium">Course Title</th>
                <th className="py-3 px-3 font-medium">Attended</th>
                <th className="py-3 px-3 font-medium">Percentage</th>
                <th className="py-3 px-3 font-medium">Standing</th>
                <th className="py-3 px-3 font-medium">Requirement / Margin</th>
                <th className="py-3 px-3 text-right font-medium">Catch-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {subjects.map((sub) => {
                const isShortage = sub.status !== 'SAFE';

                return (
                  <tr
                    key={sub.courseId}
                    className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors"
                  >
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded-sm bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[#3B82F6] font-semibold">
                        {sub.courseCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-sans text-xs font-medium text-[var(--color-text-primary)]">
                      {sub.courseTitle}
                    </td>
                    <td className="py-3.5 px-3 tabular-nums text-[var(--color-text-primary)]">
                      {sub.attendedLectures} / {sub.conductedLectures}
                    </td>
                    <td className="py-3.5 px-3 tabular-nums font-bold">
                      <span
                        className={
                          sub.status === 'SAFE'
                            ? 'text-[#10B981]'
                            : sub.status === 'CONDONATION_ZONE'
                            ? 'text-[#F59E0B]'
                            : 'text-[#F43F5E]'
                        }
                      >
                        {sub.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-sm text-[11px] font-medium border ${
                          sub.status === 'SAFE'
                            ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30'
                            : sub.status === 'CONDONATION_ZONE'
                            ? 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'
                            : 'bg-[#F43F5E]/10 text-[#F43F5E] border-[#F43F5E]/30'
                        }`}
                      >
                        {sub.status === 'CONDONATION_ZONE' ? 'CONDONATION' : sub.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 tabular-nums">
                      {isShortage ? (
                        <span className="text-[#F43F5E] font-medium">
                          +{sub.classesNeededFor75} needed for 75%
                        </span>
                      ) : (
                        <span className="text-[#10B981]">
                          Margin: {sub.safeToBunk} safe to miss
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      {isShortage ? (
                        <button
                          onClick={() => handleLaunchRecovery(sub.courseId || sub.courseCode)}
                          className="px-2.5 py-1 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium text-xs transition-colors shadow-sm inline-flex items-center space-x-1"
                        >
                          <span>Catch-Up Pack</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#10B981]">✓ Good</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* AICTE Policy Explainer Card */}
        <div className="p-4 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs">
          <div className="flex items-center space-x-2 text-[#3B82F6] font-semibold">
            <Info className="h-4 w-4" />
            <span>AICTE Statutory Regulations (Section 13.2)</span>
          </div>
          <ul className="text-xs text-[var(--color-text-secondary)] space-y-1 list-disc list-inside">
            <li><strong className="text-[var(--color-text-primary)]">&ge; 75.0% Attendance:</strong> Full eligibility for semester end examinations.</li>
            <li><strong className="text-[var(--color-text-primary)]">65.0% to 74.9% Attendance:</strong> Condonation zone. Subject to medical/institutional review.</li>
            <li><strong className="text-[var(--color-text-primary)]">&lt; 65.0% Attendance:</strong> Detained status. Coursework repetition required next academic cycle.</li>
          </ul>
        </div>
      </div>

      {/* Recovery Pack Modal */}
      <RecoveryPackModal
        isOpen={isRecoveryModalOpen}
        pack={activeRecoveryPack}
        isLoading={isGenerating}
        onClose={() => setIsRecoveryModalOpen(false)}
      />
    </div>
  );
}
