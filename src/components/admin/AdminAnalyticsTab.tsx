import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  Users,
  Building2,
  Calendar,
  BookOpen,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import { AdminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export function AdminAnalyticsTab() {
  const { showToast } = useToast();
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    loadAnalytics();
  }, [departmentFilter, yearFilter, courseFilter]);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const data = await AdminService.getPerformanceAnalytics({
        department: departmentFilter,
        year: yearFilter,
        courseId: courseFilter,
      });
      setAnalyticsData(data);
    } catch (err: any) {
      showToast(err.message || 'Failed to load institutional analytics', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const overall = analyticsData?.overall || {
    totalStudents: 0,
    avgCie: 0,
    avgAttendance: 0,
    pendingFeesCount: 0,
  };

  const byDepartment = analyticsData?.byDepartment || [];
  const byYear = analyticsData?.byYear || [];
  const byCourse = analyticsData?.byCourse || [];

  return (
    <div className="space-y-6 animate-fade-in font-mono text-xs">
      {/* 1. Header Toolbar with Multi-Filters (Dept, Year, Course) */}
      <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
          <div>
            <div className="flex items-center space-x-2 text-[#10B981] mb-1">
              <BarChart3 className="h-4 w-4" />
              <span className="font-bold uppercase tracking-wider text-xs">
                Cross-Department Performance Analytics
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-secondary)] font-sans">
              Comprehensive institutional performance telemetry sliced by Department, Academic Year, and Course.
            </p>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] text-[11px] font-bold">
            Live SQLite Aggregations
          </span>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Department Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
              Filter by Department:
            </label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            >
              <option value="ALL">All Departments (Campus-Wide)</option>
              <option value="Computer Science & Engineering">Computer Science & Engineering</option>
              <option value="Computer Science & Engineering (AI)">Computer Science & Engineering (AI)</option>
              <option value="Electronics & Communication Engineering">Electronics & Communication (ECE)</option>
              <option value="Information Technology">Information Technology (IT)</option>
              <option value="Mechanical Engineering">Mechanical Engineering (ME)</option>
            </select>
          </div>

          {/* Year Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
              Filter by Academic Year:
            </label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            >
              <option value="ALL">All Years (1st to 4th)</option>
              <option value="1">1st Year (Semester 1–2)</option>
              <option value="2">2nd Year (Semester 3–4)</option>
              <option value="3">3rd Year (Semester 5–6)</option>
              <option value="4">4th Year (Semester 7–8)</option>
            </select>
          </div>

          {/* Course Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
              Filter by Course / Subject:
            </label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            >
              <option value="ALL">All Enrolled Courses</option>
              {byCourse.map((c: any) => (
                <option key={c.courseId} value={c.courseId}>
                  {c.courseCode}: {c.courseTitle} (Sem {c.semester})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Top Aggregated KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Filtered Students</span>
          <span className="font-bold text-2xl text-[var(--color-text-primary)] tabular-nums">
            {overall.totalStudents}
          </span>
          <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
            Across active institutional records
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Average CIE Score</span>
          <span className="font-bold text-2xl text-[#10B981] tabular-nums">
            {overall.avgCie} / 50
          </span>
          <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
            Continuous internal evaluation avg
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Average Attendance</span>
          <span className="font-bold text-2xl text-[#3B82F6] tabular-nums">
            {overall.avgAttendance}%
          </span>
          <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
            AICTE 75.0% compliance benchmark
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Pending Fee Accounts</span>
          <span className={`font-bold text-2xl tabular-nums ${overall.pendingFeesCount > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'}`}>
            {overall.pendingFeesCount}
          </span>
          <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
            Accounts with pending balances
          </span>
        </div>
      </div>

      {/* 3. Department-Wise Performance Breakdown Table */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center space-x-2">
            <Building2 className="h-4 w-4 text-[#10B981]" />
            <h3 className="font-bold uppercase tracking-wider text-xs text-[var(--color-text-primary)]">
              Department-Wise Average Performance &amp; Attendance
            </h3>
          </div>
          <span className="text-[11px] text-[var(--color-text-secondary)]">
            {byDepartment.length} Academic Departments
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase text-[10px]">
                <th className="py-2.5 px-3">Department Name</th>
                <th className="py-2.5 px-3 text-center">Enrolled Students</th>
                <th className="py-2.5 px-3 text-center">Avg CIE (Max 50)</th>
                <th className="py-2.5 px-3 text-center">Avg Attendance %</th>
                <th className="py-2.5 px-3 text-right">Pending Fee %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {byDepartment.map((d: any) => (
                <tr key={d.department} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-[var(--color-text-primary)]">
                    {d.department}
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-semibold">
                    {d.studentCount} students
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold text-[#10B981]">
                    {d.avgCie} / 50
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold">
                    <span className={d.avgAttendance >= 75 ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                      {d.avgAttendance}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      d.feePendingPct > 0 ? 'bg-[#EF4444]/10 text-[#EF4444]' : 'bg-[#10B981]/10 text-[#10B981]'
                    }`}>
                      {d.feePendingPct}% Pending
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Year-Wise Performance Breakdown Table */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-[#3B82F6]" />
            <h3 className="font-bold uppercase tracking-wider text-xs text-[var(--color-text-primary)]">
              Year-Wise Cohort Academic Standing (1st Year to 4th Year)
            </h3>
          </div>
          <span className="text-[11px] text-[var(--color-text-secondary)]">
            4-Year B.Tech Progression
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase text-[10px]">
                <th className="py-2.5 px-3">Academic Cohort</th>
                <th className="py-2.5 px-3 text-center">Student Strength</th>
                <th className="py-2.5 px-3 text-center">Avg Internal Score</th>
                <th className="py-2.5 px-3 text-center">Avg Attendance</th>
                <th className="py-2.5 px-3 text-right">Fee Clearance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {byYear.map((y: any) => (
                <tr key={y.yearLabel} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-[var(--color-text-primary)]">
                    {y.yearLabel}
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums">
                    {y.studentCount} students
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold text-[#10B981]">
                    {y.avgCie} / 50
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold">
                    <span className={y.avgAttendance >= 75 ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                      {y.avgAttendance}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    {y.feePendingCount === 0 ? (
                      <span className="text-[#10B981] font-bold">100% Cleared</span>
                    ) : (
                      <span className="text-[#EF4444] font-bold">{y.feePendingCount} Dues Pending</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Course-Wise Performance Breakdown Table */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4 text-[#10B981]" />
            <h3 className="font-bold uppercase tracking-wider text-xs text-[var(--color-text-primary)]">
              Course-Wise Evaluation &amp; Attendance Results
            </h3>
          </div>
          <span className="text-[11px] text-[var(--color-text-secondary)]">
            {byCourse.length} Courses Analyzed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase text-[10px]">
                <th className="py-2.5 px-3">Course Code</th>
                <th className="py-2.5 px-3">Course Title</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3 text-center">Semester</th>
                <th className="py-2.5 px-3 text-center">Enrolled</th>
                <th className="py-2.5 px-3 text-center">Avg CIE</th>
                <th className="py-2.5 px-3 text-right">Avg Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {byCourse.map((c: any) => (
                <tr key={c.courseId} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[#3B82F6] font-bold">
                      {c.courseCode}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-sans font-medium text-[var(--color-text-primary)]">
                    {c.courseTitle}
                  </td>
                  <td className="py-3 px-3 text-[var(--color-text-secondary)]">
                    {c.department}
                  </td>
                  <td className="py-3 px-3 text-center font-bold">
                    Sem {c.semester}
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-semibold">
                    {c.enrolledCount}
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold text-[#10B981]">
                    {c.avgCie} / 50
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold">
                    <span className={c.avgAttendance >= 75 ? 'text-[#10B981]' : 'text-[#EF4444]'}>
                      {c.avgAttendance}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
