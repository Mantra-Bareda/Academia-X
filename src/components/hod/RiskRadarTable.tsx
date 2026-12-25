import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  Filter,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { StudentRiskProfile } from '../../types';

interface RiskRadarTableProps {
  profiles: StudentRiskProfile[];
  selectedStudentId: string | null;
  onSelectStudent: (student: StudentRiskProfile) => void;
  onOpenTrajectoryDrawer: (student: StudentRiskProfile) => void;
}

export function RiskRadarTable({
  profiles,
  selectedStudentId,
  onSelectStudent,
  onOpenTrajectoryDrawer,
}: RiskRadarTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<'ALL' | 'A' | 'B'>('ALL');
  const [riskTierFilter, setRiskTierFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [sortBy, setSortBy] = useState<'risk' | 'attendance' | 'velocity' | 'name'>('risk');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Filter and sort
  const filteredProfiles = useMemo(() => {
    return profiles
      .filter((p) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = p.fullName.toLowerCase().includes(q);
          const matchesEnroll = p.enrollmentId.toLowerCase().includes(q);
          if (!matchesName && !matchesEnroll) return false;
        }

        // Section filter
        if (sectionFilter !== 'ALL' && p.section !== sectionFilter) {
          return false;
        }

        // Tier filter
        if (riskTierFilter !== 'ALL' && p.riskTier !== riskTierFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortBy === 'risk') {
          diff = b.compositeRiskScore - a.compositeRiskScore;
        } else if (sortBy === 'attendance') {
          diff = a.aggregateAttendance - b.aggregateAttendance;
        } else if (sortBy === 'velocity') {
          diff = a.attendanceVelocity - b.attendanceVelocity;
        } else if (sortBy === 'name') {
          diff = a.fullName.localeCompare(b.fullName);
        }

        return sortOrder === 'desc' ? diff : -diff;
      });
  }, [profiles, searchQuery, sectionFilter, riskTierFilter, sortBy, sortOrder]);

  const handleSortChange = (newSort: 'risk' | 'attendance' | 'velocity' | 'name') => {
    if (sortBy === newSort) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(newSort);
      setSortOrder('desc');
    }
  };

  return (
    <div
      data-testid="predictive-risk-radar-card"
      className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4"
    >
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444]">
              <ShieldAlert className="h-3.5 w-3.5" />
            </div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
              Predictive At-Risk Student Radar
            </h2>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
            Prioritized telemetry sorted by composite risk score with 14-day velocity slope
          </p>
        </div>

        {/* Section Quick Filter */}
        <div className="flex items-center space-x-1.5 p-1 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] self-start sm:self-auto font-mono text-xs">
          <button
            onClick={() => setSectionFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              sectionFilter === 'ALL'
                ? 'bg-[#3B82F6] text-black font-bold shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            All Sec
          </button>
          <button
            onClick={() => setSectionFilter('A')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              sectionFilter === 'A'
                ? 'bg-[#3B82F6] text-black font-bold shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Sec A
          </button>
          <button
            onClick={() => setSectionFilter('B')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              sectionFilter === 'B'
                ? 'bg-[#3B82F6] text-black font-bold shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Sec B
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <div className="sm:col-span-7 relative">
          <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]" />
          <input
            type="text"
            placeholder="Search by student name or enrollment ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)]/60 focus:outline-none focus:border-[#10B981]"
          />
        </div>

        <div className="sm:col-span-5 flex items-center space-x-2 font-mono text-xs">
          {/* Risk Tier Quick Buttons */}
          <button
            onClick={() => setRiskTierFilter(riskTierFilter === 'HIGH' ? 'ALL' : 'HIGH')}
            className={`flex-1 py-1.5 px-2 rounded-xl border text-center transition-all ${
              riskTierFilter === 'HIGH'
                ? 'bg-[#EF4444] text-white font-bold border-[#EF4444]'
                : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/20'
            }`}
          >
            High ({profiles.filter((p) => p.riskTier === 'HIGH').length})
          </button>
          <button
            onClick={() => setRiskTierFilter(riskTierFilter === 'MEDIUM' ? 'ALL' : 'MEDIUM')}
            className={`flex-1 py-1.5 px-2 rounded-xl border text-center transition-all ${
              riskTierFilter === 'MEDIUM'
                ? 'bg-[#F59E0B] text-black font-bold border-[#F59E0B]'
                : 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#F59E0B] hover:bg-[#F59E0B]/20'
            }`}
          >
            Med ({profiles.filter((p) => p.riskTier === 'MEDIUM').length})
          </button>
          <button
            onClick={() => setRiskTierFilter(riskTierFilter === 'LOW' ? 'ALL' : 'LOW')}
            className={`flex-1 py-1.5 px-2 rounded-xl border text-center transition-all ${
              riskTierFilter === 'LOW'
                ? 'bg-[#10B981] text-black font-bold border-[#10B981]'
                : 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981] hover:bg-[#10B981]/20'
            }`}
          >
            Low ({profiles.filter((p) => p.riskTier === 'LOW').length})
          </button>
        </div>
      </div>

      {/* Risk Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[var(--color-surface-secondary)]/80 text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
            <tr>
              <th
                onClick={() => handleSortChange('name')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-[var(--color-text-primary)]"
              >
                <div className="flex items-center space-x-1">
                  <span>Student</span>
                  {sortBy === 'name' && (sortOrder === 'desc' ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}
                </div>
              </th>
              <th className="py-2.5 px-3 font-semibold">Sec</th>
              <th
                onClick={() => handleSortChange('attendance')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-[var(--color-text-primary)]"
              >
                <div className="flex items-center space-x-1">
                  <span>Attendance</span>
                  {sortBy === 'attendance' && (sortOrder === 'desc' ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}
                </div>
              </th>
              <th
                onClick={() => handleSortChange('velocity')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-[var(--color-text-primary)]"
              >
                <div className="flex items-center space-x-1">
                  <span>14-Day Velocity</span>
                  {sortBy === 'velocity' && (sortOrder === 'desc' ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}
                </div>
              </th>
              <th className="py-2.5 px-3 font-semibold">CIE Internal</th>
              <th
                onClick={() => handleSortChange('risk')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-[var(--color-text-primary)]"
              >
                <div className="flex items-center space-x-1">
                  <span>Risk Score</span>
                  {sortBy === 'risk' && (sortOrder === 'desc' ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}
                </div>
              </th>
              <th className="py-2.5 px-3 font-semibold">Tier</th>
              <th className="py-2.5 px-3 font-semibold text-right">Intervention</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface-primary)]">
            {filteredProfiles.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-[var(--color-text-secondary)]">
                  <p>No students match the current filters.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSectionFilter('ALL');
                      setRiskTierFilter('ALL');
                    }}
                    className="mt-2 text-[#3B82F6] hover:underline"
                  >
                    Reset Filters
                  </button>
                </td>
              </tr>
            ) : (
              filteredProfiles.map((p) => {
                const isSelected = selectedStudentId === p.studentId;
                const isAttLow = p.aggregateAttendance < 75.0;
                const isCritical = p.aggregateAttendance < 65.0;

                return (
                  <tr
                    key={p.studentId}
                    data-testid={`student-row-${p.studentId}`}
                    onClick={() => onSelectStudent(p)}
                    className={`hover:bg-[var(--color-surface-secondary)]/60 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[var(--color-surface-secondary)]/90 border-l-2 border-l-[#10B981]' : ''
                    }`}
                  >
                    {/* Student Info */}
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-2.5">
                        <div
                          className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                            p.riskTier === 'HIGH'
                              ? 'bg-[#EF4444]/15 text-[#EF4444]'
                              : p.riskTier === 'MEDIUM'
                              ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                              : 'bg-[#10B981]/15 text-[#10B981]'
                          }`}
                        >
                          {p.fullName.charAt(0)}
                        </div>
                        <div className="overflow-hidden">
                          <p className="font-semibold text-[var(--color-text-primary)] truncate">
                            {p.fullName}
                          </p>
                          <p className="text-[10px] text-[var(--color-text-secondary)]">
                            {p.enrollmentId}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Section */}
                    <td className="py-3 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] font-bold">
                        {p.section}
                      </span>
                    </td>

                    {/* Attendance */}
                    <td className="py-3 px-3 tabular-nums">
                      <span
                        className={`font-bold ${
                          isCritical
                            ? 'text-[#EF4444]'
                            : isAttLow
                            ? 'text-[#F59E0B]'
                            : 'text-[#10B981]'
                        }`}
                      >
                        {p.aggregateAttendance.toFixed(1)}%
                      </span>
                      {isAttLow && (
                        <span className="block text-[9px] text-[#EF4444]">
                          {isCritical ? 'DETENTION' : 'CONDONATION'}
                        </span>
                      )}
                    </td>

                    {/* Velocity Arrow */}
                    <td className="py-3 px-3 tabular-nums">
                      <div
                        className={`inline-flex items-center space-x-1 font-semibold ${
                          p.attendanceVelocity < 0 ? 'text-[#EF4444]' : 'text-[#10B981]'
                        }`}
                      >
                        {p.attendanceVelocity < 0 ? (
                          <TrendingDown className="h-3 w-3" />
                        ) : (
                          <TrendingUp className="h-3 w-3" />
                        )}
                        <span>
                          {p.attendanceVelocity > 0 ? '+' : ''}
                          {p.attendanceVelocity.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    {/* CIE Internal */}
                    <td className="py-3 px-3 tabular-nums">
                      <span className="text-[var(--color-text-primary)] font-semibold">
                        {p.averageCIEPercentage.toFixed(1)}%
                      </span>
                      <span className="block text-[10px] text-[var(--color-text-secondary)]">
                        {((p.averageCIEPercentage / 100) * 50).toFixed(1)}/50
                      </span>
                    </td>

                    {/* Composite Risk Score */}
                    <td className="py-3 px-3 tabular-nums">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`font-bold ${
                            p.compositeRiskScore >= 45
                              ? 'text-[#EF4444]'
                              : p.compositeRiskScore >= 20
                              ? 'text-[#F59E0B]'
                              : 'text-[#10B981]'
                          }`}
                        >
                          {p.compositeRiskScore.toFixed(1)}
                        </span>
                        <div className="w-12 h-1.5 rounded-full bg-[var(--color-surface-secondary)] overflow-hidden hidden sm:block">
                          <div
                            className={`h-full rounded-full ${
                              p.compositeRiskScore >= 45
                                ? 'bg-[#EF4444]'
                                : p.compositeRiskScore >= 20
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#10B981]'
                            }`}
                            style={{ width: `${Math.min(100, p.compositeRiskScore)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Risk Tier Pill */}
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          p.riskTier === 'HIGH'
                            ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                            : p.riskTier === 'MEDIUM'
                            ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                            : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                        }`}
                      >
                        {p.riskTier}
                      </span>
                    </td>

                    {/* Open Trajectory Drawer */}
                    <td className="py-3 px-3 text-right">
                      <button
                        data-testid={`trajectory-btn-${p.studentId}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenTrajectoryDrawer(p);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[#10B981] hover:text-black hover:border-transparent transition-all text-[11px] font-semibold text-[var(--color-text-primary)] inline-flex items-center space-x-1"
                      >
                        <span>Trajectory</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Summary */}
      <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)] pt-1">
        <span>
          Showing {filteredProfiles.length} of {profiles.length} student risk profiles
        </span>
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
            <span>High Risk: {profiles.filter((p) => p.riskTier === 'HIGH').length}</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
            <span>Medium: {profiles.filter((p) => p.riskTier === 'MEDIUM').length}</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            <span>Safe: {profiles.filter((p) => p.riskTier === 'LOW').length}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
