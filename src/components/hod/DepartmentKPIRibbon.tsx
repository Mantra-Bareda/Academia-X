import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Users,
  Award,
  Layers,
  HelpCircle,
  AlertTriangle,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { DepartmentOverview } from '../../services/hodService';

interface DepartmentKPIRibbonProps {
  overview: DepartmentOverview;
  onFilterSection?: (section: string) => void;
  onSelectMetric?: (metricId: string) => void;
}

export function DepartmentKPIRibbon({
  overview,
  onFilterSection,
  onSelectMetric,
}: DepartmentKPIRibbonProps) {
  const isAttendanceSafe = overview.aggregateAttendance >= 75.0;

  return (
    <div className="space-y-4">
      {/* Top Department Banner */}
      <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3B82F6]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-mono text-[#10B981]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AICTE Compliant Pacing Engine</span>
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                Semester V • AY 2026-27
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] font-mono">
              {overview.department}
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono max-w-2xl leading-relaxed">
              Strategic telemetry, predictive at-risk radar &amp; closed-loop counseling hub. Monitoring {overview.totalStudents} enrolled students across 18 faculty workloads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-right font-mono">
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Active Cohort</span>
              <span className="text-sm font-bold text-[var(--color-text-primary)]">340 Students</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-right font-mono">
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Faculty Roster</span>
              <span className="text-sm font-bold text-[#3B82F6]">18 Faculty</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Metric Department KPI Ribbon (UI_SPEC.md Section 4.3) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Metric 1: Avg Attendance */}
        <div
          onClick={() => onSelectMetric?.('attendance')}
          className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] hover:border-[#10B981]/40 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)] mb-1.5">
            <span>Avg Attendance</span>
            <Users className="h-3.5 w-3.5 text-[#10B981]" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                isAttendanceSafe ? 'text-[#10B981]' : 'text-[#EF4444]'
              }`}
            >
              {overview.aggregateAttendance.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center space-x-1 text-[11px] font-mono text-[#10B981] mt-1.5">
            <TrendingUp className="h-3 w-3" />
            <span>↑ {overview.attendanceWeeklyDelta}% this week</span>
          </div>
        </div>

        {/* Metric 2: Avg CIE Score */}
        <div
          onClick={() => onSelectMetric?.('cie')}
          className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] hover:border-[#3B82F6]/40 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)] mb-1.5">
            <span>Avg CIE Score</span>
            <Award className="h-3.5 w-3.5 text-[#3B82F6]" />
          </div>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums">
              {overview.averageCIE.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-[var(--color-text-secondary)]">/ 50</span>
          </div>
          <div className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-1.5">
            <span>{((overview.averageCIE / 50) * 100).toFixed(1)}% Class Internal Avg</span>
          </div>
        </div>

        {/* Metric 3: Syllabus Coverage */}
        <div
          onClick={() => onSelectMetric?.('syllabus')}
          className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] hover:border-[#A855F7]/40 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)] mb-1.5">
            <span>Syllabus Coverage</span>
            <Layers className="h-3.5 w-3.5 text-[#A855F7]" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums">
              {overview.syllabusProgressPct.toFixed(0)}%
            </span>
          </div>
          <div className="flex items-center space-x-1 text-[11px] font-mono text-[#10B981] mt-1.5">
            <span>Pacing on schedule</span>
          </div>
        </div>

        {/* Metric 4: At-Risk Students (Urgent) */}
        <div
          onClick={() => onSelectMetric?.('risk')}
          className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] hover:border-[#EF4444]/40 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)] mb-1.5">
            <span>At-Risk Students</span>
            <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-[#EF4444] tabular-nums">
              {overview.atRiskCount}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] text-[10px] font-mono font-bold">
              Urgent
            </span>
          </div>
          <div className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-1.5">
            <span>14-day velocity decline</span>
          </div>
        </div>

        {/* Metric 5: Pending Escalated Doubts */}
        <div
          onClick={() => onSelectMetric?.('doubts')}
          className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] hover:border-[#F59E0B]/40 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)] mb-1.5">
            <span>Pending Doubts</span>
            <HelpCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums">
              {overview.pendingEscalatedDoubts}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#F59E0B] text-[10px] font-mono font-bold">
              Escalated
            </span>
          </div>
          <div className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-1.5">
            <span>Awaiting faculty verification</span>
          </div>
        </div>
      </div>
    </div>
  );
}
