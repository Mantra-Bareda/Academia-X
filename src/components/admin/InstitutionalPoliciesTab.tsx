import React, { useState, useEffect } from 'react';
import {
  Sliders,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Save,
  CheckCircle2,
  Calendar,
  DollarSign,
  TrendingUp,
  Percent,
} from 'lucide-react';
import { AdminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

interface InstitutionalPoliciesTabProps {
  currentThreshold: number;
  currentFloor: number;
  currentFee: number;
  academicYear: string;
  onPoliciesUpdated: () => void;
}

export function InstitutionalPoliciesTab({
  currentThreshold,
  currentFloor,
  currentFee,
  academicYear,
  onPoliciesUpdated,
}: InstitutionalPoliciesTabProps) {
  const { showToast } = useToast();

  const [threshold, setThreshold] = useState<number>(currentThreshold || 75.0);
  const [floor, setFloor] = useState<number>(currentFloor || 65.0);
  const [fee, setFee] = useState<number>(currentFee || 1000.0);
  const [year, setYear] = useState<string>(academicYear || '2026-27');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoTelegramAlerts, setAutoTelegramAlerts] = useState(true);

  useEffect(() => {
    setThreshold(currentThreshold);
    setFloor(currentFloor);
    setFee(currentFee);
    setYear(academicYear);
  }, [currentThreshold, currentFloor, currentFee, academicYear]);

  // ADM-02 Boundary Check: Condonation floor cannot exceed attendance threshold
  const isFloorInvalid = floor > threshold;

  // Handle Save
  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isFloorInvalid) {
      showToast('Boundary Violation: Condonation floor cannot exceed attendance threshold!', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await AdminService.updatePolicies({
        attendanceThreshold: Number(threshold),
        condonationFloor: Number(floor),
        condonationFee: Number(fee),
        currentAcademicYear: year,
      });

      showToast(
        `Institutional policies updated: Safe >= ${threshold}%, Floor: ${floor}%, Fee: ₹${fee}`,
        'success'
      );
      onPoliciesUpdated();
    } catch (err: any) {
      showToast(err.message || 'Failed to update institutional policies', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset to AICTE Defaults
  const handleResetDefaults = () => {
    setThreshold(75.0);
    setFloor(65.0);
    setFee(1000.0);
    setYear('2026-27');
    showToast('Reset policy inputs to AICTE Standard (75% / 65% / ₹1,000)', 'info');
  };

  return (
    <div data-testid="institutional-policies-module" className="space-y-6">
      {/* Policy Form Card */}
      <form onSubmit={handleSavePolicies} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Controls Pane (2 cols) */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Sliders className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Statutory Attendance &amp; Academic Governance Rules
                </h3>
              </div>
              <button
                type="button"
                data-testid="reset-policy-defaults-btn"
                onClick={handleResetDefaults}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[#10B981]/40 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to AICTE Defaults</span>
              </button>
            </div>

            {/* Boundary Validation Alert */}
            {isFloorInvalid && (
              <div
                data-testid="policy-boundary-error-banner"
                className="p-4 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] font-mono text-xs flex items-center space-x-2 animate-pulse"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>ADM-02 Boundary Violation:</strong> Condonation floor ({floor}%) cannot exceed attendance threshold ({threshold}%). Please adjust floor below or equal to threshold.
                </span>
              </div>
            )}

            {/* 1. Mandatory Attendance Threshold */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-mono font-bold text-[var(--color-text-primary)] block">
                    AICTE Minimum Attendance Threshold
                  </label>
                  <p className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                    Mandatory minimum percentage required to qualify for examination without penalty
                  </p>
                </div>
                <div className="flex items-center space-x-1 font-mono font-bold text-[#10B981] text-sm">
                  <input
                    type="number"
                    min="50"
                    max="100"
                    step="0.5"
                    data-testid="attendance-threshold-input"
                    value={threshold}
                    onChange={(e) => setThreshold(parseFloat(e.target.value) || 0)}
                    className="w-16 px-2 py-1 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-right text-xs font-bold text-[#10B981] outline-none"
                  />
                  <span>%</span>
                </div>
              </div>

              <input
                type="range"
                min="50"
                max="95"
                step="0.5"
                data-testid="attendance-threshold-slider"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full accent-[#10B981] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--color-text-muted)]">
                <span>50%</span>
                <span className="text-[#10B981] font-bold">Standard: 75.0%</span>
                <span>95%</span>
              </div>
            </div>

            {/* 2. Condonation Floor */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-mono font-bold text-[var(--color-text-primary)] block">
                    Institutional Condonation Floor
                  </label>
                  <p className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                    Minimum attendance level eligible to appeal for medical/sports condonation
                  </p>
                </div>
                <div className="flex items-center space-x-1 font-mono font-bold text-[#F59E0B] text-sm">
                  <input
                    type="number"
                    min="40"
                    max="90"
                    step="0.5"
                    data-testid="condonation-floor-input"
                    value={floor}
                    onChange={(e) => setFloor(parseFloat(e.target.value) || 0)}
                    className={`w-16 px-2 py-1 rounded-lg bg-[var(--color-canvas)] border text-right text-xs font-bold outline-none ${
                      isFloorInvalid ? 'border-[#EF4444] text-[#EF4444]' : 'border-[var(--color-border)] text-[#F59E0B]'
                    }`}
                  />
                  <span>%</span>
                </div>
              </div>

              <input
                type="range"
                min="40"
                max="85"
                step="0.5"
                data-testid="condonation-floor-slider"
                value={floor}
                onChange={(e) => setFloor(parseFloat(e.target.value))}
                className="w-full accent-[#F59E0B] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--color-text-muted)]">
                <span>40%</span>
                <span className="text-[#F59E0B] font-bold">Standard: 65.0%</span>
                <span>85%</span>
              </div>
            </div>

            {/* 3. Fee & Academic Year Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Condonation Processing Fee */}
              <div className="space-y-2 p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                <label className="text-xs font-mono font-bold text-[var(--color-text-primary)] block">
                  Condonation Appeal Fee (₹ INR)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--color-text-secondary)]">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    data-testid="condonation-fee-input"
                    value={fee}
                    onChange={(e) => setFee(parseFloat(e.target.value) || 0)}
                    className="w-full pl-7 pr-3 py-2 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] font-bold focus:border-[#10B981] outline-none"
                  />
                </div>
                <span className="text-[10px] font-mono text-[var(--color-text-muted)] block">
                  Charged for processing condonation applications
                </span>
              </div>

              {/* Current Academic Year */}
              <div className="space-y-2 p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                <label className="text-xs font-mono font-bold text-[var(--color-text-primary)] block">
                  Active Academic Cycle
                </label>
                <select
                  data-testid="academic-year-select"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] font-bold focus:border-[#10B981] outline-none"
                >
                  <option value="2026-27">2026-27 (Current Active)</option>
                  <option value="2027-28">2027-28 (Upcoming)</option>
                  <option value="2025-26">2025-26 (Archived)</option>
                </select>
                <span className="text-[10px] font-mono text-[var(--color-text-muted)] block">
                  Determines current tuition and fee schedule
                </span>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
              <div className="flex items-center space-x-2 text-xs font-mono text-[var(--color-text-secondary)]">
                <input
                  type="checkbox"
                  id="autoAlerts"
                  checked={autoTelegramAlerts}
                  onChange={(e) => setAutoTelegramAlerts(e.target.checked)}
                  className="rounded accent-[#10B981]"
                />
                <label htmlFor="autoAlerts" className="cursor-pointer">
                  Auto-trigger Telegram shortage warnings when &lt; {threshold}%
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isFloorInvalid}
                data-testid="save-policies-btn"
                className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-[#10B981] text-black font-bold text-xs font-mono hover:bg-[#10B981]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <Save className="h-4 w-4" />
                <span>{isSubmitting ? 'Saving Policy...' : 'Save Institutional Policies'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Policy Zones Preview Card */}
          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col justify-between space-y-5 shadow-sm">
            <div className="space-y-4 font-mono text-xs">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <ShieldCheck className="h-5 w-5" />
                <h4 className="font-bold text-[var(--color-text-primary)]">
                  Live Policy Partition Preview
                </h4>
              </div>

              <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                Visual classification matrix applied to all 340+ undergraduate and postgraduate cohorts under the configured thresholds:
              </p>

              {/* Safe Zone */}
              <div className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 space-y-1">
                <div className="flex items-center justify-between text-[#10B981] font-bold">
                  <span>SAFE ZONE</span>
                  <span>&gt;= {threshold}%</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-secondary)]">
                  Eligible for Semester Examination hall tickets without scrutiny.
                </p>
              </div>

              {/* Condonation Zone */}
              <div className="p-3 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 space-y-1">
                <div className="flex items-center justify-between text-[#F59E0B] font-bold">
                  <span>CONDONATION APPEAL</span>
                  <span>{floor}% to {(threshold - 0.1).toFixed(1)}%</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-secondary)]">
                  Requires HOD approval + statutory fee of ₹{Number(fee).toLocaleString('en-IN')}.
                </p>
              </div>

              {/* Detention Zone */}
              <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 space-y-1">
                <div className="flex items-center justify-between text-[#EF4444] font-bold">
                  <span>YEAR DETENTION ZONE</span>
                  <span>&lt; {floor}%</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-secondary)]">
                  Debarred from end-semester examinations per AICTE Clause 4.2.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-muted)] flex items-center justify-between">
              <span>Authority:</span>
              <span className="text-[var(--color-text-primary)] font-semibold">
                AICTE Academic Council (2026-27)
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
