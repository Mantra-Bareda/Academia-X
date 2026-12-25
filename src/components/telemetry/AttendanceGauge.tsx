import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';

interface AttendanceGaugeProps {
  percentage: number;
  conductedLectures?: number;
  attendedLectures?: number;
  size?: number;
  strokeWidth?: number;
}

export function AttendanceGauge({
  percentage,
  conductedLectures,
  attendedLectures,
  size = 180,
  strokeWidth = 14,
}: AttendanceGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // AICTE safe boundary is 75%, condonation boundary is 65%
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  let strokeColor = '#10B981'; // nvidia green
  let statusLabel = 'SAFE (>=75%)';
  let badgeClass = 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30';
  let StatusIcon = ShieldCheck;

  if (clampedPct < 65.0) {
    strokeColor = '#EF4444';
    statusLabel = 'DETAINED (<65%)';
    badgeClass = 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30';
    StatusIcon = AlertOctagon;
  } else if (clampedPct < 75.0) {
    strokeColor = '#F59E0B';
    statusLabel = 'CONDONATION ZONE';
    badgeClass = 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30';
    StatusIcon = AlertTriangle;
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90 drop-shadow-sm"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-surface-secondary)"
            strokeWidth={strokeWidth}
          />
          {/* 75% AICTE Target Reference Tick Indicator */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth={strokeWidth + 2}
            strokeDasharray={`2 ${circumference - 2}`}
            strokeDashoffset={circumference - (75 / 100) * circumference}
          />
          {/* Active progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-3xl font-bold tracking-tight text-[var(--color-text-primary)] tabular-nums">
            {percentage.toFixed(1)}%
          </span>
          <span className="text-xs font-medium text-[var(--color-text-secondary)] mt-0.5">
            AICTE Telemetry
          </span>
        </div>
      </div>

      {/* Status Pill & Summary */}
      <div className="flex flex-col items-center space-y-1">
        <div
          className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${badgeClass}`}
        >
          <StatusIcon className="h-3 w-3" />
          <span>{statusLabel}</span>
        </div>
        {conductedLectures !== undefined && attendedLectures !== undefined && (
          <p className="text-[11px] font-mono text-[var(--color-text-secondary)] tabular-nums">
            {attendedLectures} attended of {conductedLectures} conducted
          </p>
        )}
      </div>
    </div>
  );
}
