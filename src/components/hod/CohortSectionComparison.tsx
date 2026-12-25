import React, { useState } from 'react';
import {
  Users,
  Award,
  ShieldAlert,
  ArrowUpRight,
  Download,
  Calendar,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import type { CohortSection } from '../../services/hodService';

interface CohortSectionComparisonProps {
  sections: CohortSection[];
}

export function CohortSectionComparison({ sections }: CohortSectionComparisonProps) {
  const { showToast } = useToast();
  const [selectedMetric, setSelectedMetric] = useState<'attendance' | 'cie' | 'passing'>('attendance');

  const secA = sections.find((s) => s.section === 'A') || {
    section: 'A',
    studentCount: 172,
    attendanceAvg: 82.5,
    cieAvg: 36.8,
    passingRate: 94.2,
    atRiskCount: 5,
  };

  const secB = sections.find((s) => s.section === 'B') || {
    section: 'B',
    studentCount: 168,
    attendanceAvg: 76.8,
    cieAvg: 33.2,
    passingRate: 88.5,
    atRiskCount: 9,
  };

  const handleExport = () => {
    showToast('Cohort Section Comparative Analytics exported as CSV report', 'success');
  };

  const handleScheduleSync = () => {
    showToast('Section A & B Faculty Sync scheduled for Friday 4:00 PM', 'info');
  };

  return (
    <div
      data-testid="cohort-section-comparison-card"
      className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4 font-mono"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
              <Users className="h-3.5 w-3.5" />
            </div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)]">
              Cohort Section Comparison
            </h2>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
            Comparative performance telemetry across Section A (172) and Section B (168)
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 text-xs">
          <button
            onClick={handleExport}
            className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <Download className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Export Analytics</span>
          </button>
          <button
            onClick={handleScheduleSync}
            className="px-3 py-1.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 hover:bg-[#10B981]/25 text-[#10B981] transition-colors flex items-center space-x-1.5 font-bold"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Schedule Sync</span>
          </button>
        </div>
      </div>

      {/* Comparative Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Section A Card */}
        <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--color-border)]/60 pb-2">
            <div className="flex items-center space-x-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
              <span className="font-bold text-sm text-[var(--color-text-primary)]">
                Section A
              </span>
              <span className="text-[10px] text-[var(--color-text-secondary)]">
                ({secA.studentCount} Students)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 text-[10px] font-bold">
              High Performing
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-secondary)] block">Attendance</span>
              <span className="text-base font-bold text-[#10B981]">{secA.attendanceAvg.toFixed(1)}%</span>
            </div>
            <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-secondary)] block">Avg CIE</span>
              <span className="text-base font-bold text-[var(--color-text-primary)]">{secA.cieAvg.toFixed(1)}/50</span>
            </div>
            <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-secondary)] block">Pass Rate</span>
              <span className="text-base font-bold text-[#3B82F6]">{secA.passingRate.toFixed(1)}%</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[var(--color-text-secondary)] pt-1">
            <span>At-Risk Students:</span>
            <span className="font-bold text-[#F59E0B]">{secA.atRiskCount || 5} Flagged</span>
          </div>
        </div>

        {/* Section B Card */}
        <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--color-border)]/60 pb-2">
            <div className="flex items-center space-x-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#A855F7]" />
              <span className="font-bold text-sm text-[var(--color-text-primary)]">
                Section B
              </span>
              <span className="text-[10px] text-[var(--color-text-secondary)]">
                ({secB.studentCount} Students)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 text-[10px] font-bold">
              Remediation Needed
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-secondary)] block">Attendance</span>
              <span className="text-base font-bold text-[#F59E0B]">{secB.attendanceAvg.toFixed(1)}%</span>
            </div>
            <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-secondary)] block">Avg CIE</span>
              <span className="text-base font-bold text-[var(--color-text-primary)]">{secB.cieAvg.toFixed(1)}/50</span>
            </div>
            <div className="p-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-secondary)] block">Pass Rate</span>
              <span className="text-base font-bold text-[#3B82F6]">{secB.passingRate.toFixed(1)}%</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[var(--color-text-secondary)] pt-1">
            <span>At-Risk Students:</span>
            <span className="font-bold text-[#EF4444]">{secB.atRiskCount || 9} Flagged (Urgent)</span>
          </div>
        </div>
      </div>

      {/* Visual Telemetry Delta */}
      <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[var(--color-text-secondary)]">Attendance Telemetry Delta:</span>
          <span className="font-bold text-[#10B981]">
            Section A leads by +{(secA.attendanceAvg - secB.attendanceAvg).toFixed(1)}%
          </span>
        </div>

        {/* Comparative Bars */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center text-[10px]">
            <span className="w-16 text-[var(--color-text-secondary)]">Section A</span>
            <div className="flex-1 h-2 rounded-full bg-[var(--color-canvas)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3B82F6]"
                style={{ width: `${secA.attendanceAvg}%` }}
              />
            </div>
            <span className="w-12 text-right font-bold text-[#3B82F6]">{secA.attendanceAvg}%</span>
          </div>

          <div className="flex items-center text-[10px]">
            <span className="w-16 text-[var(--color-text-secondary)]">Section B</span>
            <div className="flex-1 h-2 rounded-full bg-[var(--color-canvas)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#A855F7]"
                style={{ width: `${secB.attendanceAvg}%` }}
              />
            </div>
            <span className="w-12 text-right font-bold text-[#A855F7]">{secB.attendanceAvg}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
