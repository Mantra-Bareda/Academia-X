import React from 'react';
import { AlertTriangle, Sparkles, ArrowRight } from 'lucide-react';
import type { SubjectAttendanceSummary } from '../../types';

interface ShortageBannerProps {
  shortageSubjects: SubjectAttendanceSummary[];
  onGenerateRecoveryPack: (courseId: string) => void;
  onViewAttendance?: () => void;
}

export function ShortageBanner({
  shortageSubjects,
  onGenerateRecoveryPack,
  onViewAttendance,
}: ShortageBannerProps) {
  if (!shortageSubjects || shortageSubjects.length === 0) {
    return null;
  }

  const primaryShortage = shortageSubjects[0];

  return (
    <div
      id="shortage-alert-banner"
      className="p-4 rounded-2xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-fade-in"
    >
      <div className="flex items-start md:items-center space-x-3.5">
        <div className="p-2.5 rounded-xl bg-[#EF4444]/20 text-[#EF4444] shrink-0 mt-0.5 md:mt-0">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold font-mono text-[#EF4444] uppercase tracking-wider">
              AICTE Attendance Shortage Warning
            </span>
            <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-[#EF4444]/20 text-[#EF4444] font-semibold border border-[#EF4444]/30">
              {primaryShortage.status === 'DETAINED' ? 'Detention Risk' : 'Condonation Zone'}
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-primary)] leading-relaxed">
            Attendance in <strong className="font-mono text-[#3B82F6]">{primaryShortage.courseCode}</strong> ({primaryShortage.courseTitle}) is at{' '}
            <span className="font-mono font-bold text-[#EF4444] tabular-nums">
              {primaryShortage.percentage.toFixed(2)}%
            </span>{' '}
            ({primaryShortage.attendedLectures}/{primaryShortage.conductedLectures} lectures).{' '}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {primaryShortage.classesNeededFor75} consecutive lectures
            </span>{' '}
            needed to cross the mandatory 75.0% threshold.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 shrink-0">
        {onViewAttendance && (
          <button
            onClick={onViewAttendance}
            className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          id="generate-recovery-pack-btn"
          onClick={() => onGenerateRecoveryPack(primaryShortage.courseId || primaryShortage.courseCode)}
          className="px-4 py-2 rounded-xl bg-[#EF4444] hover:bg-[#EF4444]/90 text-white text-xs font-mono font-bold transition-all shadow-sm flex items-center space-x-1.5"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Launch Recovery Pack</span>
        </button>
      </div>
    </div>
  );
}
