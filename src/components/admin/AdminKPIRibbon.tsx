import React from 'react';
import {
  Users,
  BookOpen,
  ShieldCheck,
  Bell,
  Sliders,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

interface AdminKPIRibbonProps {
  totalUsers: number;
  studentCount: number;
  facultyCount: number;
  courseCount: number;
  unitCount: number;
  attendanceThreshold: number;
  condonationFloor: number;
  condonationFee: number;
  broadcastCount: number;
}

export function AdminKPIRibbon({
  totalUsers,
  studentCount,
  facultyCount,
  courseCount,
  unitCount,
  attendanceThreshold,
  condonationFloor,
  condonationFee,
  broadcastCount,
}: AdminKPIRibbonProps) {
  const kpis = [
    {
      id: 'kpi-users',
      label: 'Institutional Accounts',
      value: totalUsers,
      subtext: `${studentCount} Students • ${facultyCount} Faculty`,
      icon: Users,
      color: '#10B981',
      badge: 'Active Directory',
      badgeBg: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    },
    {
      id: 'kpi-curriculum',
      label: 'Curriculum & Units',
      value: courseCount,
      subtext: `${unitCount} Syllabus Units Indexed`,
      icon: BookOpen,
      color: '#3B82F6',
      badge: 'B.Tech AICTE',
      badgeBg: 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30',
    },
    {
      id: 'kpi-threshold',
      label: 'AICTE Attendance Rule',
      value: `${attendanceThreshold}%`,
      subtext: `Detention Floor: ${condonationFloor}%`,
      icon: ShieldCheck,
      color: '#F59E0B',
      badge: 'Mandatory',
      badgeBg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    },
    {
      id: 'kpi-fee',
      label: 'Condonation Processing',
      value: `₹${Number(condonationFee).toLocaleString('en-IN')}`,
      subtext: 'Appeals Floor: 65% - 74.9%',
      icon: Sliders,
      color: '#10B981',
      badge: 'Statutory Fee',
      badgeBg: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    },
    {
      id: 'kpi-broadcasts',
      label: 'Campus Broadcasts',
      value: broadcastCount,
      subtext: 'Telegram & In-App Alerts',
      icon: Bell,
      color: '#3B82F6',
      badge: '@academiax_alerts',
      badgeBg: 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30',
    },
  ];

  return (
    <div
      data-testid="admin-kpi-ribbon"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
    >
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.id}
            className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm hover:border-[var(--color-border-hover)] transition-all flex flex-col justify-between space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-[var(--color-text-secondary)] font-medium">
                {kpi.label}
              </span>
              <div
                className="p-2 rounded-xl border flex items-center justify-center"
                style={{
                  backgroundColor: `${kpi.color}15`,
                  borderColor: `${kpi.color}35`,
                  color: kpi.color,
                }}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div>
              <div className="text-2xl font-bold font-mono tracking-tight text-[var(--color-text-primary)]">
                {kpi.value}
              </div>
              <p className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-0.5 truncate">
                {kpi.subtext}
              </p>
            </div>

            <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between">
              <span
                className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded-full border ${kpi.badgeBg}`}
              >
                {kpi.badge}
              </span>
              <span className="text-[10px] font-mono text-[var(--color-text-muted)] flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-[#10B981]" />
                Live Sync
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
